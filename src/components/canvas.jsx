import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');   // Herramienta en uso
    const [elements, setElements] = useState([]);           // Elementos Guardados

    // Guardar Elementos Creados
    const onCommit =(element) => {
        setElements(prev => [...prev, element]);
    }

    const lineTool = useLineTool({ onCommit});              // Herramienta de Linea
    const rectTool = useRectTool({ onCommit });             // Herramienta de Rectangulo

    // Diccionario de Herramientas
    const tools = {
        line: lineTool,
        rect: rectTool,
    }

    // Referencia a Herramienta en Uso
    const currentTool = tools[activeTool]

    // Funciones de Creación de Elementos
    const getPos = (e) => e.target.getStage().getPointerPosition();     // Posición del Mouse
    const handleMouseDown = (e) => currentTool.onMouseDown(getPos(e));  // Evento: Click Abajo
    const handleMouseMove = (e) => currentTool.onMouseMove(getPos(e));  // Evento: Mover Mouse
    const handleMouseUp = (e) => currentTool.onMouseUp(getPos(e));      // Evento: Soltar Click

    // Gurdar JSON de los Elementos Creados
    const getElementsJSON = () => {
        const json = JSON.stringify(elements, null, 2);
        console.log(json);
    }

    // Cargar JSON de los Elementos Creados
    const loadElementsJSON = () => {
        fetch("elementsData.json")
            .then(function(response){
                return response.json();
            })
            .then(function(elementsJSON){
                setElements(elementsJSON);
            })
    }

    //! Cargado Automatico de Elementos
    /**
    useEffect(() => {
        loadElementsJSON()
    }, [])
     */
    
    // Mostrar Elementos
    const renderElement = (el) => {
        // Lineas
        if (el.type === 'line') return (
            <Line key={el.id} points={el.points} stroke="blue" strokeWidth={3} lineCap="round" />
        );

        // Rectángulos
        if (el.type === 'rect') return (
            <Rect key={el.id} x={el.x} y={el.y} width={el.width} height={el.height} stroke="blue" strokeWidth={3} fill="blue" opacity={0.3} />
        );
    };

    // Mostrar Preview de Elementos
    const renderPreview = (preview) => {
        if (!preview) return null;

        // Lineas
        if (preview.type === 'line') return (
            <Line points={preview.points} stroke="blue" strokeWidth={3} dash={[8, 4]} opacity={0.6} />
        );

        // Rectángulos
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
                <button onClick={() => console.log(elements)}>Get Points</button>
                <button onClick={() => getElementsJSON()}>Guardar</button>
                <button onClick={() => loadElementsJSON()}>Cargar</button>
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