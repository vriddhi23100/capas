"""
NewsAPI.org signal (optional API key).
"""

import os
import time
from datetime import datetime, timedelta, timezone
from typing import Any

import httpx

_cache: dict[str, Any] = {"ts": 0.0, "score": 0.0, "meta": {}}
# Broader India entertainment / streaming query (not only IPL blackout events)
QUERY = "(hotstar OR jio cinema OR netflix OR bookmyshow OR streaming OR OTT OR cricket) AND (india OR indian)"


def compute_news_score() -> float:
    """
    Count recent news articles and normalize to [0, 1].

    Uses a 48-hour window (free tier often has no articles in only 2 hours).

    Returns:
        news_score or 0.0 if key missing / on error.
    """
    api_key = os.getenv("NEWS_API_KEY", "").strip()
    if not api_key:
        _cache["meta"] = {"error": "NEWS_API_KEY not set"}
        return 0.0

    now = time.time()
    if now - _cache["ts"] < 900:
        return float(_cache["score"])

    try:
        articles: list[dict] = []
        with httpx.Client(timeout=20.0) as client:
            resp = client.get(
                "https://newsapi.org/v2/everything",
                params={
                    "q": QUERY,
                    "language": "en",
                    "sortBy": "publishedAt",
                    "pageSize": 100,
                    "apiKey": api_key,
                },
            )
            resp.raise_for_status()
            body = resp.json()
            articles = body.get("articles", [])
            total = body.get("totalResults", 0)

        cutoff = datetime.now(timezone.utc) - timedelta(hours=48)
        count_48h = 0
        count_6h = 0
        cutoff_6h = datetime.now(timezone.utc) - timedelta(hours=6)
        for art in articles:
            pub = art.get("publishedAt")
            if not pub:
                continue
            try:
                dt = datetime.fromisoformat(pub.replace("Z", "+00:00"))
                if dt >= cutoff:
                    count_48h += 1
                if dt >= cutoff_6h:
                    count_6h += 1
            except ValueError:
                continue

        # Weight recent 6h higher; 48h provides baseline so score is rarely stuck at 0
        score = min(1.0, (count_6h * 0.15 + count_48h * 0.05))
        if count_48h == 0 and total > 0:
            score = min(0.25, total / 500.0)

        _cache["ts"] = now
        _cache["score"] = score
        _cache["meta"] = {
            "articles_48h": count_48h,
            "articles_6h": count_6h,
            "total_results": total,
        }
        return score
    except Exception as exc:
        _cache["meta"] = {"error": str(exc)[:120]}
        return 0.0


def get_news_meta() -> dict:
    """Return debug metadata from last fetch."""
    return dict(_cache.get("meta", {}))


DEMO_HEADLINES = [
    {
        "title": "MovieMafia prepares for weekend traffic as OTT premieres stack up",
        "source": "Demo · MovieMafia",
        "url": "#",
    },
    {
        "title": "Streaming platforms see elevated sign-ups across India",
        "source": "Demo · Industry",
        "url": "#",
    },
    {
        "title": "BookMyShow reports strong advance bookings for major releases",
        "source": "Demo · Tickets",
        "url": "#",
    },
]


def fetch_news_headlines(limit: int = 5) -> list[dict]:
    """
    Fetch recent headline list for the dashboard panel.

    Args:
        limit: Max headlines.

    Returns:
        List of {title, source, url} dicts; demo fallback if API empty.
    """
    api_key = os.getenv("NEWS_API_KEY", "").strip()
    if not api_key:
        return DEMO_HEADLINES[:limit]

    try:
        with httpx.Client(timeout=15.0) as client:
            resp = client.get(
                "https://newsapi.org/v2/everything",
                params={
                    "q": QUERY,
                    "language": "en",
                    "sortBy": "publishedAt",
                    "pageSize": min(20, limit + 5),
                    "apiKey": api_key,
                },
            )
            resp.raise_for_status()
            articles = resp.json().get("articles", [])

        out = []
        for art in articles[:limit]:
            title = (art.get("title") or "").strip()
            if not title or title == "[Removed]":
                continue
            out.append(
                {
                    "title": title[:140],
                    "source": art.get("source", {}).get("name") or "News",
                    "url": art.get("url") or "#",
                }
            )
        return out if out else DEMO_HEADLINES[:limit]
    except Exception:
        return DEMO_HEADLINES[:limit]
