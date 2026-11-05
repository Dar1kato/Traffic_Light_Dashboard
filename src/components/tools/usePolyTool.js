import { useRef, useState } from "react";


export default function usePolyTool({ onCommit }) {
    const startingPos = useRef(null);
    const currentPos = useRef(null);
    const [points, setPoints] = useState([]);
    const [preview, setPreview] = useState(null);   

    const distanceTo = (a, b) => {
        return Math.sqrt((a.x - b.x) ** 2 + (a.y - b.y) ** 2);
    };
    
    const onMouseUp = (pos) => {
        console.log('click en:', pos);

        if (!startingPos.current) {
            startingPos.current = pos;
            setPoints([pos.x, pos.y]);
            
            return;
        }

        if (distanceTo(pos, startingPos.current) < 20) {            
            console.log("puntos al cerrar: ", points);
            onCommit({
                id: crypto.randomUUID(),
                class: 'poly-base',
                type: 'poly',
                points: points
            });

            startingPos.current = null;
            setPoints([]);
            setPreview(null);
            return;
        }

        setPoints(prev => [...prev, pos.x, pos.y]);
        currentPos.current = pos;
        console.log('startingPos:', startingPos.current);
        console.log('points:', points);
    }

    const onMouseMove = (pos) => {
        if (!startingPos.current) return;

        setPreview({
            type: 'poly-preview',
            points: [...points, pos.x, pos.y],
        });
    }

    const onMouseDown = () => {}

    return { onMouseDown, onMouseUp, onMouseMove, preview };
}