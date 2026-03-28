import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

class Element(BaseModel):
    id: str
    class_name: str = Field(alias="class")
    type: str
    points: List[int] = []  # Solo líneas tienen points
    x: Optional[None] = None         # Solo rects tienen x, y, width, height
    y: Optional[None] = None
    width: Optional[float] = None
    height: Optional[float] = None

    class Config:
        populate_by_name = True

class Elements(BaseModel):
    lines: List[Element]

app = FastAPI(debug=True)

origins = ["http://localhost:5173"]  # ← sin slash al final

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

memory_db = {"lines": []}

@app.get("/lines", response_model=Elements)
def get_lines():
    return Elements(lines=memory_db["lines"])

@app.post("/lines", response_model=Element)
def add_element(element: Element):
    memory_db["lines"].append(element)
    return element

@app.delete("/lines")
def clear_lines():
    memory_db["lines"] = []
    return {"message": "Líneas borradas"}

if __name__ == "__main__":
    uvicorn.run(app="main:app", host="0.0.0.0", port=8000, reload=True)
