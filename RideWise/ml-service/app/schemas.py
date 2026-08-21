from typing import Literal

from pydantic import BaseModel, Field


DayOfWeek = Literal["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
Provider = Literal["uber", "ola", "rapido"]


class PredictRequest(BaseModel):
    provider: Provider
    pickup_zone: str = Field(..., min_length=1)
    drop_zone: str = Field(..., min_length=1)
    distance_km: float = Field(..., gt=0)
    hour_of_day: int = Field(..., ge=0, le=23)
    day_of_week: DayOfWeek
    vehicle_type: str = "Go"
    duration_min: float = Field(15, ge=0)
    is_weekend: bool = False
    is_peak: bool = False
    demand: float = Field(0.5, ge=0, le=1)
    traffic: float = Field(0.5, ge=0, le=1)


class PredictResponse(BaseModel):
    predicted_fare: float
    predicted_eta: int
