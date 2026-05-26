from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from pydantic import BaseModel

from rag import (
    scrape_website,
    split_text,
    create_vector_store,
    ask_question
)

app = FastAPI()


# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Home
@app.get("/")
def home():

    return {
        "message": "Website RAG Backend Running"
    }


# URL request model
class URLRequest(BaseModel):

    url: str


# Question request model
class QuestionRequest(BaseModel):

    question: str


# Process website
@app.post("/process-url")
async def process_url(data: URLRequest):

    text = scrape_website(data.url)

    chunks = split_text(text)

    create_vector_store(chunks)

    return {
        "message": "Website indexed successfully"
    }


# Ask question
@app.post("/ask")
async def ask(data: QuestionRequest):

    answer = ask_question(data.question)

    return {
        "answer": answer
    }