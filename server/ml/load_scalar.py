# import pandas as pd
# from sklearn.preprocessing import StandardScaler
# import joblib
# import os

# BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
# # BASE_DIR = server/

# csv_path = os.path.join(BASE_DIR, "data", "main_csv.csv")
# model_dir = os.path.join(BASE_DIR, "ml", "models")

# os.makedirs(model_dir, exist_ok=True)

# df = pd.read_csv(csv_path)

# X = df.drop(columns=["date", "risk_label"])

# scaler = StandardScaler()
# scaler.fit(X)

# joblib.dump(scaler, os.path.join(model_dir, "scaler.joblib"))

# print("✅ scaler.joblib created at server/ml/models/")
