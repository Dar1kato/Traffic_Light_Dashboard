import Konva from 'konva';
import api from '../api/api';

const WS_URL = 'ws://localhost:8000/ws/bounding_boxes';

export function connectToBackend(wsRef, setBoundingBoxes) {
    let reconnectTimer;
    let shouldReconnect = true;

    const connect = () => {
        if (!shouldReconnect) return;

        const ws = new WebSocket(WS_URL);
        wsRef.current = ws;

        ws.onopen = () => {
            console.log('[WS] Conectado al servidor de bounding boxes');
        };

        ws.onmessage = (event) => {
            try {
                const data = JSON.parse(event.data);
                if (Array.isArray(data.boxes)) {
                    setBoundingBoxes(data.boxes);
                }
            } catch (err) {
                console.error('[WS] Error al parsear mensaje:', err);
            }
        };

        ws.onerror = (err) => {
            console.error('[WS] Error:', err);
        };

        ws.onclose = () => {
            if (!shouldReconnect) return;
            console.warn('[WS] Conexión cerrada. Reintentando en 3s...');
            reconnectTimer = setTimeout(connect, 3000);
        };
    };

    connect();

    return () => {
        shouldReconnect = false;
        clearTimeout(reconnectTimer);

        if (wsRef.current) {
            wsRef.current.onclose = null;
            wsRef.current.close();
            wsRef.current = null;
        }
    };
}
 

export function getCollidingLineIDs(elements, boundingBoxes) {
    const lines = elements.filter(element => element.type === 'line');
    const rectangles = boundingBoxes.filter(element => element.type === 'rect');
    const collidingIDs = new Set();

    rectangles.forEach(rectangle => {
        const rectangleBounds = {
            x: rectangle.x,
            y: rectangle.y,
            width: rectangle.width,
            height: rectangle.height,
        };

        lines.forEach(line => {
            const [x1, y1, x2, y2] = line.points;
            const lineBounds = {
                x: Math.min(x1, x2),
                y: Math.min(y1, y2),
                width: Math.abs(x2 - x1),
                height: Math.abs(y2 - y1),
            };

            if (Konva.Util.haveIntersection(rectangleBounds, lineBounds)) {
                collidingIDs.add(line.id);
            }
        });
    });

    return collidingIDs;
}

export function deleteElement(elements, item) {
    return elements.filter((element) => element.id !== item.target.id())
}

export async function saveElements(elements) {
    try {
        await api.delete("/lines");
        for (const element of elements) {
            await api.post('/lines', element);
        }
        console.log("Guardado exitoso");
    } catch (error) {
        console.error("Error Posting: ", error);
    }
}

export async function loadElements() {
    try {
        const response = await api.get("/lines");
        return response.data.lines;
    } catch (error) {
        console.error("Error Fetching: ", error);
    }
}
