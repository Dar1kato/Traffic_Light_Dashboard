import { useRef, useState } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'

export default function Canvas() {
    const [lines, setLines] = useState([]);
    const [previewLine, setPreviewLine] = useState(null);
    const isDrawing = useRef(false);
    const startPos = useRef(null);
    const stageRef = useRef(null);

    const getPos = (e) => {
        const stage = e.target.getStage();
        return stage.getPointerPosition();
    };

    const handleMouseDown = (e) => {
        // Ignorar click derecho
        if (e.evt.button !== 0) return;

        isDrawing.current = true;
        const pos = getPos(e);
        startPos.current = pos;

        // Iniciar línea de previsualización
        setPreviewLine({ points: [pos.x, pos.y, pos.x, pos.y] });
    };

    const handleMouseMove = (e) => {
        if (!isDrawing.current || !startPos.current) return;

        const pos = getPos(e);

        // Actualizar línea de previsualización
        setPreviewLine({
            points: [startPos.current.x, startPos.current.y, pos.x, pos.y]
        });
    };

    const handleMouseUp = (e) => {
        if (!isDrawing.current || !startPos.current) return;

        const pos = getPos(e);
        const start = startPos.current;

        // Solo guardar si la línea tiene longitud mínima
        const dx = pos.x - start.x;
        const dy = pos.y - start.y;
        const length = Math.sqrt(dx * dx + dy * dy);

        if (length > 5) {
            setLines(prev => [...prev, {
                id: Date.now(),
                points: [start.x, start.y, pos.x, pos.y]
            }]);
        }

        // Limpiar estado de dibujo
        isDrawing.current = false;
        startPos.current = null;
        setPreviewLine(null);
    };

    return (
        <Stage
            ref={stageRef}
            width={window.innerWidth}
            height={window.innerHeight}
            onMouseDown={handleMouseDown}
            onMouseMove={handleMouseMove}
            onMouseUp={handleMouseUp}
        >
            <Layer>
                {/* Elementos existentes */}
                <Rect
                    x={100}
                    y={50}
                    width={100}
                    height={100}
                    fill="red"
                    shadowBlur={10}
                    draggable
                    opacity={0.3}
                />
                <Line
                    points={[100, 200, 400, 200]}
                    stroke="red"
                    strokeWidth={3}
                    draggable
                />

                {/* Líneas dibujadas */}
                {lines.map(line => (
                    <Line
                        key={line.id}
                        points={line.points}
                        stroke="blue"
                        strokeWidth={3}
                        lineCap="round"
                    />
                ))}

                {/* Línea de previsualización mientras se arrastra */}
                {previewLine && (
                    <Line
                        points={previewLine.points}
                        stroke="blue"
                        strokeWidth={3}
                        lineCap="round"
                        dash={[8, 4]}
                        opacity={0.6}
                    />
                )}
            </Layer>
        </Stage>
    );
}