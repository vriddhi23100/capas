"""
Reddit signal via unauthenticated public JSON feeds (no PRAW).
"""

import time
from typing import Any

import httpx

SUBREDDITS = [
    ("cricket", 50),
    ("india", 50),
    ("bollywood", 50),
    ("hotstar", 25),
]
KEYWORDS = [
    "hotstar",
    "jio",
    "ipl",
    "cricket",
    "streaming",
    "ott",
    "netflix",
    "prime video",
    "bookmyshow",
    "tickets",
    "not working",
    "down",
    "live stream",
    "match",
    "movie",
    "series",
]
USER_AGENT = "CAPAS-MovieMafia/1.0 (academic research; contact: capas-demo)"
RECENT_SEC = 4 * 3600  # 4 hours — hot feed has stickies older than 10 min
_cache: dict[str, Any] = {"ts": 0.0, "score": 0.0, "meta": {}}


def _headers() -> dict[str, str]:
    """Browser-like headers so Reddit returns JSON."""
    return {
        "User-Agent": USER_AGENT,
        "Accept": "application/json",
    }


def _fetch_posts(client: httpx.Client, sub: str, limit: int) -> list[dict]:
    """
    Fetch hot posts from a subreddit (single request for speed).

    Args:
        client: HTTP client.
        sub: Subreddit name.
        limit: Post limit.

    Returns:
        Post children list.
    """
    url = f"https://www.reddit.com/r/{sub}/hot.json?limit={limit}"
    resp = client.get(url, timeout=12.0)
    resp.raise_for_status()
    return resp.json().get("data", {}).get("children", [])


def compute_reddit_score() -> float:
    """
    Compute normalized Reddit hype score from recent posts.

    Uses keyword hits, high-score posts, and posting velocity in the last 4 hours.

    Returns:
        Score in [0, 1], or 0.0 on error.
    """
    now = time.time()
    if now - _cache["ts"] < 60:
        return float(_cache["score"])

    try:
        now_ts = int(now)
        keyword_hits = 0
        score_hits = 0
        recent_count = 0
        engagement = 0.0
        seen = set()

        with httpx.Client(headers=_headers(), follow_redirects=True) as client:
            for sub, limit in SUBREDDITS:
                try:
                    for child in _fetch_posts(client, sub, limit):
                        post = child.get("data", {})
                        pid = post.get("id")
                        if not pid or pid in seen:
                            continue
                        seen.add(pid)

                        created = int(post.get("created_utc", 0))
                        age = now_ts - created
                        if age > RECENT_SEC:
                            continue

                        recent_count += 1
                        title = (post.get("title") or "").lower()
                        ups = int(post.get("score") or 0)
                        comments = int(post.get("num_comments") or 0)
                        engagement += min(ups, 500) / 500.0 + min(comments, 200) / 200.0

                        if any(kw in title for kw in KEYWORDS):
                            keyword_hits += 1
                        if ups > 50:
                            score_hits += 1
                except Exception:
                    pass
                time.sleep(2)

        velocity = min(1.0, recent_count / 12.0)
        engagement_norm = min(1.0, engagement / max(recent_count, 1) / 2.0)
        buzz = min(1.0, (keyword_hits * 2 + score_hits) / 16.0)
        score = min(1.0, 0.45 * buzz + 0.35 * velocity + 0.2 * engagement_norm)
        score = max(score, 0.05 * velocity)  # baseline when subreddit is active

        _cache["ts"] = now
        _cache["score"] = score
        _cache["meta"] = {
            "recent_posts": recent_count,
            "keyword_hits": keyword_hits,
            "score_hits": score_hits,
        }
        return score
    except Exception as exc:
        _cache["meta"] = {"error": str(exc)[:120]}
        return 0.0


def get_reddit_meta() -> dict:
    """Return debug metadata from last fetch."""
    return dict(_cache.get("meta", {}))
