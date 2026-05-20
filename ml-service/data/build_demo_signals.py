"""Build demo_signals.json from synthetic workload (8-tick hype lead)."""

import json
from pathlib import Path

import pandas as pd

from generate_synthetic import TICKS_PER_DAY, generate_trace


def main() -> None:
    """Write demo signal timeline aligned to hype_precursor."""
    df = generate_trace()
    rows = []
    for _, row in df.iterrows():
        h = float(row["hype_precursor"])
        reddit = min(1.0, h * 1.2 + 0.02)
        gtrends = min(1.0, h * 0.9 + 0.01)
        news = min(1.0, h * 0.5 + 0.01)
        rows.append({"reddit": round(reddit, 4), "gtrends": round(gtrends, 4), "news": round(news, 4)})
    out = Path(__file__).parent / "demo_signals.json"
    out.write_text(json.dumps(rows[: TICKS_PER_DAY * 2]), encoding="utf-8")
    print(f"Wrote {len(rows)} demo signal rows to {out}")


if __name__ == "__main__":
    main()
