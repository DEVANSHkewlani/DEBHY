from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class DeadlineCreate(BaseModel):
    bookmark_id: int
    deadline_at: datetime
    reminder_at: Optional[datetime] = None
    status: Optional[str] = "pending"

class DeadlineUpdate(BaseModel):
    deadline_at: Optional[datetime] = None
    reminder_at: Optional[datetime] = None
    status: Optional[str] = None

class DeadlineResponse(BaseModel):
    id: int
    bookmark_id: int
    deadline_at: datetime
    reminder_at: Optional[datetime]
    status: str

class DeadlineList(BaseModel):
    deadlines: List[DeadlineResponse]
    total: int
