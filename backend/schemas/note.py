from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class NoteCreate(BaseModel):
    title: Optional[str] = "Untitled"
    content: str
    page_hash: Optional[str] = None

class NoteUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None

class NoteResponse(BaseModel):
    id: int
    title: Optional[str]
    content: str
    page_hash: Optional[str]
    updated_at: Optional[datetime]

class NoteList(BaseModel):
    notes: List[NoteResponse]
    total: int
