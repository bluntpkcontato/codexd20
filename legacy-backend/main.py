from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from datetime import timedelta
import os
import json
from dotenv import load_dotenv
from openai import OpenAI
import anthropic
import google.generativeai as genai

import models
import schemas
import auth
from database import engine, get_db

load_dotenv()

# Create DB Tables automatically (MVP approach)
models.Base.metadata.create_all(bind=engine)

# AI Setup (inicialização segura para não quebrar o boot sem variáveis de ambiente)
def get_openai_client():
    key = os.getenv("OPENAI_API_KEY")
    if not key or key == "sua_chave_aqui":
        return None
    return OpenAI(api_key=key)

def get_anthropic_client():
    key = os.getenv("ANTHROPIC_API_KEY")
    if not key or key == "sua_chave_aqui":
        return None
    return anthropic.Anthropic(api_key=key)

if os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "sua_chave_aqui":
    genai.configure(api_key=os.getenv("GEMINI_API_KEY"))


app = FastAPI(
    title="CODEX D20 API",
    description="Backend API for CODEX D20 premium tabletop RPG companion",
    version="1.0.0",
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        origin.strip()
        for origin in os.getenv(
            "ALLOWED_ORIGINS", "http://localhost:3000"
        ).split(",")
        if origin.strip()
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def read_root():
    return {"message": "Welcome to CODEX D20 API"}

@app.get("/health")
def health_check():
    return {"status": "ok"}

@app.post("/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = db.query(models.User).filter((models.User.email == user.email) | (models.User.username == user.username)).first()
    if db_user:
        raise HTTPException(status_code=400, detail="Email or username already registered")
    
    hashed_password = auth.get_password_hash(user.password)
    new_user = models.User(username=user.username, email=user.email, hashed_password=hashed_password)
    db.add(new_user)
    db.commit()
    db.refresh(new_user)
    return new_user

@app.post("/login", response_model=schemas.Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.username == form_data.username).first()
    if not user or not auth.verify_password(form_data.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    access_token_expires = timedelta(minutes=auth.ACCESS_TOKEN_EXPIRE_MINUTES)
    access_token = auth.create_access_token(
        data={"sub": user.username}, expires_delta=access_token_expires
    )
    return {"access_token": access_token, "token_type": "bearer"}

@app.get("/users/me", response_model=schemas.UserResponse)
def read_users_me(current_user: models.User = Depends(auth.get_current_user)):
    return current_user

@app.post("/characters", response_model=schemas.CharacterResponse)
def create_character(character: schemas.CharacterCreate, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    db_character = models.Character(
        owner_id=current_user.id,
        name=character.name,
        race=character.race,
        char_class=character.char_class,
        level=character.level,
        stats=character.stats,
        inventory=character.inventory,
        spells=character.spells
    )
    db.add(db_character)
    db.commit()
    db.refresh(db_character)
    return db_character

@app.get("/characters", response_model=list[schemas.CharacterResponse])
def read_characters(db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    characters = db.query(models.Character).filter(models.Character.owner_id == current_user.id).all()
    return characters

@app.get("/characters/{character_id}", response_model=schemas.CharacterResponse)
def read_character(character_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(auth.get_current_user)):
    character = db.query(models.Character).filter(
        models.Character.id == character_id,
        models.Character.owner_id == current_user.id
    ).first()
    if not character:
        raise HTTPException(status_code=404, detail="Character not found")
    return character

# --- AI Endpoints ---

@app.post("/ai/generate-character")
def generate_character_ai(prompt_data: schemas.AIPrompt, current_user: models.User = Depends(auth.get_current_user)):
    has_openai = os.getenv("OPENAI_API_KEY") and os.getenv("OPENAI_API_KEY") != "sua_chave_aqui"
    has_anthropic = os.getenv("ANTHROPIC_API_KEY") and os.getenv("ANTHROPIC_API_KEY") != "sua_chave_aqui"
    has_gemini = os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "sua_chave_aqui"
    
    if not has_openai and not has_anthropic and not has_gemini:
        # Mock response if no key is provided
        return {
            "name": "Eldrin, o Sombrio (Gerado por IA)",
            "race": "Elfo",
            "char_class": "Patrulheiro",
            "stats": {"FOR": 10, "DES": 16, "CON": 12, "INT": 10, "SAB": 14, "CAR": 8}
        }
    
    try:
        system_prompt = "Você é um assistente criador de personagens de RPG. Responda APENAS com um JSON contendo as chaves: 'name' (string), 'race' (string), 'char_class' (string), e 'stats' (um dicionário com FOR, DES, CON, INT, SAB, CAR variando de 8 a 18)."
        
        if has_gemini:
            model = genai.GenerativeModel("gemini-2.5-flash", system_instruction=system_prompt)
            response = model.generate_content(prompt_data.prompt)
            content = response.text
            if "{" in content and "}" in content:
                content = content[content.find("{"):content.rfind("}")+1]
            return json.loads(content)
        elif has_anthropic:
            client = get_anthropic_client()
            response = client.messages.create(
                model="claude-3-5-haiku-latest",
                max_tokens=1024,
                system=[{"type": "text", "text": system_prompt, "cache_control": {"type": "ephemeral"}}],
                messages=[{"role": "user", "content": prompt_data.prompt}]
            )
            # Find JSON block or parse directly
            content = response.content[0].text
            if "{" in content and "}" in content:
                content = content[content.find("{"):content.rfind("}")+1]
            return json.loads(content)
        else:
            client = get_openai_client()
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                response_format={"type": "json_object"},
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt_data.prompt}
                ]
            )
            return json.loads(response.choices[0].message.content)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/chat")
def chat_with_master(chat_data: schemas.AIChatMessage, current_user: models.User = Depends(auth.get_current_user)):
    has_openai = os.getenv("OPENAI_API_KEY") and os.getenv("OPENAI_API_KEY") != "sua_chave_aqui"
    has_anthropic = os.getenv("ANTHROPIC_API_KEY") and os.getenv("ANTHROPIC_API_KEY") != "sua_chave_aqui"
    has_gemini = os.getenv("GEMINI_API_KEY") and os.getenv("GEMINI_API_KEY") != "sua_chave_aqui"

    if not has_openai and not has_anthropic and not has_gemini:
        return {"response": f"Mestre Assistente Offline: Configure sua API Key no arquivo .env para conversar comigo. Você me perguntou: '{chat_data.message}'"}
    
    try:
        system_prompt = "Você é o 'Mestre Assistente' do app CODEX D20. Você ajuda os jogadores com regras de RPG 5e em português de forma simples, épica e didática. Seja curto e direto."
        if chat_data.context:
            system_prompt += f"\nO jogador está atualmente vendo o seguinte contexto:\n{chat_data.context}"

        if has_gemini:
            model = genai.GenerativeModel("gemini-2.5-flash", system_instruction=system_prompt)
            response = model.generate_content(chat_data.message)
            return {"response": response.text}
        elif has_anthropic:
            # Claude with Prompt Caching (reduces token cost by up to 90% for repeated system prompts)
            client = get_anthropic_client()
            response = client.messages.create(
                model="claude-3-5-haiku-latest",
                max_tokens=2048,
                system=[{"type": "text", "text": system_prompt, "cache_control": {"type": "ephemeral"}}],
                messages=[{"role": "user", "content": chat_data.message}]
            )
            return {"response": response.content[0].text}
        else:
            client = get_openai_client()
            response = client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": chat_data.message}
                ]
            )
            return {"response": response.choices[0].message.content}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/ai/generate-image")
def generate_image_ai(
    request_data: schemas.AIImageRequest,
    current_user: models.User = Depends(auth.get_current_user),
):
    prompt_parts = []
    if request_data.character_desc:
        prompt_parts.append(request_data.character_desc)
    if request_data.hair:
        prompt_parts.append(f"hair: {request_data.hair}")
    if request_data.eyes:
        prompt_parts.append(f"eyes: {request_data.eyes}")
    if request_data.skin:
        prompt_parts.append(f"skin: {request_data.skin}")
    if request_data.body:
        prompt_parts.append(f"body: {request_data.body}")
    if request_data.scars:
        prompt_parts.append(f"scars: {request_data.scars}")
    if request_data.tattoos:
        prompt_parts.append(f"tattoos: {request_data.tattoos}")
    if request_data.clothing:
        prompt_parts.append(f"clothing: {request_data.clothing}")
    if request_data.colors:
        prompt_parts.append(f"main colors: {request_data.colors}")
    if request_data.symbols:
        prompt_parts.append(f"symbols: {request_data.symbols}")

    view_type = "full body shot" if request_data.is_full_body else "close-up portrait"
    desc_str = ", ".join(prompt_parts)
    full_prompt = f"Premium D&D RPG character {view_type}, {desc_str}, high quality digital art style, highly detailed, dramatic lighting, game concept art"

    if not os.getenv("OPENAI_API_KEY") or os.getenv("OPENAI_API_KEY") == "sua_chave_aqui":
        import urllib.parse
        import random
        encoded = urllib.parse.quote(full_prompt)
        seed = random.randint(1, 100000)
        pollinations_url = f"https://image.pollinations.ai/prompt/{encoded}?width=1024&height=1024&model=flux&seed={seed}"
        return {"image_url": pollinations_url}

    try:
        client = get_openai_client()
        response = client.images.generate(
            model="dall-e-3",
            prompt=full_prompt,
            n=1,
            size="1024x1024"
        )
        return {"image_url": response.data[0].url}
    except Exception as e:
        import urllib.parse
        encoded = urllib.parse.quote(full_prompt)
        return {"image_url": f"https://image.pollinations.ai/prompt/{encoded}?width=1024&height=1024&model=flux"}
