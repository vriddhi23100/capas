"""
HypeScore aggregation with EMA smoothing.
"""

import json
import os
import threading
import time
from pathlib import Path
from typing import Any

import pandas as pd

from signals.gtrends import compute_gtrends_score, get_gtrends_meta
from signals.news import compute_news_score, fetch_news_headlines, get_news_meta
from signals.reddit_json import compute_reddit_score, get_reddit_meta

_prev_hype = 0.0
_live_refreshing = False
_state: dict[str, Any] = {
    "reddit_score": 0.05,
    "gtrends_score": 0.05,
    "news_score": 0.02,
    "raw_hype": 0.04,
    "hype_score": 0.04,
    "updated_at": 0.0,
    "mode": "demo",
    "sources_meta": {},
    "headlines": [],
}
_lock = threading.Lock()
_workload_cache: pd.DataFrame | None = None


def _parse_demo_flag(value: bool | str | None) -> bool | None:
    """Parse demo_mode query param (handles bool or string)."""
    if value is None:
        return None
    if isinstance(value, bool):
        return value
    s = str(value).lower().strip()
    if s in ("true", "1", "yes"):
        return True
    if s in ("false", "0", "no"):
        return False
    return None


def _is_demo_mode(demo_mode: bool | str | None) -> bool:
    """Resolve demo vs live from explicit flag or env."""
    parsed = _parse_demo_flag(demo_mode)
    if parsed is not None:
        return parsed
    return os.getenv("DEMO_MODE", "true").lower() == "true"


def _load_workload() -> pd.DataFrame:
    """Load synthetic workload with hype_precursor column."""
    global _workload_cache
    if _workload_cache is not None:
        return _workload_cache
    path = Path(__file__).resolve().parents[1] / "data" / "synthetic_workload.csv"
    if path.exists():
        _workload_cache = pd.read_csv(path)
    else:
        _workload_cache = pd.DataFrame(columns=["tick", "hype_precursor"])
    return _workload_cache


def _demo_scores(tick: int | None) -> tuple[float, float, float, float]:
    """
    Demo signals from synthetic workload hype_precursor (8-tick Black Swan lead).

    Returns:
        reddit, gtrends, news, hype_direct
    """
    df = _load_workload()
    if df.empty or tick is None:
        return 0.05, 0.05, 0.02, 0.04
    idx = min(max(0, int(tick)), len(df) - 1)
    hype = float(df.iloc[idx].get("hype_precursor", 0) or 0)
    if hype < 0.01:
        hype = 0.04
    reddit = min(1.0, hype * 1.15 + 0.02)
    gtrends = min(1.0, hype * 0.95 + 0.01)
    news = min(1.0, hype * 0.55 + 0.01)
    return reddit, gtrends, news, hype


def _refresh_live_signals() -> None:
    """Fetch all live APIs once (slow) and update cache."""
    global _prev_hype, _live_refreshing
    if _live_refreshing:
        return
    _live_refreshing = True
    try:
        reddit = compute_reddit_score()
        gtrends = compute_gtrends_score()
        news = compute_news_score()
        raw = 0.5 * reddit + 0.35 * gtrends + 0.15 * news
        hype = 0.4 * raw + 0.6 * _prev_hype
        _prev_hype = hype
        headlines = fetch_news_headlines()
        with _lock:
            _state.update(
                {
                    "reddit_score": round(reddit, 4),
                    "gtrends_score": round(gtrends, 4),
                    "news_score": round(news, 4),
                    "raw_hype": round(raw, 4),
                    "hype_score": round(hype, 4),
                    "mode": "live",
                    "sources_meta": {
                        "reddit": get_reddit_meta(),
                        "gtrends": get_gtrends_meta(),
                        "news": get_news_meta(),
                    },
                    "headlines": headlines,
                    "updated_at": time.time(),
                }
            )
    finally:
        _live_refreshing = False


def compute_hype(
    tick: int | None = None,
    demo_mode: bool | str | None = None,
) -> dict[str, Any]:
    """
    Compute HypeScore — instant for demo; cached for live (never blocks on Reddit).

    Demo: hype follows synthetic_workload hype_precursor per tick.
    Live: returns last background fetch; triggers refresh if stale > 90s.
    """
    global _prev_hype
    use_demo = _is_demo_mode(demo_mode)

    if use_demo:
        reddit, gtrends, news, hype_direct = _demo_scores(tick)
        raw = 0.5 * reddit + 0.35 * gtrends + 0.15 * news
        hype = max(raw, hype_direct)
        _prev_hype = hype
        result = {
            "reddit_score": round(reddit, 4),
            "gtrends_score": round(gtrends, 4),
            "news_score": round(news, 4),
            "raw_hype": round(raw, 4),
            "hype_score": round(hype, 4),
            "mode": "demo",
            "sources_meta": {"note": "Synthetic workload hype_precursor (8-tick lead)"},
            "headlines": _demo_headlines(tick),
        }
        with _lock:
            _state.update(result)
            _state["updated_at"] = time.time()
        return result

    with _lock:
        stale = time.time() - float(_state.get("updated_at", 0)) > 90
    if stale and not _live_refreshing:
        threading.Thread(target=_refresh_live_signals, daemon=True).start()

    with _lock:
        return dict(_state)


def _demo_headlines(tick: int | None) -> list[dict]:
    """Plausible MovieMafia headlines for demo / fallback."""
    base = [
        {
            "title": "MovieMafia sees ticket surge ahead of weekend blockbuster releases",
            "source": "Demo · Entertainment",
            "url": "#",
        },
        {
            "title": "Social chatter rises on r/bollywood for new OTT premiere tonight",
            "source": "Demo · Reddit signal",
            "url": "#",
        },
        {
            "title": "Google Trends: streaming searches up in India over the last hour",
            "source": "Demo · Trends",
            "url": "#",
        },
    ]
    if tick is not None and tick > 100:
        base.insert(
            0,
            {
                "title": "CAPAS HypeScore elevated — pre-warming recommended for MovieMafia infra",
                "source": "Demo · CAPAS",
                "url": "#",
            },
        )
    return base


def get_state() -> dict[str, Any]:
    """Return latest cached signal state."""
    with _lock:
        return dict(_state)


def reset_ema() -> None:
    """Reset EMA state (simulation reset)."""
    global _prev_hype
    _prev_hype = 0.04


def signal_worker(stop_event: threading.Event) -> None:
    """
    Background worker refreshing live signals every 90s.

    Args:
        stop_event: Threading stop flag.
    """
    if os.getenv("DEMO_MODE", "true").lower() != "true":
        _refresh_live_signals()
    while not stop_event.is_set():
        if os.getenv("DEMO_MODE", "true").lower() != "true":
            _refresh_live_signals()
        stop_event.wait(90)
