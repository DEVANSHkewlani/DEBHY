from pydantic import BaseModel
from typing import Dict, Optional

class PagePayload(BaseModel):
    user_id: Optional[str] = "anonymous"
    page_hash: Optional[str] = ""
    metadata: Dict[str, str]
    text: str  
