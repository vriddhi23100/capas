"""
Google Trends signal via pytrends (no API key).

https://github.com/GeneralMills/pytrends
"""

import time
import warnings
from typing import Any

_cache: dict[str, Any] = {"ts": 0.0, "score": 0.0, "meta": {}}
_last_call = 0.0
KEYWORDS = ["hotstar", "ipl cricket", "bookmyshow", "netflix india", "jio cinema"]
GEO = "IN"
TIMEFRAME = "now 1-d"


def _fetch_interest_series() -> list[float]:
    """
    Pull interest-over-time from Google Trends for India.

    Returns:
        Mean interest per time bucket (oldest → newest).
    """
    with warnings.catch_warnings():
        warnings.filterwarnings("ignore", category=FutureWarning)
        from pytrends.request import TrendReq

        pytrends = TrendReq(hl="en-IN", tz=330)
        pytrends.build_payload(kw_list=KEYWORDS[:5], timeframe=TIMEFRAME, geo=GEO)
        df = pytrends.interest_over_time()

    if df is None or df.empty:
        return []

    if "isPartial" in df.columns:
        df = df.drop(columns=["isPartial"])

    numeric = df.select_dtypes(include="number")
    if numeric.empty:
        return []

    series = numeric.mean(axis=1)
    return [float(v) for v in series.tolist()]


def compute_gtrends_score() -> float:
    """
    Compute Google Trends score: interest level + short-term momentum.

    Returns:
        Score in [0, 1], or 0.0 on error.
    """
    global _last_call
    now = time.time()
    if now - _cache["ts"] < 300:
        return float(_cache["score"])

    if now - _last_call < 45:
        return float(_cache.get("score", 0.0))

    try:
        _last_call = now
        values = _fetch_interest_series()
        if not values:
            return float(_cache.get("score", 0.0))

        latest = values[-1]
        baseline = values[max(0, len(values) - 8)] if len(values) >= 8 else values[0]
        level = latest / 100.0
        delta = latest - baseline
        momentum = max(0.0, min(1.0, delta / max(baseline, 5.0)))
        score = min(1.0, 0.55 * level + 0.45 * momentum)
        score = max(score, 0.08 * level)  # non-zero when keywords have baseline interest

        _cache["ts"] = now
        _cache["score"] = score
        _cache["meta"] = {"latest": latest, "baseline": baseline, "points": len(values)}
        return score
    except Exception as exc:
        _cache["meta"] = {"error": str(exc)[:120]}
        return float(_cache.get("score", 0.0))


def get_gtrends_meta() -> dict:
    """Return debug metadata from last fetch."""
    return dict(_cache.get("meta", {}))
