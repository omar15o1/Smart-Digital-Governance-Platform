# استيراد الملفات لخاصه
from fastapi import FastAPI, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime, timedelta
from jose import JWTError, jwt
from passlib.context import CryptContext
from fastapi.security import OAuth2PasswordBearer
import models
import schemas
from database import get_db, engine
# ريط الباك بالفرونت
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# حدد روابط الفرونت إند المسموح لها بالاتصال بالباك إند
origins = [ "اكتب لينك مثلا react"
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,            
    allow_credentials=True,
    allow_methods=["*"],              #(GET, POST, PUT, DELETE) السماح بيهم 
    allow_headers=["*"],              
)

@app.get("/api/data")
def get_data():
    return {"message": "أهلاً بك! تم الاتصال بين الفرونت والباك بنجاح ✨"}

# 1. إعداد قاعدة البيانات
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="Energy Saving System API")

# 2. إعدادات الأمان والتشفير  
SECRET_KEY = "1234"  
ALGORITHM = "HS256"
ACCESS_TOKEN_EXPIRE_MINUTES = 60

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="login")

# --- دوال مساعدة للأمان ---
def hash_password(password: str):
    return pwd_context.hash(password)

def verify_password(plain_password, hashed_password):
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict, expires_delta: Optional[timedelta] = None):
    to_encode = data.copy()
    if expires_delta:
        expire = datetime.utcnow() + expires_delta
    else:
        expire = datetime.utcnow() + timedelta(minutes=15)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)):
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        email: str = payload.get("sub")
        if email is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception
    
    user = db.query(models.User).filter(models.User.email == email).first()
    if user is None:
        raise credentials_exception
    return user

# --- Endpoints---

# 1. إنشاء حساب جديد
@app.post("/register", response_model=schemas.Token)
def register(user_data: schemas.UserCreate, db: Session = Depends(get_db)):
    existing_user = db.query(models.User).filter(models.User.email == user_data.email).first()
    if existing_user:
        raise HTTPException(status_code=400, detail="الايميل مسجل بالفعل")
    
    hashed_pwd = hash_password(user_data.password)
    new_user = models.User(
        name=user_data.name,
        email=user_data.email,
        password=hashed_pwd,
        role=user_data.role
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    
    access_token = create_access_token(data={"sub": new_user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# 2. تسجيل الدخول
@app.post("/login", response_model=schemas.Token)
def login(user_credentials: schemas.UserLogin, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.email == user_credentials.email).first()
    if not user or not verify_password(user_credentials.password, user.password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="بيانات الدخول غير صحيحة"
        )
    
    access_token = create_access_token(data={"sub": user.email})
    return {"access_token": access_token, "token_type": "bearer"}

# 3. إضافة قراءة طاقة  
@app.post("/readings/add")
def add_reading(
    reading: schemas.ReadingCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
     
    new_reading = models.EnergyReading(**reading.model_dump())
    db.add(new_reading)
    db.commit()
    db.refresh(new_reading)
    return {"message": f"تمت الإضافة بنجاح للمستخدم: {current_user.name}", "id": new_reading.id}

# 4. جلب قراءات مبنى معين
@app.get("/buildings/{building_id}/readings", response_model=List[schemas.ReadingResponse])
def get_readings(building_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    readings = db.query(models.EnergyReading).filter(models.EnergyReading.building_id == building_id).all()
    if not readings:
        raise HTTPException(status_code=404, detail="لا يوجد قراءات لهذا المبنى")
    return readings

# 5. تحليل التوفير  
@app.get("/analytics/savings/{building_id}")
def calculate_savings(building_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    readings = db.query(models.EnergyReading).filter(
        models.EnergyReading.building_id == building_id
    ).order_by(models.EnergyReading.reading_date.desc()).limit(2).all()

    if len(readings) < 2:
        return {"message": "نحتاج لقراءتين على الأقل لإجراء التحليل"}

    current = readings[0].electricity_kwh
    previous = readings[1].electricity_kwh
    
    saving_val = previous - current
    percent = (saving_val / previous) * 100 if previous > 0 else 0

    return {
        "user": current_user.name,
        "current_reading": current,
        "previous_reading": previous,
        "saving_amount_kwh": round(saving_val, 2),
        "saving_percentage": f"{round(percent, 2)}%",
        "status": "Success: Saving achieved" if saving_val > 0 else "Warning: Consumption increased"
    }

# 6. جلب التوصيات
@app.get("/recommendations/", response_model=List[schemas.RecommendationResponse])
def get_recommendations(category: Optional[str] = None, db: Session = Depends(get_db)):
    query = db.query(models.Recommendation)
    if category:
        query = query.filter(models.Recommendation.category == category)
    return query.all()

@app.post("/api/target/set")
def set_saving_target(
    target: schemas.TargetCreate, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    new_target = models.SavingTarget(
        user_id=current_user.id,
        target_percentage=target.target_percentage,
        start_date=target.start_date,
        end_date=target.end_date,
        is_achieved=False
    )
    db.add(new_target)
    db.commit()
    db.refresh(new_target)
    return {"message": "Target set successfully", "target_id": new_target.id}


@app.get("/api/dss/simulate")
def simulate_decision(
    device_id: int, 
    reduction_percent: float, # النسبة اللي هيقللها في الاستهلاك
    db: Session = Depends(get_db)
):
    device = db.query(models.Device).filter(models.Device.id == device_id).first()
    if not device:
        raise HTTPException(status_code=404, detail="Device not found")

    # الحساب الحالي: القدرة * الساعات / 1000 = كيلو وات ساعة
    current_daily_consumption = (device.wattage * device.daily_hours) / 1000
    
    # الحساب بعد التوفير
    new_daily_consumption = current_daily_consumption * (1 - reduction_percent)
    daily_savings = current_daily_consumption - new_daily_consumption
    
    return {
        "device_name": device.device_name,
        "current_daily_kwh": round(current_daily_consumption, 2),
        "estimated_new_kwh": round(new_daily_consumption, 2),
        "daily_savings_kwh": round(daily_savings, 2),
        "monthly_savings_kwh": round(daily_savings * 30, 2),
        "recommendation": f"By replacing or optimizing {device.device_name}, you can save {reduction_percent*100}% of its energy."
    }


@app.post("/api/alert/config")
def create_alert(
    alert_msg: str, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    new_alert = models.Alert(
        user_id=current_user.id,
        message=alert_msg,
        is_read=False
    )
    db.add(new_alert)
    db.commit()
    return {"status": "Alert configured", "message": alert_msg}

@app.get("/api/reports/monthly")
def get_monthly_report(
    building_id: int, 
    month: int, 
    db: Session = Depends(get_db), 
    current_user: models.User = Depends(get_current_user)
):
    # جلب كل القراءات الخاصة بالمبنى في الشهر المحدد
    readings = db.query(models.EnergyReading).filter(
        models.EnergyReading.building_id == building_id
    ).all()
    # التصفيه
    monthly_data = [r for r in readings if r.reading_date.month == month]
    
    total_elec = sum(r.electricity_kwh for r in monthly_data)
    total_water = sum(r.water_m3 for r in monthly_data)
    
    return {
        "report_for": current_user.name,
        "month": month,
        "total_electricity_kwh": total_elec,
        "total_water_m3": total_water,
        "number_of_readings": len(monthly_data),
        "summary": f"Your total consumption for month {month} is {total_elec} kWh."
    }