import { useRef, useState } from "react";

export default function useRectTool({ onCommit }) {
    const isDrawing = useRef(false);                // Dibujando?
    const startPos = useRef(null);                  // Posición inicial del Mouse
    const [preview, setPreview] = useState(null);   // Preview de la Figura

    //* Evento: Click Abajo
    const onMouseDown = (pos) => {
        isDrawing.current = true;
        startPos.current = pos;
    }

    //* Evento: Mover Mouse
    const onMouseMove = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        setPreview({
            type: 'rect',
            x: startPos.current.x,
            y: startPos.current.y,
            width: pos.x - startPos.current.x,
            height: pos.y - startPos.current.y
        });
    }

    //* Evento: Soltar Click
    const onMouseUp = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        // Calcular Tamaño de la Figura
        const area = (pos.x - startPos.current.x) * (pos.y - startPos.current.y);

        // Crear Elemento
        if (area > 400 || area < -400) {
            onCommit({
                id: crypto.randomUUID(),
                class: 'rect-base',
                type: 'rect',
                x: startPos.current.x,
                y: startPos.current.y,
                width: pos.x - startPos.current.x,
                height: pos.y - startPos.current.y,
            })
        }

        // Limpiar Dibujo
        isDrawing.current = false;
        startPos.current = null;
        setPreview(null);
    }

    return { onMouseDown, onMouseMove, onMouseUp, preview }
}
