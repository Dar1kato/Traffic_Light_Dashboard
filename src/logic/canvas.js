import Konva from 'konva';
import api from '../api/api';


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
