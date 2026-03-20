from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class BookmarkCreate(BaseModel):
    url: str
    title: Optional[str] = None
    page_hash: Optional[str] = None
    tags: Optional[List[str]] = []
    importance_score: Optional[int] = 0
    user_note: Optional[str] = None
    favicon: Optional[str] = None
    priority: Optional[str] = "normal"
    deadline_at: Optional[datetime] = None

class BookmarkResponse(BaseModel):
    id: int
    url: str
    title: Optional[str]
    page_hash: Optional[str]
    tags: Optional[List[str]]
    importance_score: Optional[int]
    user_note: Optional[str]
    favicon: Optional[str]
    priority: Optional[str]
    deadline_at: Optional[datetime]
    created_at: Optional[datetime]

class BookmarkList(BaseModel):
    bookmarks: List[BookmarkResponse]
    total: int
