import asyncio
import uvicorn
from contextlib import asynccontextmanager
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from typing import List, Optional

class Element(BaseModel):
    id: str
    class_name: str = Field(alias="class")
    type: str
    points: List[int] = []
    x: Optional[float] = None
    y: Optional[float] = None
    width: Optional[float] = None
    height: Optional[float] = None

    class Config:
        populate_by_name = True

class Lines(BaseModel):
    lines: List[Element]

class BoundingBoxes(BaseModel):
    boxes: List[Element]


#-----     API     -----#
@asynccontextmanager
async def lifespan(app: FastAPI):
    asyncio.create_task(simulation_loop())
    yield

app = FastAPI(debug=True, lifespan=lifespan)
origins = ["http://localhost:5173"]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

memory_db = {
    "lines": [],
    "boxes": [],
}

# Manejo de clientes WebSocket conectados
class ConnectionManager:
    def __init__(self):
        self.active_connections: List[WebSocket] = []

    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)

    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)

    async def broadcast(self, data: dict):
        for connection in self.active_connections:
            await connection.send_json(data)

manager = ConnectionManager()


# ── Lines ──────────────────────────────────────────────────────────────────────

@app.get("/lines", response_model=Lines)
def get_lines():
    return Lines(lines=memory_db["lines"])

@app.post("/lines", response_model=Element)
def add_line(line: Element):
    memory_db["lines"].append(line)
    return line

@app.delete("/lines")
def clear_lines():
    memory_db["lines"] = []
    return {"message": "Líneas borradas"}


# ── Bounding Boxes ─────────────────────────────────────────────────────────────

@app.get("/bounding_boxes", response_model=BoundingBoxes)
def get_bounding_boxes():
    return BoundingBoxes(boxes=memory_db["boxes"])

#! Endpoint temporal: será usado por YOLO en el futuro
@app.post("/bounding_boxes", response_model=BoundingBoxes)
async def receive_bounding_boxes(payload: BoundingBoxes):
    """
    Endpoint para recibir bounding boxes desde un proceso externo (ej. YOLO).
    Reemplaza las boxes en memoria y las transmite a todos los clientes WebSocket conectados.
    """
    memory_db["boxes"] = payload.boxes
    boxes_serialized = [
        box.model_dump(by_alias=True) for box in payload.boxes
    ]
    await manager.broadcast({"boxes": boxes_serialized})
    return payload


# ── WebSocket ──────────────────────────────────────────────────────────────────

@app.websocket("/ws/bounding_boxes")
async def websocket_bounding_boxes(websocket: WebSocket):
    await manager.connect(websocket)

    boxes_serialized = [
        box.model_dump(by_alias=True) for box in memory_db["boxes"]
    ]
    await websocket.send_json({"boxes": boxes_serialized})

    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(websocket)


# ── Simulación ─────────────────────────────────────────────────────────────────

CANVAS_W = 1280
CANVAS_H = 720

OFFSET = 200
# Posición fija X y tamaño de la box simulada
SIM_BOX_W = 120
SIM_BOX_H = 80
SIM_BOX_X = (CANVAS_W // 2 - SIM_BOX_W // 2) # Centrada horizontalmente
SIM_SPEED1 = 6                                 # Píxeles por frame
SIM_SPEED2 = 4
SIM_SPEED3 = 5
SIM_FPS   = 30                                 # Frames por segundo

async def simulation_loop():
    y1 = 0.0
    box1 = Element(**{
        "id":    "sim-box-0",
        "class": "bbox",
        "type":  "rect",
        "x":     float(SIM_BOX_X + OFFSET),
        "y":     y1,
        "width": float(SIM_BOX_W),
        "height": float(SIM_BOX_H),
    })
    
    y2 = 0.0
    box2 = Element(**{
        "id":    "sim-box-0",
        "class": "bbox",
        "type":  "rect",
        "x":     float(SIM_BOX_X + OFFSET * 2),
        "y":     y2,
        "width": float(SIM_BOX_W),
        "height": float(SIM_BOX_H),
    })
    
    y3 = 0.0
    box3 = Element(**{
        "id":    "sim-box-0",
        "class": "bbox",
        "type":  "rect",
        "x":     float(SIM_BOX_X + OFFSET * 3),
        "y":     y3,
        "width": float(SIM_BOX_W),
        "height": float(SIM_BOX_H),
    })

    while True:
        y1 += SIM_SPEED1
        y2 += SIM_SPEED2
        y3 += SIM_SPEED3
        
        if y1 > CANVAS_H: y1 = -SIM_BOX_H
        if y2 > CANVAS_H: y2 = -SIM_BOX_H
        if y3 > CANVAS_H: y3 = -SIM_BOX_H
            
        box1.y = y1
        box2.y = y2
        box3.y = y3
        
        memory_db["boxes"] = [box1, box2]

        await manager.broadcast({"boxes": [box1.model_dump(by_alias=True), box2.model_dump(by_alias=True), box3.model_dump(by_alias=True)]})
        await asyncio.sleep(1 / SIM_FPS)

if __name__ == "__main__":
    uvicorn.run(app="main:app", host="0.0.0.0", port=8000, reload=True)