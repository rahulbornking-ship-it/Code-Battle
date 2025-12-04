from pydantic import BaseModel, Field, EmailStr, ConfigDict
from typing import List, Optional, Dict
from datetime import datetime, timezone
import uuid

class TopicRating(BaseModel):
    dp: int = 1200
    graphs: int = 1200
    greedy: int = 1200
    arrays: int = 1200
    strings: int = 1200
    math: int = 1200
    trees: int = 1200

class UserStats(BaseModel):
    contests_played: int = 0
    problems_solved: int = 0
    accuracy: float = 0.0
    avg_attempts: float = 0.0
    fastest_ac: Optional[int] = None
    tokens: int = 100

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    email: EmailStr
    password_hash: str
    role: str = "user"  # user, problem_setter, admin
    rating: int = 1200
    topic_ratings: TopicRating = Field(default_factory=TopicRating)
    stats: UserStats = Field(default_factory=UserStats)
    weak_topics: List[str] = Field(default_factory=list)
    achievements: List[str] = Field(default_factory=list)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    name: str
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserResponse(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str
    name: str
    email: EmailStr
    role: str
    rating: int
    topic_ratings: TopicRating
    stats: UserStats
    weak_topics: List[str]
    achievements: List[str]
    created_at: datetime
