from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional, Dict
from datetime import datetime, timezone
import uuid

class TestCase(BaseModel):
    input: str
    output: str
    is_hidden: bool = False

class Subtask(BaseModel):
    name: str
    constraints: str
    score_percentage: int

class Hint(BaseModel):
    h1: Optional[str] = None
    h2: Optional[str] = None
    h3: Optional[str] = None

class Problem(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    slug: str
    description: str
    difficulty: str  # Easy, Medium, Hard
    topics: List[str] = Field(default_factory=list)
    constraints: str = ""
    input_format: str = ""
    output_format: str = ""
    examples: List[Dict[str, str]] = Field(default_factory=list)
    test_cases: List[TestCase] = Field(default_factory=list)
    subtasks: List[Subtask] = Field(default_factory=list)
    hints: Hint = Field(default_factory=Hint)
    editorial: Optional[str] = None
    time_limit: int = 2000  # ms
    memory_limit: int = 256  # MB
    created_by: str  # user id
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ProblemCreate(BaseModel):
    title: str
    slug: str
    description: str
    difficulty: str
    topics: List[str] = Field(default_factory=list)
    constraints: str = ""
    input_format: str = ""
    output_format: str = ""
    examples: List[Dict[str, str]] = Field(default_factory=list)
    test_cases: List[TestCase] = Field(default_factory=list)
    subtasks: List[Subtask] = Field(default_factory=list)
    hints: Hint = Field(default_factory=Hint)
    editorial: Optional[str] = None
    time_limit: int = 2000
    memory_limit: int = 256
