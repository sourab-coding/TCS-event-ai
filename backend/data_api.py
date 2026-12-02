from sqlite3 import IntegrityError
from typing import Any, Literal
from urllib.parse import urlsplit
from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel, Field
from local_store import run_query

router = APIRouter()


class LocalQuery(BaseModel):
    table: str
    operation: Literal["select", "insert", "update", "delete", "upsert"] = "select"
    columns: str = "*"
    filters: list[tuple[str, str, Any]] = Field(default_factory=list)
    sort: tuple[str, bool] | None = None
    limit: int | None = Field(default=None, ge=0)
    values: list[dict] | dict | None = None
    conflict: str | None = None


@router.post("/api/local/data")
def query_local_data(query: LocalQuery, request: Request):
    loopback = {"localhost", "127.0.0.1", "::1"}
    origin = request.headers.get("origin")
    if (request.url.hostname not in loopback or
            (origin and urlsplit(origin).hostname not in loopback) or
            request.headers.get("content-type", "").split(";")[0] != "application/json"):
        raise HTTPException(403, "Local JSON requests only")
    try:
        return run_query(**query.model_dump())
    except IntegrityError as exc:
        raise HTTPException(409, "Record already exists") from exc
    except (ValueError, TypeError) as exc:
        raise HTTPException(400, str(exc)) from exc

