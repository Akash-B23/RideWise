from pathlib import Path

import joblib
import pandas as pd

MODEL_PATH = Path(__file__).resolve().parent.parent / "models" / "saved_model.pkl"

_bundle = None


def load_model(path: Path | None = None):
    """Load the trained model bundle from disk (call once at startup)."""
    global _bundle
    model_path = path or MODEL_PATH
    if not model_path.exists():
        raise FileNotFoundError(
            f"Model not found at {model_path}. Run training/train_model.py first."
        )
    _bundle = joblib.load(model_path)
    return _bundle


def get_bundle():
    if _bundle is None:
        raise RuntimeError("Model not loaded. Call load_model() at app startup.")
    return _bundle


def predict(
    provider: str,
    pickup_zone: str,
    drop_zone: str,
    distance_km: float,
    hour_of_day: int,
    day_of_week: str,
) -> dict:
    bundle = get_bundle()
    frame = pd.DataFrame(
        [
            {
                "provider": provider,
                "pickup_zone": pickup_zone,
                "drop_zone": drop_zone,
                "distance_km": distance_km,
                "hour_of_day": hour_of_day,
                "day_of_week": day_of_week,
            }
        ]
    )

    fare = float(bundle["fare_model"].predict(frame)[0])
    eta = float(bundle["eta_model"].predict(frame)[0])

    return {
        "predicted_fare": round(max(fare, 20.0), 2),
        "predicted_eta": max(1, int(round(eta))),
    }
