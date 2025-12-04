from pydantic import BaseModel, Field, ConfigDict
from typing import Optional
from datetime import datetime, timezone
import uuid

class Submission(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    problem_id: str
    contest_id: Optional[str] = None
    language: str  # cpp, java, python, javascript
    code: str
    verdict: str = "pending"  # AC, WA, TLE, MLE, CE, pending
    score: int = 0
    test_cases_passed: int = 0
    total_test_cases: int = 0
    time_taken: Optional[int] = None  # ms
    memory_used: Optional[int] = None  # MB
    error_message: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class SubmissionCreate(BaseModel):
    problem_id: str
    contest_id: Optional[str] = None
    language: str
    code: str
