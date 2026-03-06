import { useRef, useState } from "react";

export default function useLineTool({ onCommit }) {
    const isDrawing = useRef(false);
    const startPos = useRef(null);
    const [preview, setPreview] = useState(null);

    const onMouseDown = (pos) => {
        isDrawing.current = true;
        startPos.current = pos;
    }

    const onMouseMove = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        setPreview({
            type: 'line',
            points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
        });
    }

    const onMouseUp = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        const dx = pos.x - startPos.current.x;
        const dy = pos.y - startPos.current.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length > 5) {   
            onCommit({
                id: crypto.randomUUID(),
                type: 'line',
                points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
            });
        }

        isDrawing.current = false;
        startPos.current = null;
        setPreview(null);
    }

    return { onMouseDown, onMouseMove, onMouseUp, preview };
}