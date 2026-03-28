import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List

class Line(BaseModel):
    x1: int
    y1: int
    x2: int
    y2: int
    
class Lines(BaseModel):
    lines: List[Line]
    
app = FastAPI(debug=True)

origins = [
    "http://localhost:5173/",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

memory_db = {"lines": []}

@app.get("/lines", response_model=Lines)
def get_lines():
    return Lines(lines=memory_db["lines"])
    
@app.post("/lines")
def add_line(line: Line):
    memory_db["lines"].append(line)
    return line


if __name__ == "__main__":
    uvicorn.run(app="main:app", host="0.0.0.0", port=8000, reload=True)

