# لستدعاء المكتبات المطلوبه
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base
from sqlalchemy.orm import sessionmaker


SQLALCHEMY_DATABASE_URL = "postgresql://postgres:Yassin%402007@localhost:5432/project_abed"

# 2. إنشاء الـ Engine
engine = create_engine(
    SQLALCHEMY_DATABASE_URL
)

# 3. إنشاء الـ SessionLocal
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# 4. الـ Base class
Base = declarative_base()

# 5. دالة الـ Dependency للـ Routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()