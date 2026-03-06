import { useRef, useState } from "react";

export default function useRectTool({ onCommit }) {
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
            type: 'rect',
            x: startPos.current.x,
            y: startPos.current.y,
            width: pos.x - startPos.current.x,
            height: pos.y - startPos.current.y
        });
    }

    const onMouseUp = (pos) => {
        if (!isDrawing.current || !startPos.current) return;

        const area = (pos.x - startPos.current.x) * (pos.y - startPos.current.y);

        if (area > 400 || area < -400) {
            onCommit({
                id: crypto.randomUUID(),
                type: 'rect',
                x: startPos.current.x,
                y: startPos.current.y,
                width: pos.x - startPos.current.x,
                height: pos.y - startPos.current.y,
            })
        }

        isDrawing.current = false;
        startPos.current = null;
        setPreview(null);
    }

    return { onMouseDown, onMouseMove, onMouseUp, preview }
}
