import os
import joblib
import numpy as np
import pandas as pd
import statsmodels.api as sm

# ======================================================
# PATH SETUP
# ======================================================
BASE_DIR = os.path.dirname(os.path.dirname(__file__))  # -> server/
DATA_DIR = os.path.join(BASE_DIR, "data")
MODEL_DIR = os.path.join(BASE_DIR, "models")

# ======================================================
# LOAD TRAINED MODELS (FROM COLAB)
# ======================================================
svm_model = joblib.load(os.path.join(MODEL_DIR, "svm_flood_model.joblib"))
scaler = joblib.load(os.path.join(MODEL_DIR, "scaler.joblib"))
var_model = sm.load(os.path.join(MODEL_DIR, "var_model.pkl"))

# ======================================================
# LOAD TRAINING DATA (ONLY FOR CONSTANTS)
# ======================================================
combined_df = pd.read_csv(os.path.join(DATA_DIR, "main_csv.csv"))
combined_df["date"] = pd.to_datetime(combined_df["date"])
combined_df = combined_df.set_index("date")

RAIN_MAX = combined_df["rain"].quantile(0.95)



# ======================================================
# EXACT FEATURE ORDER USED DURING TRAINING
# ======================================================
FEATURE_COLUMNS = [
    "temperature_2m",
    "rain",
    "soil_moisture_0_to_7cm",
    "soil_moisture_7_to_28cm",
    "soil_moisture_28_to_100cm",
    "soil_moisture_100_to_255cm"
]

FEATURE_MEDIANS = combined_df[FEATURE_COLUMNS].median()


# ======================================================
# FUSION CONSTANTS (FROM COLAB)
# ======================================================
ALPHA = 0.6
BETA = 0.4

NO_RISK = 0.25
LOW_RISK = 0.5
MEDIUM_RISK = 0.75

# ======================================================
# MAIN INFERENCE FUNCTION
# ======================================================
def predict_flood_risk(weather_df: pd.DataFrame):
    """
    weather_df must contain exactly:
    temperature_2m, rain,
    soil_moisture_0_to_7cm,
    soil_moisture_7_to_28cm,
    soil_moisture_28_to_100cm,
    soil_moisture_100_to_255cm
    """

    # --- Enforce training schema ---
    weather_df = weather_df[FEATURE_COLUMNS]

    # IMPUTE NaNs using training medians
    weather_df = (
        weather_df
        .fillna(FEATURE_MEDIANS)
        .infer_objects(copy=False)
    )

    # --- Scale using ORIGINAL scaler ---
    X_scaled = scaler.transform(weather_df)

    # ==================================================
    # SVM PREDICTION
    # ==================================================
    svm_probs = svm_model.predict_proba(X_scaled)

    # Use probability of HIGH risk class (label 3)
    if 3 in svm_model.classes_:
        idx = list(svm_model.classes_).index(3)
        svm_score = svm_probs[:, idx]
    else:
        svm_score = svm_probs[:, 2:].sum(axis=1)

    # ==================================================
    # VAR RAINFALL FORECAST
    # ==================================================
    var_features = weather_df[
        ["rain", "soil_moisture_0_to_7cm", "soil_moisture_7_to_28cm"]
    ]

    if len(var_features) < var_model.k_ar:
        # Live inference fallback (scientifically valid)
        rain_score = min(weather_df["rain"].iloc[-1] / RAIN_MAX, 1.0)
    else:
        forecast = var_model.forecast(
            var_features.values[-var_model.k_ar:], steps=1
        )
        rain_forecast = forecast[0][0]
        rain_score = np.clip(rain_forecast / RAIN_MAX, 0, 1)

    # ==================================================
    # FUSION (IDENTICAL TO COLAB)
    # ==================================================
    final_score = (ALPHA * svm_score[-1]) + (BETA * rain_score)

    # ==================================================
    # RISK CLASSIFICATION
    # ==================================================
    if final_score < NO_RISK:
        risk = 0
    elif final_score < LOW_RISK:
        risk = 1
    elif final_score < MEDIUM_RISK:
        risk = 2
    else:
        risk = 3

    return {
        "riskLevel": int(risk),
        "finalScore": float(final_score),
        "svmScore": float(svm_score[-1]),
        "rainScore": float(rain_score)
    }
