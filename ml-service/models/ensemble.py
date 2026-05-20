"""
Ensemble combining ARIMA + LSTM forecasts.
"""

from models.arima_model import predict_arima
from models.lstm_model import predict_lstm


def ensemble_forecast(
    history: list[float],
    hype: float = 0.0,
    horizon: int = 3,
) -> dict:
    """
    Blend ARIMA and LSTM for 15-minute (3-tick) ahead forecast.

    Args:
        history: RPS history.
        hype: Current HypeScore.
        horizon: Forecast ticks.

    Returns:
        Dict with arima, lstm, ensemble lists and peak forecast.
    """
    arima = predict_arima(history, steps=horizon)
    lstm_vals = []
    rolling = list(history)
    for _ in range(horizon):
        nxt = predict_lstm(rolling, hype=hype)
        lstm_vals.append(nxt)
        rolling.append(nxt)
    ensemble = [(a * 0.45 + l * 0.55) for a, l in zip(arima, lstm_vals)]
    return {
        "arima": arima,
        "lstm": lstm_vals,
        "ensemble": ensemble,
        "peak": max(ensemble) if ensemble else (history[-1] if history else 800),
    }
