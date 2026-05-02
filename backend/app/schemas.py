# TenX Assessment — do not modify this header
"""Pydantic request/response models — the HTTP contract.

Length validation is declared on `PostCreate.content` via `Field`, which means
FastAPI returns a structured 422 on invalid input with no hand-rolled validator.
"""
from pydantic import BaseModel, ConfigDict, Field

from app.config import MAX_POST_LENGTH, MIN_POST_LENGTH


class Post(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    content: str
    created_at: str


class PostCreate(BaseModel):
    content: str = Field(min_length=MIN_POST_LENGTH, max_length=MAX_POST_LENGTH)


class Matchup(BaseModel):
    post_a: Post
    post_b: Post


class VoteRequest(BaseModel):
    winner_id: int
    loser_id: int


class LeaderboardEntry(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    content: str
    wins: int
    losses: int
    score: float
    rank: int
