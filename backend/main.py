from fastapi import FastAPI
from pydantic import BaseModel
from typing import List
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

# IMPORTANT: This allows your Chrome Extension to talk to your local server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

class ReviewData(BaseModel):
    reviews: List[str]

@app.post("/summarize")
async def receive_reviews(data: ReviewData):
    print(f"Received {len(data.reviews)} reviews from the extension!")
    # For now, we just send back a fake summary
    return {"summary": "This is a placeholder summary from your Python backend."}