"""
Lightweight LSTM forecaster (CPU-friendly).
"""

from pathlib import Path

import numpy as np
import torch
import torch.nn as nn

HIDDEN = 32
LAYERS = 1
INPUT_FEATURES = 5
MODEL_PATH = Path(__file__).resolve().parents[1] / "data" / "lstm.pt"


class LSTMForecaster(nn.Module):
    """Single-layer LSTM for RPS forecasting."""

    def __init__(self) -> None:
        super().__init__()
        self.lstm = nn.LSTM(
            input_size=INPUT_FEATURES,
            hidden_size=HIDDEN,
            num_layers=LAYERS,
            batch_first=True,
        )
        self.fc = nn.Linear(HIDDEN, 1)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        """
        Forward pass.

        Args:
            x: Tensor shape (batch, seq, features).

        Returns:
            Predicted next RPS (batch, 1).
        """
        out, _ = self.lstm(x)
        return self.fc(out[:, -1, :])


def _build_windows(df, window: int = 12) -> tuple[np.ndarray, np.ndarray]:
    """Create supervised windows from trace dataframe."""
    import pandas as pd

    if isinstance(df, pd.DataFrame):
        rps = df["rps"].values.astype(np.float32)
        hype = df.get("hype_precursor", np.zeros(len(df))).values.astype(np.float32)
    else:
        rps = np.array(df, dtype=np.float32)
        hype = np.zeros_like(rps)

    n = len(rps)
    features = []
    targets = []
    for i in range(window, n - 1):
        window_rps = rps[i - window : i]
        window_hype = hype[i - window : i]
        t = np.arange(window, dtype=np.float32) / window
        feat = np.stack(
            [
                window_rps / 4000.0,
                np.gradient(window_rps),
                window_hype,
                t,
                np.full(window, window_rps[-1] / max(window_rps.mean(), 1)),
            ],
            axis=1,
        )
        features.append(feat)
        targets.append(rps[i + 1])
    return np.array(features, dtype=np.float32), np.array(targets, dtype=np.float32)


def train_lstm(csv_path: Path | None = None, epochs: int = 8) -> dict:
    """
    Train LSTM on synthetic workload and persist weights.

    Args:
        csv_path: Path to synthetic_workload.csv.
        epochs: Training epochs.

    Returns:
        Training metrics dict.
    """
    import pandas as pd

    path = csv_path or Path(__file__).resolve().parents[1] / "data" / "synthetic_workload.csv"
    if not path.exists():
        from data.generate_synthetic import main as gen

        gen()
    df = pd.read_csv(path)
    x, y = _build_windows(df)
    if len(x) < 32:
        return {"loss": 0.0, "samples": len(x)}

    model = LSTMForecaster()
    opt = torch.optim.Adam(model.parameters(), lr=1e-3)
    loss_fn = nn.MSELoss()
    xt = torch.from_numpy(x)
    yt = torch.from_numpy(y).unsqueeze(1)
    losses = []
    model.train()
    for _ in range(epochs):
        opt.zero_grad()
        pred = model(xt)
        loss = loss_fn(pred, yt)
        loss.backward()
        opt.step()
        losses.append(float(loss.item()))
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    torch.save(model.state_dict(), MODEL_PATH)
    return {"loss": losses[-1] if losses else 0.0, "loss_curve": losses, "samples": len(x)}


def predict_lstm(history: list[float], hype: float = 0.0) -> float:
    """
    Predict next RPS from recent history.

    Args:
        history: Last N RPS values (>= 12).
        hype: Current hype precursor.

    Returns:
        Forecast RPS.
    """
    window = 12
    rps = np.array(history[-window:], dtype=np.float32)
    if len(rps) < window:
        pad = np.full(window - len(rps), rps[0] if len(rps) else 800.0)
        rps = np.concatenate([pad, rps])

    t = np.arange(window, dtype=np.float32) / window
    hype_arr = np.full(window, hype, dtype=np.float32)
    feat = np.stack(
        [
            rps / 4000.0,
            np.gradient(rps),
            hype_arr,
            t,
            np.full(window, rps[-1] / max(rps.mean(), 1)),
        ],
        axis=1,
    )
    x = torch.from_numpy(feat).unsqueeze(0)
    model = LSTMForecaster()
    if MODEL_PATH.exists():
        model.load_state_dict(torch.load(MODEL_PATH, map_location="cpu", weights_only=True))
    model.eval()
    with torch.no_grad():
        pred = model(x).item()
    return max(50.0, pred * 1.0 if pred > 10 else pred * 4000.0 if pred < 10 else pred)
