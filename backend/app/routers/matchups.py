# TenX Assessment — do not modify this header
"""Endpoints for random matchup retrieval, vote recording, and ranked leaderboard.

Owns GET /matchup, POST /matchup/vote, and GET /leaderboard with sort dispatch.
Ranking formulas are delegated to `app.ranking`; Pydantic schemas live in
`app.schemas`. The aggregation SQL produces a wider dict than the response
model — `last_match_at` and `created_at` are internal to ranking and dropped
when building LeaderboardEntry.
"""
import sqlite3

from fastapi import APIRouter, HTTPException, Query, Response, status

from app.database import connection
from app.ranking import sort_best, sort_controversial, sort_hot, sort_recent
from app.schemas import LeaderboardEntry, Matchup, Post, VoteRequest

router = APIRouter(tags=["matchups"])


# region: leaderboard-dispatch
SORTERS = {
    "recent": sort_recent,
    "best": sort_best,
    "hot": sort_hot,
    "controversial": sort_controversial,
}
# endregion: leaderboard-dispatch


@router.get("/matchup", response_model=Matchup)
def get_matchup() -> Matchup:
    with connection() as conn:
        rows = conn.execute(
            "SELECT id, content, created_at FROM posts ORDER BY RANDOM() LIMIT 2"
        ).fetchall()

    if len(rows) < 2:
        raise HTTPException(
            status_code=409,
            detail="Not enough posts for a matchup (need at least 2)",
        )

    a, b = rows[0], rows[1]
    return Matchup(
        post_a=Post(id=a["id"], content=a["content"], created_at=a["created_at"]),
        post_b=Post(id=b["id"], content=b["content"], created_at=b["created_at"]),
    )


@router.post("/matchup/vote", status_code=status.HTTP_204_NO_CONTENT)
def record_vote(payload: VoteRequest) -> Response:
    # TODO: insert a row into the matchups table recording (winner_id, loser_id).
    # The table's CHECK and FK constraints already reject self-votes and unknown
    # post ids — translate sqlite3.IntegrityError into HTTP 400.
    raise NotImplementedError("record_vote is not implemented yet")


@router.get("/leaderboard", response_model=list[LeaderboardEntry])
def get_leaderboard(sort: str = Query("best")) -> list[LeaderboardEntry]:
    # region: leaderboard-dispatch
    # TODO: validate `sort` against SORTERS and pick the right sort function.
    # Unknown sort → HTTP 400.
    raise NotImplementedError("leaderboard sort dispatch is not implemented yet")
    # endregion: leaderboard-dispatch

    # region: leaderboard-aggregation
    # TODO: aggregate posts with their wins/losses/last_match_at from the
    # matchups table in a single query, then build the list[dict] the ranking
    # functions consume.
    # endregion: leaderboard-aggregation
