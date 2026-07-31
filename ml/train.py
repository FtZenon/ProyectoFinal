import pandas as pd
import numpy as np
import pickle
import os
from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import accuracy_score, f1_score, roc_auc_score
import shap
import mlflow
import mlflow.sklearn

# ─── 1. Descargar y cargar el dataset ───────────────────────────────────────
url = "https://raw.githubusercontent.com/plotly/datasets/master/diabetes.csv"
df = pd.read_csv(url)

print("Dataset cargado:", df.shape)
print(df.head())

# ─── 2. Preprocesamiento ────────────────────────────────────────────────────
# Reemplazar ceros por la mediana en columnas que no pueden ser cero
cols_no_zero = ["Glucose", "BloodPressure", "SkinThickness", "Insulin", "BMI"]
for col in cols_no_zero:
    df[col] = df[col].replace(0, df[col].median())

X = df.drop("Outcome", axis=1)
y = df["Outcome"]

feature_names = [
    "Pregnancies", "Glucose", "BloodPressure",
    "SkinThickness", "Insulin", "BMI",
    "DiabetesPedigreeFunction", "Age"
]

# ─── 3. Split y escalado ─────────────────────────────────────────────────────
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

scaler = StandardScaler()
X_train_scaled = scaler.fit_transform(X_train)
X_test_scaled = scaler.transform(X_test)

# ─── 4. Entrenar modelo ──────────────────────────────────────────────────────
mlflow.set_experiment("medai-dx")

with mlflow.start_run():
    model = RandomForestClassifier(
        n_estimators=100,
        max_depth=6,
        random_state=42
    )
    model.fit(X_train_scaled, y_train)

    # Métricas
    y_pred = model.predict(X_test_scaled)
    y_prob = model.predict_proba(X_test_scaled)[:, 1]

    accuracy = accuracy_score(y_test, y_pred)
    f1 = f1_score(y_test, y_pred)
    auc = roc_auc_score(y_test, y_prob)

    print(f"\n✅ Accuracy: {accuracy:.4f}")
    print(f"✅ F1 Score: {f1:.4f}")
    print(f"✅ AUC-ROC:  {auc:.4f}")

    # Registrar en MLflow
    mlflow.log_param("n_estimators", 100)
    mlflow.log_param("max_depth", 6)
    mlflow.log_metric("accuracy", accuracy)
    mlflow.log_metric("f1_score", f1)
    mlflow.log_metric("auc_roc", auc)
    mlflow.sklearn.log_model(model, "model")

# ─── 5. Crear explainer SHAP ─────────────────────────────────────────────────
explainer = shap.TreeExplainer(model)

# ─── 6. Guardar modelo, scaler y explainer ───────────────────────────────────
os.makedirs("ml", exist_ok=True)

model_data = {
    "model": model,
    "scaler": scaler,
    "explainer": explainer,
    "feature_names": feature_names,
    "version": "v1.0.0"
}

with open("ml/model.pkl", "wb") as f:
    pickle.dump(model_data, f)

print("\n✅ Modelo guardado en ml/model.pkl")
print(f"✅ Versión: v1.0.0")