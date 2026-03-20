from pydantic import BaseModel
from typing import Optional

class ChatRequest(BaseModel):
    user_id: str = "00000000-0000-0000-0000-000000000000"  # Nil UUID as default
    page_hash: Optional[str] = ""
    question: str
    conversation_id: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    conversation_id: str
