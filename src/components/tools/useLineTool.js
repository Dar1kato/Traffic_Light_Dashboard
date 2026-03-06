import { useRef, useState } from "react";

export default function useLineTool({ onCommit }) {
    const isDrawing = useRef(false);                // Dibujando?
    const startPos = useRef(null);                  // Posición Inicial del Mouse
    const [preview, setPreview] = useState(null);   // Preview de la Figura

    //* Estado: Click Abajo
    const onMouseDown = (pos) => {
        isDrawing.current = true;
        startPos.current = pos;
    }

    //* Estado: Mover Mouse
    const onMouseMove = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        setPreview({
            type: 'line',
            points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
        });
    }

    //* Estado: Soltar CLick
    const onMouseUp = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        // Cálculo de Tamaño de linea
        const dx = pos.x - startPos.current.x;
        const dy = pos.y - startPos.current.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        // Crear Elementos 
        if (length > 5) {   
            onCommit({
                id: crypto.randomUUID(),
                class: 'line-base',
                type: 'line',
                points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
            });
        }

        // Limpiar Dibujo
        isDrawing.current = false;
        startPos.current = null;
        setPreview(null);
    }

    return { onMouseDown, onMouseMove, onMouseUp, preview };
}