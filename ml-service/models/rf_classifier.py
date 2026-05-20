"""
Random Forest spike classifier (NONE/MINOR/MODERATE/MAJOR).
"""

from pathlib import Path

import joblib
import numpy as np
from sklearn.ensemble import RandomForestClassifier

MODEL_PATH = Path(__file__).resolve().parents[1] / "data" / "rf_spike.joblib"
LABELS = ["NONE", "MINOR", "MODERATE", "MAJOR"]


def _features(rps_hist: list[float], hype: float, signals: dict) -> np.ndarray:
    """Build feature vector for classification."""
    arr = np.array(rps_hist[-20:], dtype=float) if rps_hist else np.array([800.0])
    return np.array(
        [
            arr.mean(),
            arr.std() if len(arr) > 1 else 0,
            arr[-1],
            np.gradient(arr).mean() if len(arr) > 1 else 0,
            hype,
            signals.get("reddit_score", 0),
            signals.get("gtrends_score", 0),
            signals.get("news_score", 0),
        ]
    ).reshape(1, -1)


def train_rf(csv_path: Path | None = None) -> dict:
    """
    Train RF on synthetic labeled data.

    Args:
        csv_path: Synthetic workload CSV.

    Returns:
        Training metrics.
    """
    import pandas as pd
    from sklearn.metrics import accuracy_score
    from sklearn.model_selection import train_test_split

    path = csv_path or Path(__file__).resolve().parents[1] / "data" / "synthetic_workload.csv"
    if not path.exists():
        from data.generate_synthetic import main as gen

        gen()
    df = pd.read_csv(path)
    rows_x, rows_y = [], []
    rps = df["rps"].values
    hype = df["hype_precursor"].values
    labels = df["spike_class"].values
    for i in range(20, len(df)):
        rows_x.append(
            [
                rps[i - 20 : i].mean(),
                rps[i - 20 : i].std(),
                rps[i],
                np.gradient(rps[i - 20 : i]).mean(),
                hype[i],
                0.1,
                0.1,
                0.05,
            ]
        )
        rows_y.append(labels[i])
    x = np.array(rows_x)
    y = np.array(rows_y)
    x_train, x_test, y_train, y_test = train_test_split(x, y, test_size=0.2, random_state=42)
    clf = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    clf.fit(x_train, y_train)
    pred = clf.predict(x_test)
    acc = float(accuracy_score(y_test, pred))
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(clf, MODEL_PATH)
    cm = np.zeros((4, 4), dtype=int)
    for t, p in zip(y_test, pred):
        cm[int(t), int(p)] += 1
    return {"accuracy": acc, "confusion_matrix": cm.tolist()}


def classify_spike(rps_hist: list[float], hype: float, signals: dict) -> dict:
    """
    Classify upcoming spike severity.

    Args:
        rps_hist: Recent RPS.
        hype: HypeScore.
        signals: Component signal dict.

    Returns:
        label and probabilities.
    """
    feat = _features(rps_hist, hype, signals)
    if MODEL_PATH.exists():
        clf = joblib.load(MODEL_PATH)
    else:
        train_rf()
        clf = joblib.load(MODEL_PATH)
    proba = clf.predict_proba(feat)[0]
    idx = int(np.argmax(proba))
    classes = clf.classes_
    label = LABELS[int(classes[idx])] if int(classes[idx]) < len(LABELS) else LABELS[idx]
    return {
        "label": label,
        "probabilities": {LABELS[int(c)]: float(p) for c, p in zip(classes, proba)},
    }
