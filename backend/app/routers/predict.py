from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional
import pickle
import json
import os
import numpy as np
import uuid
from app.database import get_db
from app.models.patient import Consultation
from app.auth import get_current_user
from app.models.user import User

router = APIRouter(prefix="/predict", tags=["Predicción"])

class ClinicalData(BaseModel):
    patient_id: int
    pregnancies: float
    glucose: float
    blood_pressure: float
    skin_thickness: float
    insulin: float
    bmi: float
    diabetes_pedigree: float
    age: int

class PredictionResponse(BaseModel):
    patient_id: int
    prediction: str
    risk_level: str
    probability: float
    explanation: dict
    model_version: str
    traceability_id: str

def load_model():
    model_path = r"C:\Users\User\medai-dx\ml\model.pkl"
    if not os.path.exists(model_path):
        raise HTTPException(
            status_code=503,
            detail="Modelo no encontrado. Entrena el modelo primero."
        )
    with open(model_path, "rb") as f:
        return pickle.load(f)

def get_features(data, scaler):
    features = np.array([[
        data.pregnancies,
        data.glucose,
        data.blood_pressure,
        data.skin_thickness,
        data.insulin,
        data.bmi,
        data.diabetes_pedigree,
        data.age
    ]])
    return scaler.transform(features)

@router.post("/", response_model=PredictionResponse)
def predict(
    data: ClinicalData,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Cargar modelo
    model_data = load_model()
    model = model_data["model"]
    explainer = model_data["explainer"]
    scaler = model_data["scaler"]
    version = model_data["version"]

    # Preparar datos con scaler
    features = get_features(data, scaler)

    # Predicción
    prob = model.predict_proba(features)[0][1]
    prediction = "Positivo" if prob >= 0.5 else "Negativo"

    # Nivel de riesgo
    if prob >= 0.7:
        risk_level = "Alto"
    elif prob >= 0.4:
        risk_level = "Medio"
    else:
        risk_level = "Bajo"

    # Explicabilidad con SHAP
    shap_values = explainer(features)
    feature_names = [
        "Embarazos", "Glucosa", "Presión Arterial",
        "Grosor Piel", "Insulina", "IMC",
        "Pedigree Diabetes", "Edad"
    ]
    explanation = {
        name: round(float(val), 4)
        for name, val in zip(feature_names, shap_values.values[0])
    }

    # ID de trazabilidad único
    traceability_id = f"TRZ-{str(uuid.uuid4())[:8].upper()}"

    # Guardar en base de datos
    consultation = Consultation(
        patient_id=data.patient_id,
        glucose=data.glucose,
        blood_pressure=data.blood_pressure,
        bmi=data.bmi,
        age=data.age,
        insulin=data.insulin,
        skin_thickness=data.skin_thickness,
        pregnancies=data.pregnancies,
        diabetes_pedigree=data.diabetes_pedigree,
        prediction=prediction,
        risk_level=risk_level,
        explanation=json.dumps(explanation),
        model_version=version
    )
    db.add(consultation)
    db.commit()

    return PredictionResponse(
        patient_id=data.patient_id,
        prediction=prediction,
        risk_level=risk_level,
        probability=round(float(prob), 4),
        explanation=explanation,
        model_version=version,
        traceability_id=traceability_id
    )

@router.get("/history")
def get_all_consultations(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    consultations = db.query(Consultation).order_by(
        Consultation.created_at.desc()
    ).limit(50).all()
    return consultations