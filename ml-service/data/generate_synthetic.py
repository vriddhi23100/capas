"""
Generate 7-day synthetic MovieMafia workload trace for CAPAS evaluation.
"""

import os
from pathlib import Path

import numpy as np
import pandas as pd

BASE_RPS = 800
TICKS_PER_DAY = 288  # 5-min ticks
DAYS = 7
NOISE_STD = 0.12
PEAK_HOUR = 21  # 9 PM IST


def _daily_multiplier(tick: int) -> float:
    """
    Sinusoidal daily peak at 9 PM (up to 4.5x base).

    Args:
        tick: Global tick index (5-min resolution).

    Returns:
        Multiplier for base RPS.
    """
    hour = (tick % TICKS_PER_DAY) * (24 / TICKS_PER_DAY)
    phase = (hour - PEAK_HOUR) * (2 * np.pi / 24)
    return 1.0 + 1.75 * (1 + np.cos(phase)) / 2  # 1.0 .. 2.75 .. peaks ~4.5 with events


def _inject_events(rps: np.ndarray, ticks: int) -> tuple[np.ndarray, list[dict]]:
    """
    Inject Black Swan events at fixed demo offsets.

    Args:
        rps: Base workload array.
        ticks: Total tick count.

    Returns:
        Modified RPS and event metadata list.
    """
    events = [
        {"name": "BCCI IPL Final Tickets", "tick": TICKS_PER_DAY * 2 + 120, "magnitude": 8, "duration": 9},
        {"name": "Hotstar Goes Down", "tick": TICKS_PER_DAY * 3 + 60, "magnitude": 6, "duration": 6},
        {"name": "Celebrity Controversy", "tick": TICKS_PER_DAY * 4 + 180, "magnitude": 5, "duration": 12},
        {"name": "IPL Super Over", "tick": TICKS_PER_DAY * 5 + 90, "magnitude": 10, "duration": 4},
    ]
    out = rps.copy()
    for ev in events:
        t0 = min(ev["tick"], ticks - 1)
        for dt in range(ev["duration"]):
            idx = t0 + dt
            if idx < ticks:
                out[idx] *= ev["magnitude"]
    return out, events


def generate_trace() -> pd.DataFrame:
    """
    Build full synthetic trace with RPS, hype precursor, and labels.

    Returns:
        DataFrame with columns tick, rps, hype_precursor, spike_class.
    """
    ticks = DAYS * TICKS_PER_DAY
    rng = np.random.default_rng(42)
    base = np.array([BASE_RPS * _daily_multiplier(t) for t in range(ticks)])
    noise = rng.normal(1.0, NOISE_STD, ticks)
    rps = np.clip(base * noise, 50, None)
    rps, events = _inject_events(rps, ticks)

    hype = np.zeros(ticks)
    for ev in events:
        t0 = ev["tick"]
        for lead in range(8, 0, -1):
            idx = t0 - lead
            if idx >= 0:
                hype[idx] = max(hype[idx], 0.35 + (8 - lead) * 0.05)

    spike_class = np.zeros(ticks, dtype=int)
    for t in range(ticks):
        if rps[t] < BASE_RPS * 2:
            spike_class[t] = 0
        elif rps[t] < BASE_RPS * 4:
            spike_class[t] = 1
        elif rps[t] < BASE_RPS * 7:
            spike_class[t] = 2
        else:
            spike_class[t] = 3

    df = pd.DataFrame(
        {
            "tick": np.arange(ticks),
            "rps": rps.round(2),
            "hype_precursor": hype.round(4),
            "spike_class": spike_class,
        }
    )
    return df


def main() -> None:
    """Write synthetic_workload.csv to data directory."""
    out_dir = Path(__file__).resolve().parent
    df = generate_trace()
    path = out_dir / "synthetic_workload.csv"
    df.to_csv(path, index=False)
    print(f"Wrote {len(df)} rows to {path}")


if __name__ == "__main__":
    main()
