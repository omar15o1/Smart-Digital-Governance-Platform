from pydantic import BaseModel, EmailStr, ConfigDict
from datetime import datetime
from typing import Optional

# مخطط إنشاء مستخدم
class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str
    role: str = "individual"

# مخطط تسجيل الدخول
class UserLogin(BaseModel):
    email: EmailStr
    password: str

# مخطط التوكن
class Token(BaseModel):
    access_token: str
    token_type: str

# مخطط إضافة قراءة
class ReadingCreate(BaseModel):
    building_id: int
    electricity_kwh: float
    water_m3: float
    gas_m3: float

# مخطط استرجاع القراءة 
class ReadingResponse(ReadingCreate):
    id: int
    reading_date: datetime

    model_config = ConfigDict(from_attributes=True)

# مخطط التوصيات
class RecommendationResponse(BaseModel):
    id: int
    title: str
    content: str
    category: str
    estimated_saving_percent: float
    
    model_config = ConfigDict(from_attributes=True)
# انشاء التارجت 
class TargetCreate(BaseModel):
    target_percentage: float
    start_date: datetime
    end_date: datetime