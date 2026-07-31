from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey
from sqlalchemy.sql import func
from app.database import Base

class Patient(Base):
    __tablename__ = "patients"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    age = Column(Integer)
    gender = Column(String)
    symptoms = Column(String)
    medical_history = Column(String)
    created_at = Column(DateTime, default=func.now())

class Consultation(Base):
    __tablename__ = "consultations"

    id = Column(Integer, primary_key=True, index=True)
    patient_id = Column(Integer, ForeignKey("patients.id"))
    glucose = Column(Float)
    blood_pressure = Column(Float)
    bmi = Column(Float)
    age = Column(Integer)
    insulin = Column(Float)
    skin_thickness = Column(Float)
    pregnancies = Column(Integer)
    diabetes_pedigree = Column(Float)
    prediction = Column(String)
    risk_level = Column(String)
    explanation = Column(String)
    model_version = Column(String)
    created_at = Column(DateTime, default=func.now())