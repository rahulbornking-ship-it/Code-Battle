from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, timezone
import uuid

class Discussion(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    problem_id: Optional[str] = None
    contest_id: Optional[str] = None
    author_id: str
    author_name: str
    content: str
    upvotes: int = 0
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class DiscussionCreate(BaseModel):
    problem_id: Optional[str] = None
    contest_id: Optional[str] = None
    content: str
