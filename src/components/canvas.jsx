import { useRef, useState } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');
    const [elements, setElements] = useState([]);

    const onCommit =(element) => {
        setElements(prev => [...prev, element]);
    }

    const lineTool = useLineTool({ onCommit});
    const rectTool = useRectTool({ onCommit });

    const tools = {
        line: lineTool,
        rect: rectTool,
    }
    const currentTool = tools[activeTool]

    const getPos = (e) => e.target.getStage().getPointerPosition();
    const handleMouseDown = (e) => currentTool.onMouseDown(getPos(e));
    const handleMouseMove = (e) => currentTool.onMouseMove(getPos(e));
    const handleMouseUp = (e) => currentTool.onMouseUp(getPos(e));
    
    const renderElement = (el) => {
        if (el.type === 'line') return (
            <Line key={el.id} points={el.points} stroke="blue" strokeWidth={3} lineCap="round" />
        );
        if (el.type === 'rect') return (
            <Rect key={el.id} x={el.x} y={el.y} width={el.width} height={el.height} stroke="blue" strokeWidth={3} fill="blue" opacity={0.3} />
        );
    };

    const renderPreview = (preview) => {
        if (!preview) return null;
        if (preview.type === 'line') return (
            <Line points={preview.points} stroke="blue" strokeWidth={3} dash={[8, 4]} opacity={0.6} />
        );
        if (preview.type === 'rect') return (
            <Rect x={preview.x} y={preview.y} width={preview.width} height={preview.height} stroke="blue" strokeWidth={3} dash={[8, 4]} opacity={0.6} />
        );
    };

    return (
        <>
            {/* Menú provisional */}
            <div style={{ position: 'fixed', zIndex: 10, padding: 10, display: 'flex', gap: 8 }}>
                <button onClick={() => setActiveTool('line')} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Línea</button>
                <button onClick={() => setActiveTool('rect')} style={{ fontWeight: activeTool === 'rect' ? 'bold' : 'normal' }}>Rectángulo</button>
            </div>

            <Stage
                width={window.innerWidth}
                height={window.innerHeight}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                <Layer>
                    {elements.map(renderElement)}
                    {renderPreview(currentTool.preview)}
                </Layer>
            </Stage>
        </>
    );
}