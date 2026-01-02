import os
import pickle
import pandas as pd
from supabase import create_client, Client
from datetime import datetime

# --------------------
# SUPABASE SETUP (bypass .env)
# --------------------
SUPABASE_URL = "https://mjeqrfkesqgheynybtta.supabase.co"
SUPABASE_KEY = "sb_secret_gJj1bZIHWjcbaQsWuGWomA_Axwc_dvp"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# --------------------
# LOAD MODEL (absolute path)
# --------------------
MODEL_PATH = r"C:\Users\User\Desktop\Churn-Prediction Notebooks\churn.pkl"

with open(MODEL_PATH, "rb") as f:
    model = pickle.load(f)

# --------------------
# DATA FUNCTIONS
# --------------------
def get_all_user_ids():
    # Table name exact match with Supabase
    response = supabase.table("User").select("id").execute()
    return [row["id"] for row in response.data]

def get_user_features(user_id):
    # Table name exact match, check your Supabase dashboard
    response = (
        supabase
        .table("user_features")  # make sure this table exists
        .select("*")
        .eq("user_id", user_id)
        .single()
        .execute()
    )
    data = response.data
    if not data:
        raise ValueError(f"No features found for user {user_id}")
    df = pd.DataFrame([data])
    if "user_id" in df.columns:
        df.drop(columns=["user_id"], inplace=True)
    return df

def predict_churn(features_df):
    prediction = model.predict(features_df)[0]
    probability = model.predict_proba(features_df)[0][1] if hasattr(model, "predict_proba") else None
    return int(prediction), float(probability) if probability is not None else None

# --------------------
# MAIN PIPELINE
# --------------------
def predict_all_users():
    user_ids = get_all_user_ids()
    print(f"Total users found: {len(user_ids)}")

    for user_id in user_ids:
        try:
            features = get_user_features(user_id)
            churn, prob = predict_churn(features)

            supabase.table("churn_predictions").insert({
                "user_id": user_id,
                "churn": churn,
                "probability": prob,
                "predicted_at": datetime.utcnow().isoformat()
            }).execute()

            print(f"User {user_id} → churn={churn}, prob={prob:.2f}" if prob is not None else f"User {user_id} → churn={churn}")

        except Exception as e:
            print(f"Failed for user {user_id}: {e}")

# --------------------
# RUN SCRIPT
# --------------------
if __name__ == "__main__":
    predict_all_users()
