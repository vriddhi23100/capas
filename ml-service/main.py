"""
CAPAS ML Service — FastAPI entrypoint.
"""

import os
import threading
from contextlib import asynccontextmanager
from pathlib import Path
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from models.ensemble import ensemble_forecast
from models.lstm_model import train_lstm
from models.rf_classifier import classify_spike, train_rf
from signals.aggregator import compute_hype, get_state, reset_ema, signal_worker

load_dotenv(Path(__file__).resolve().parents[1] / ".env")
_stop = threading.Event()
_worker: threading.Thread | None = None


class PredictRequest(BaseModel):
    """RPS prediction request body."""

    history: list[float] = Field(default_factory=list)
    hype_score: float = 0.0
    horizon: int = 3


class ClassifyRequest(BaseModel):
    """Spike classification request."""

    history: list[float] = Field(default_factory=list)
    hype_score: float = 0.0
    signals: dict[str, float] = Field(default_factory=dict)


class EvaluateRequest(BaseModel):
    """Offline evaluation options."""

    runs: int = 5


@asynccontextmanager
async def lifespan(_app: FastAPI):
    """Startup: train models if missing, start signal worker."""
    global _worker
    data = Path(__file__).parent / "data"
    csv = data / "synthetic_workload.csv"
    if not csv.exists():
        from data.generate_synthetic import main as gen

        gen()
    if not (data / "lstm.pt").exists():
        train_lstm(csv)
    if not (data / "rf_spike.joblib").exists():
        train_rf(csv)
    _stop.clear()
    _worker = threading.Thread(target=signal_worker, args=(_stop,), daemon=True)
    _worker.start()
    yield
    _stop.set()


app = FastAPI(title="CAPAS ML Service", version="1.0.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health() -> dict[str, str]:
    """Health check."""
    return {"status": "ok", "service": "capas-ml"}


@app.get("/signals")
def signals(
    tick: int | None = None,
    demo_mode: str | None = None,
) -> dict[str, Any]:
    """
    Return latest external signal scores (fast; live APIs refresh in background).

    Args:
        tick: Optional simulation tick for demo mode.
        demo_mode: 'true' or 'false' (string query param).
    """
    result = compute_hype(tick=tick, demo_mode=demo_mode)
    return {**get_state(), **result}


@app.get("/signals/headlines")
def signal_headlines(tick: int | None = None, demo_mode: str | None = None) -> dict[str, Any]:
    """Return news headlines for dashboard panel."""
    state = compute_hype(tick=tick, demo_mode=demo_mode)
    return {"headlines": state.get("headlines", []), "mode": state.get("mode", "demo")}


@app.post("/predict")
def predict(body: PredictRequest) -> dict[str, Any]:
    """Ensemble RPS forecast."""
    fc = ensemble_forecast(body.history, hype=body.hype_score, horizon=body.horizon)
    return fc


@app.post("/classify")
def classify(body: ClassifyRequest) -> dict[str, Any]:
    """RF spike severity classification."""
    sig = body.signals or get_state()
    return classify_spike(body.history, body.hype_score, sig)


@app.post("/evaluate")
def evaluate(body: EvaluateRequest) -> dict[str, Any]:
    """
    Run offline 7-day trace evaluation for all three scalers.

    Returns:
        Comparison metrics (imported from evaluate module).
    """
    from evaluate import run_evaluation

    return run_evaluation(runs=body.runs)


@app.post("/reset-signals")
def reset_signals() -> dict[str, str]:
    """Reset EMA hype smoothing."""
    reset_ema()
    return {"status": "reset"}
