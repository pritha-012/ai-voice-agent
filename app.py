from fastapi import FastAPI, UploadFile, File, Request, HTTPException
from fastapi.responses import JSONResponse, HTMLResponse
from fastapi.staticfiles import StaticFiles
from fastapi.templating import Jinja2Templates
from dotenv import load_dotenv
import assemblyai as aai
import google.generativeai as genai
from gtts import gTTS
import os
import uuid

# ==============================
# Load API Keys
# ==============================
load_dotenv()
ASSEMBLYAI_API_KEY = os.getenv("ASSEMBLYAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not ASSEMBLYAI_API_KEY:
    raise ValueError("❌ Missing AssemblyAI API key")
if not GEMINI_API_KEY:
    raise ValueError("❌ Missing GEMINI_API_KEY in .env")

# Configure AssemblyAI + Gemini
aai.settings.api_key = ASSEMBLYAI_API_KEY
genai.configure(api_key=GEMINI_API_KEY)
model = genai.GenerativeModel("gemini-1.5-flash")

# ==============================
# FastAPI Setup
# ==============================
app = FastAPI()
app.mount("/static", StaticFiles(directory="static"), name="static")
templates = Jinja2Templates(directory="templates")


@app.post("/agent/chat/{session_id}")
async def process_audio(session_id: str, file: UploadFile = File(...)):
    try:
        # Save uploaded file temporarily
        temp_filename = f"temp_{uuid.uuid4()}.wav"
        with open(temp_filename, "wb") as f:
            f.write(await file.read())

        # 1️⃣ Transcribe using AssemblyAI
        transcriber = aai.Transcriber()
        transcript = transcriber.transcribe(temp_filename)

        if transcript.status != "completed":
            raise HTTPException(status_code=500, detail="❌ Transcription failed")

        user_text = transcript.text

        # 2️⃣ Generate response with Gemini
        response = model.generate_content(user_text)
        ai_text = response.text.strip()

        # 3️⃣ Convert to speech with gTTS
        tts = gTTS(ai_text)
        audio_filename = f"static/{uuid.uuid4()}.mp3"
        tts.save(audio_filename)

        # Cleanup temp file
        os.remove(temp_filename)

        return JSONResponse({
            "session_id": session_id,
            "user_text": user_text,
            "ai_text": ai_text,
            "audio_url": f"/{audio_filename}"
        })

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# ==============================
# Serve Frontend (index.html)
# ==============================
@app.get("/", response_class=HTMLResponse)
async def read_index(request: Request):
    return templates.TemplateResponse("index.html", {"request": request})
