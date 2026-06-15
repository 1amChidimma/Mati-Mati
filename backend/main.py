from fastapi import FastAPI, UploadFile, File
from faster_whisper import WhisperModel
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
import os

from nlp import nlp_processing
from entity import math_entity_constructor
from steps import generate_steps
from normalizer import process_igbo_math

app = FastAPI()

print("Loading Whisper model...")
whisper_model = WhisperModel("small", device="cpu", compute_type="int8")
print("Whisper model loaded!")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class MathRequest(BaseModel):
    text: str


# ── Core math pipeline (called by every endpoint) ───────────────

def solve_math(nlp_output, original_input):
    if nlp_output["operation"] is None:
        return {
            "success": False,
            "message": "I could not understand the maths operation. Try using add, subtract, multiply, or divide.",
            "input": original_input,
            "nlp_output": nlp_output,
            "entity": None,
            "steps": []
        }

    if len(nlp_output["numbers"]) != 2:
        return {
            "success": False,
            "message": "I need exactly two numbers to solve this question.",
            "input": original_input,
            "nlp_output": nlp_output,
            "entity": None,
            "steps": []
        }

    entity = math_entity_constructor(nlp_output)
    steps = generate_steps(entity)

    return {
        "success": True,
        "message": "Math question processed successfully.",
        "input": original_input,
        "nlp_output": nlp_output,
        "entity": entity,
        "steps": steps
    }


# ── Transcription helpers ────────────────────────────────────────

async def transcribe_english(audio: UploadFile) -> str:
    temp_file = f"temp_{audio.filename}"
    with open(temp_file, "wb") as buffer:
        buffer.write(await audio.read())
    try:
        segments, _ = whisper_model.transcribe(
            temp_file,
            language="en",
            task="transcribe"
        )
        return " ".join(segment.text.strip() for segment in segments)
    finally:
        if os.path.exists(temp_file):
            os.remove(temp_file)


async def transcribe_igbo(audio: UploadFile) -> str:
    temp_file = f"temp_{audio.filename}"
    with open(temp_file, "wb") as buffer:
        buffer.write(await audio.read())
    try:
        segments, _ = whisper_model.transcribe(
            temp_file,
            task="transcribe",
            initial_prompt="""
otu, abuo, ato, ano, ise,
isii, asaa, asato, itoolu, iri,
iri na otu, iri na abuo,
gbakwunyere, gbako, wepuru, mubara, kewara
"""
        )
        return " ".join(segment.text.strip() for segment in segments).strip()
    finally:
        if os.path.exists(temp_file):
            os.remove(temp_file)


# Endpoints

@app.post("/math/english/text")
def english_text(request: MathRequest):
    nlp_output = nlp_processing(request.text)
    return solve_math(nlp_output, request.text)


@app.post("/math/english/speech")
async def english_speech(audio: UploadFile = File(...)):
    transcript = await transcribe_english(audio)
    nlp_output = nlp_processing(transcript)
    result = solve_math(nlp_output, transcript)
    result["transcript"] = transcript
    return result


@app.post("/math/igbo/text")
def igbo_text(request: MathRequest):
    nlp_output = process_igbo_math(request.text)
    return solve_math(nlp_output, request.text)


@app.post("/math/igbo/speech")
async def igbo_speech(audio: UploadFile = File(...)):
    transcript = await transcribe_igbo(audio)
    nlp_output = process_igbo_math(transcript)
    result = solve_math(nlp_output, transcript)
    result["transcript"] = transcript
    return result