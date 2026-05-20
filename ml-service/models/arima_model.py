"""
ARIMA(2,1,2) per-prediction forecaster on recent RPS.
"""

import warnings
from typing import Sequence

import numpy as np


def predict_arima(history: Sequence[float], steps: int = 3) -> list[float]:
    """
    Fit ARIMA on last 60 RPS samples and forecast ahead.

    Args:
        history: Recent RPS observations.
        steps: Forecast horizon in ticks (5 min each).

    Returns:
        List of forecasted RPS values.
    """
    series = np.array(history[-60:], dtype=float)
    if len(series) < 10:
        last = series[-1] if len(series) else 800.0
        return [float(last)] * steps

    try:
        from statsmodels.tsa.arima.model import ARIMA

        with warnings.catch_warnings():
            warnings.simplefilter("ignore")
            model = ARIMA(series, order=(2, 1, 2))
            fit = model.fit()
            fc = fit.forecast(steps=steps)
        return [max(50.0, float(v)) for v in fc]
    except Exception:
        last = float(series[-1])
        trend = float(series[-1] - series[-5]) if len(series) >= 5 else 0.0
        return [max(50.0, last + trend * (i + 1)) for i in range(steps)]
