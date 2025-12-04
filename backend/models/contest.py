from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
from datetime import datetime, timezone
import uuid

class Contest(BaseModel):
    model_config = ConfigDict(extra="ignore")
    
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    name: str
    description: str
    type: str  # WeeklyContest, MiniRound, NewbieContest, TeamContest, Duel
    start_time: datetime
    end_time: datetime
    duration: int  # minutes
    problem_ids: List[str] = Field(default_factory=list)
    season_id: Optional[str] = None
    rating_change_enabled: bool = True
    status: str = "upcoming"  # upcoming, live, finished
    registered_users: List[str] = Field(default_factory=list)
    created_by: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class ContestCreate(BaseModel):
    name: str
    description: str
    type: str
    start_time: datetime
    end_time: datetime
    duration: int
    problem_ids: List[str] = Field(default_factory=list)
    season_id: Optional[str] = None
    rating_change_enabled: bool = True

class ContestRegister(BaseModel):
    contest_id: str
