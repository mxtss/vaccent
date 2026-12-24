# app/models.py
from pydantic import BaseModel, Field
from typing import Optional

class TTSRequest(BaseModel):
    text: str = Field(..., example="This is a test voice over.")
    voice: str = Field(..., example="bm_george")
    speed: float = Field(1.3, gt=0.1, lt=3.0, example=1.3) # Added validation range
    split_pattern: Optional[str] = Field(r'\n+', example=r'\n+')

class StatusResponse(BaseModel):
    status: str
    lang_code: Optional[str]

class UnloadResponse(BaseModel):
    status: str
    message: str