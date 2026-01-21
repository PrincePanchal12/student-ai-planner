from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path
from pydantic import BaseModel
from typing import List, Dict, Optional
import requests
import json
from datetime import datetime, timedelta

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# Create the main app
app = FastAPI()

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Pydantic Models
class Subject(BaseModel):
    name: str
    hours: float
    priority: int  # 1-5
    difficulty: int  # 1-5

class StudyPlanRequest(BaseModel):
    subjects: List[Subject]
    dailyHours: float

class TimeSlot(BaseModel):
    subject: str
    startTime: str
    endTime: str
    duration: float

class DaySchedule(BaseModel):
    day: str
    slots: List[TimeSlot]

class StudyPlanResponse(BaseModel):
    schedule: List[DaySchedule]
    totalHours: float

class LLMRequest(BaseModel):
    prompt: str
    context: Optional[str] = None

class LLMResponse(BaseModel):
    response: str
    source: str  # "ollama" or "fallback"

class SummarizeRequest(BaseModel):
    text: str

class SummarizeResponse(BaseModel):
    summary: str
    source: str

# Ollama Configuration
OLLAMA_URL = "http://localhost:11434/api/generate"
OLLAMA_MODEL = "llama3"

def call_ollama(prompt: str, max_retries: int = 1) -> tuple[str, str]:
    """Call Ollama LLM with fallback mechanism"""
    try:
        payload = {
            "model": OLLAMA_MODEL,
            "prompt": prompt,
            "stream": False,
            "options": {
                "temperature": 0.7,
                "num_predict": 500
            }
        }
        
        response = requests.post(
            OLLAMA_URL,
            json=payload,
            timeout=15
        )
        
        if response.status_code == 200:
            data = response.json()
            return data.get("response", "").strip(), "ollama"
        else:
            raise Exception(f"Ollama returned status {response.status_code}")
            
    except Exception as e:
        logging.warning(f"Ollama unavailable: {str(e)}. Using fallback.")
        return generate_fallback_response(prompt), "fallback"

def generate_fallback_response(prompt: str) -> str:
    """Generate rule-based fallback responses"""
    prompt_lower = prompt.lower()
    
    # Chatbot responses
    if "hello" in prompt_lower or "hi" in prompt_lower:
        return "Hello! I'm your AI study companion. I'm here to help you with your studies, provide motivation, and answer your questions. How can I assist you today?"
    
    if "motivat" in prompt_lower:
        return "Remember: Every expert was once a beginner. Consistency beats perfection. Take it one day at a time, and celebrate small wins. You've got this! 🎯"
    
    if "stress" in prompt_lower or "anxious" in prompt_lower:
        return "It's natural to feel stressed during studies. Try the Pomodoro technique: study for 25 minutes, then take a 5-minute break. Remember to breathe, stay hydrated, and don't forget to take care of yourself."
    
    if "time management" in prompt_lower or "schedule" in prompt_lower:
        return "Good time management is key! Prioritize tasks by importance and urgency. Use the Study Planner to create a balanced schedule. Remember: it's not about having time, it's about making time."
    
    # Weekly summary fallback
    if "weekly" in prompt_lower and "summary" in prompt_lower:
        return "📊 Weekly Overview:\n\n• You've been consistent with your study routine\n• Focus on maintaining your streak\n• Consider reviewing difficult subjects more frequently\n• Great progress overall - keep going!"
    
    # Summarization fallback
    if len(prompt) > 200:
        return "📝 Key Points Summary:\n\n• Main concepts have been covered in the text\n• Focus on understanding core principles\n• Review and revise regularly\n• Make notes of important points for quick reference"
    
    # Generic response
    return "I'm here to help with your studies! Due to limited resources, I'm providing basic guidance. For complex queries, please ensure Ollama is running. Ask me about study tips, time management, or motivation!"

@api_router.post("/study-plan", response_model=StudyPlanResponse)
async def generate_study_plan(request: StudyPlanRequest):
    """
    Generate a weekly study timetable using rule-based algorithm
    No LLM usage - pure deterministic logic
    """
    try:
        subjects = request.subjects
        daily_hours = request.dailyHours
        
        if not subjects:
            raise HTTPException(status_code=400, detail="No subjects provided")
        
        # Calculate priority weights (don't modify the original objects)
        subjects_with_weights = []
        for subject in subjects:
            weight = subject.priority + subject.difficulty
            subjects_with_weights.append({
                'subject': subject,
                'weight': weight
            })
        
        # Sort by weight (higher = more time needed)
        subjects_sorted = sorted(subjects_with_weights, key=lambda x: x['weight'], reverse=True)
        
        # Total weight
        total_weight = sum(s['weight'] for s in subjects_sorted)
        
        # Weekly hours available (7 days)
        weekly_hours = daily_hours * 7
        
        # Allocate hours proportionally
        for subject_data in subjects_sorted:
            subject_data['allocated_hours'] = (subject_data['weight'] / total_weight) * weekly_hours
        
        # Generate weekly schedule
        days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"]
        schedule = []
        
        start_hour = 9  # Start at 9 AM
        
        for day_idx, day in enumerate(days):
            slots = []
            current_time = start_hour
            hours_for_day = daily_hours
            
            # Distribute subjects across the day
            for subject_data in subjects_sorted:
                subject = subject_data['subject']
                # Calculate hours for this subject today
                hours_per_day = subject_data['allocated_hours'] / 7
                
                if hours_per_day > 0.5:  # Only add if >= 30 minutes
                    duration = min(hours_per_day, hours_for_day)
                    
                    if duration >= 0.5:
                        start_time = f"{int(current_time):02d}:{int((current_time % 1) * 60):02d}"
                        current_time += duration
                        end_time = f"{int(current_time):02d}:{int((current_time % 1) * 60):02d}"
                        
                        slots.append(TimeSlot(
                            subject=subject.name,
                            startTime=start_time,
                            endTime=end_time,
                            duration=round(duration, 2)
                        ))
                        
                        hours_for_day -= duration
                        
                        if hours_for_day <= 0:
                            break
            
            schedule.append(DaySchedule(day=day, slots=slots))
        
        total_scheduled = sum(
            sum(slot.duration for slot in day.slots)
            for day in schedule
        )
        
        return StudyPlanResponse(
            schedule=schedule,
            totalHours=round(total_scheduled, 2)
        )
        
    except Exception as e:
        logging.error(f"Error generating study plan: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e))

@api_router.post("/llm", response_model=LLMResponse)
async def llm_query(request: LLMRequest):
    """
    General LLM endpoint for chatbot, feedback, and coaching
    Uses Ollama with graceful fallback
    """
    try:
        prompt = request.prompt
        
        # Add context if provided
        if request.context:
            prompt = f"Context: {request.context}\n\nQuestion: {prompt}"
        
        response_text, source = call_ollama(prompt)
        
        return LLMResponse(
            response=response_text,
            source=source
        )
        
    except Exception as e:
        logging.error(f"Error in LLM query: {str(e)}")
        # Return fallback even if there's an error
        fallback = generate_fallback_response(request.prompt)
        return LLMResponse(
            response=fallback,
            source="fallback"
        )

@api_router.post("/summarize", response_model=SummarizeResponse)
async def summarize_text(request: SummarizeRequest):
    """
    Summarize notes/text using LLM
    Returns bullet-point summaries with fallback
    """
    try:
        text = request.text
        
        if len(text) < 50:
            raise HTTPException(status_code=400, detail="Text too short to summarize")
        
        # Create summarization prompt
        prompt = f"""Summarize the following text into clear, concise bullet points. Focus on key concepts and important information:

{text}

Provide a summary with bullet points."""
        
        response_text, source = call_ollama(prompt)
        
        return SummarizeResponse(
            summary=response_text,
            source=source
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logging.error(f"Error in summarization: {str(e)}")
        # Fallback summary
        fallback_summary = """📝 Summary (Basic Mode):\n\n• The text covers important concepts\n• Key points have been identified\n• Review the material thoroughly\n• Make your own notes for better retention"""
        return SummarizeResponse(
            summary=fallback_summary,
            source="fallback"
        )

@api_router.get("/")
async def root():
    return {"message": "Student AI Companion API", "status": "active"}

@api_router.get("/health")
async def health_check():
    """Check if Ollama is available"""
    try:
        response = requests.get("http://localhost:11434/api/tags", timeout=2)
        ollama_status = "available" if response.status_code == 200 else "unavailable"
    except:
        ollama_status = "unavailable"
    
    return {
        "status": "healthy",
        "ollama": ollama_status
    }

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)
