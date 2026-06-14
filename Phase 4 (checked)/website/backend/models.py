# استدعاء المكتبات المطلوبه 
from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.orm import declarative_base
import datetime

Base = declarative_base()

# 1. جدول المستخدمين
class User(Base):
    __tablename__ = 'users'
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    password = Column(String(255), nullable=False)
    role = Column(Enum('admin', 'individual', 'company', name='user_roles'), default='individual')
 

    buildings = relationship("Building", back_populates="owner")

# 2. جدول المنشآت
class Building(Base):
    __tablename__ = 'buildings'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    name = Column(String(100)) 
    building_type = Column(Enum('home', 'factory', 'office', name='building_types'))
    area = Column(Float) 
    location = Column(String(255))

    owner = relationship("User", back_populates="buildings")
    readings = relationship("EnergyReading", back_populates="building")
    devices = relationship("Device", back_populates="building")

# 3. جدول قراءات الطاقة
class EnergyReading(Base):
    __tablename__ = 'energy_readings'
    id = Column(Integer, primary_key=True, index=True)
    building_id = Column(Integer, ForeignKey('buildings.id'))
    reading_date = Column(DateTime, default=datetime.datetime.utcnow)
    electricity_kwh = Column(Float, default=0.0)
    water_m3 = Column(Float, default=0.0)
    gas_m3 = Column(Float, default=0.0)

    building = relationship("Building", back_populates="readings")

# 4. جدول الأجهزه 
class Device(Base):
    __tablename__ = 'devices'
    id = Column(Integer, primary_key=True, index=True)
    building_id = Column(Integer, ForeignKey('buildings.id'))
    device_name = Column(String(100))
    wattage = Column(Float) # القدره بالوات 
    daily_hours = Column(Float) # عدد ساعات التشغيل اليومية المتوقعة من الاجهزه 

    building = relationship("Building", back_populates="devices")

# 5. جدول التوصيات الذكية
class Recommendation(Base):
    __tablename__ = 'recommendations'
    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(255))
    content = Column(String(500))
    category = Column(Enum('electricity', 'water', 'gas', name='energy_categories'))
    estimated_saving_percent = Column(Float) # نسبة التوفير المتوقعة

# 6. جدول أهداف التوفير
class SavingTarget(Base):
    __tablename__ = 'saving_targets'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    target_percentage = Column(Float)
    start_date = Column(DateTime) # البدايه
    end_date = Column(DateTime) # النهايه
    is_achieved = Column(Boolean, default=False)

# 7. جدول التنبيهات
class Alert(Base):
    __tablename__ = 'alerts'
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey('users.id'))
    message = Column(String(255))
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)