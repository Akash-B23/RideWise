"""Train fare/ETA regressors and save models/saved_model.pkl."""

from __future__ import annotations

from pathlib import Path

import joblib
import pandas as pd
from sklearn.compose import ColumnTransformer
from sklearn.ensemble import GradientBoostingRegressor
from sklearn.metrics import mean_absolute_error
from sklearn.model_selection import train_test_split
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder

DATA_PATH = Path(__file__).resolve().parent / "data" / "historical_rides.csv"
MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "saved_model.pkl"

FEATURE_COLS = [
    "provider",
    "pickup_zone",
    "drop_zone",
    "distance_km",
    "hour_of_day",
    "day_of_week",
]
CATEGORICAL = ["provider", "pickup_zone", "drop_zone", "day_of_week"]
NUMERIC = ["distance_km", "hour_of_day"]


def build_pipeline() -> Pipeline:
    preprocessor = ColumnTransformer(
        transformers=[
            (
                "cat",
                OneHotEncoder(handle_unknown="ignore"),
                CATEGORICAL,
            ),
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


def main() -> None:
    if not DATA_PATH.exists():
        raise FileNotFoundError(
            f"Dataset not found at {DATA_PATH}. Run generate_dataset.py first."
        )

    df = pd.read_csv(DATA_PATH)
    X = df[FEATURE_COLS]
    y_fare = df["actual_fare"]
    y_eta = df["actual_eta"]

    X_train, X_test, y_fare_train, y_fare_test, y_eta_train, y_eta_test = (
        train_test_split(X, y_fare, y_eta, test_size=0.2, random_state=42)
    )

    fare_model = build_pipeline()
    eta_model = build_pipeline()
    fare_model.fit(X_train, y_fare_train)
    eta_model.fit(X_train, y_eta_train)

    fare_mae = mean_absolute_error(y_fare_test, fare_model.predict(X_test))
    eta_mae = mean_absolute_error(y_eta_test, eta_model.predict(X_test))
    print(f"Fare MAE: {fare_mae:.2f}")
    print(f"ETA MAE:  {eta_mae:.2f}")

    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump({"fare_model": fare_model, "eta_model": eta_model}, MODEL_PATH)
    print(f"Saved model bundle to {MODEL_PATH}")


if __name__ == "__main__":
    main()
