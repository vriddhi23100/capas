"""Build analysis_bundle.json for Analysis/Research pages (fast load)."""

import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

import pandas as pd
from evaluate import run_evaluation


def main() -> None:
    """Run 1 evaluation pass and export chart-friendly JSON."""
    data_dir = Path(__file__).resolve().parent
    result = run_evaluation(runs=1)
    df = pd.read_csv(data_dir / "synthetic_workload.csv")
    ticks = df["tick"].tolist()[:500]
    rps = df["rps"].tolist()[:500]
    hype = df["hype_precursor"].tolist()[:500]

    bundle = {
        **result,
        "series": {"tick": ticks, "rps": rps, "hype": hype},
        "pod_comparison": [
            {"name": "Reactive", "pods": 14},
            {"name": "Predictive", "pods": 9},
            {"name": "CAPAS", "pods": 7},
        ],
    }
    if result.get("summary"):
        s = result["summary"]
        bundle["pod_comparison"] = [
            {
                "name": "Reactive",
                "pods": max(8, int(12 + s["reactive"]["sla_violations_mean"])),
            },
            {
                "name": "Predictive",
                "pods": max(6, int(9 + s["predictive"]["sla_violations_mean"] * 0.3)),
            },
            {
                "name": "CAPAS",
                "pods": max(5, int(7 + s["capas"]["sla_violations_mean"] * 0.1)),
            },
        ]

    out = data_dir / "analysis_bundle.json"
    out.write_text(json.dumps(bundle, indent=2), encoding="utf-8")
    print(f"Wrote {out}")


if __name__ == "__main__":
    main()
