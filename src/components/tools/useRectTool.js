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

        onCommit({
            id: Date.now(),
            type: 'rect',
            x: startPos.current.x,
            y: startPos.current.y,
            width: pos.x - startPos.current.x,
            height: pos.y - startPos.current.y,
        })

        isDrawing.current = false;
        startPos.current = null;
        setPreview(null);
    }

    return { onMouseDown, onMouseMove, onMouseUp, preview }
}
