"""Train fare/ETA Gradient Boosting models and write metrics.json."""

from __future__ import annotations

import json
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error, mean_squared_error, r2_score
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

DATA_PATH = Path(__file__).resolve().parent / "data" / "historical_rides.csv"
MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "saved_model.pkl"
METRICS_PATH = Path(__file__).resolve().parent.parent / "models" / "metrics.json"

FEATURE_COLS = [
    "provider",
    "vehicle_type",
    "pickup_zone",
    "drop_zone",
    "distance_km",
    "duration_min",
    "hour_of_day",
    "day_of_week",
    "is_weekend",
    "is_peak",
    "demand",
    "traffic",
]
CATEGORICAL = ["provider", "vehicle_type", "pickup_zone", "drop_zone", "day_of_week"]
NUMERIC = ["distance_km", "duration_min", "hour_of_day", "is_weekend", "is_peak", "demand", "traffic"]


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            ("cat", OneHotEncoder(handle_unknown="ignore"), CATEGORICAL),
            ("num", "passthrough", NUMERIC),
        ]
    )
    return Pipeline(
        steps=[
            ("preprocess", preprocessor),
            (
                "regressor",
                GradientBoostingRegressor(
                    n_estimators=120,
                    learning_rate=0.08,
                    max_depth=3,
                    random_state=42,
                ),
            ),
        ]
    )


def regression_metrics(y_true, y_pred) -> dict:
    rmse = float(np.sqrt(mean_squared_error(y_true, y_pred)))
    return {
        "mae": round(float(mean_absolute_error(y_true, y_pred)), 4),
        "rmse": round(rmse, 4),
        "r2": round(float(r2_score(y_true, y_pred)), 4),
    }


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Run generate_dataset.py first."
        )

    df = pd.read_csv(DATA_PATH)
    X = df[FEATURE_COLS]
    y_fare = df["actual_fare"]
    y_eta = df["actual_eta"]

    X_train, X_test, y_fare_train, y_fare_test, y_eta_train, y_eta_test = train_test_split(
        X, y_fare, y_eta, test_size=0.2, random_state=42
    )

    fare_model = build_pipeline()
    eta_model = build_pipeline()
    fare_model.fit(X_train, y_fare_train)
    eta_model.fit(X_train, y_eta_train)

    fare_metrics = regression_metrics(y_fare_test, fare_model.predict(X_test))
    eta_metrics = regression_metrics(y_eta_test, eta_model.predict(X_test))

    print(f"Fare MAE: {fare_metrics['mae']:.2f} RMSE: {fare_metrics['rmse']:.2f} R2: {fare_metrics['r2']:.3f}")
    print(f"ETA  MAE: {eta_metrics['mae']:.2f} RMSE: {eta_metrics['rmse']:.2f} R2: {eta_metrics['r2']:.3f}")

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"fare_model": fare_model, "eta_model": eta_model, "feature_cols": FEATURE_COLS}, MODEL_PATH)
    metrics = {
        "fare": fare_metrics,
        "eta": eta_metrics,
        "n_train": int(len(X_train)),
        "n_test": int(len(X_test)),
        "features": FEATURE_COLS,
    }
    METRICS_PATH.write_text(json.dumps(metrics, indent=2), encoding="utf-8")
    print(f"Saved model bundle to {MODEL_PATH}")
    print(f"Saved metrics to {METRICS_PATH}")


if __name__ == "__main__":
    main()
