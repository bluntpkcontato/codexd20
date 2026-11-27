from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    is_active: bool

    class Config:
        from_attributes = True

# Character Schemas (MVP)
class CharacterBase(BaseModel):
    name: str
    race: str
    char_class: str
    level: int = 1
    stats: Dict[str, Any] = {}
    inventory: List[Dict[str, Any]] = []
    spells: List[str] = []

class CharacterCreate(CharacterBase):
    pass

class CharacterResponse(CharacterBase):
    id: int
    owner_id: int

    class Config:
        from_attributes = True

# --- AI Schemas ---
class AIPrompt(BaseModel):
    prompt: str

class AIChatMessage(BaseModel):
    message: str
    context: str | None = None

class AIImageRequest(BaseModel):
    hair: str | None = ""
    eyes: str | None = ""
    skin: str | None = ""
    body: str | None = ""
    scars: str | None = ""
    tattoos: str | None = ""
    clothing: str | None = ""
    colors: str | None = ""
    symbols: str | None = ""
    character_desc: str | None = ""
    is_full_body: bool = False
