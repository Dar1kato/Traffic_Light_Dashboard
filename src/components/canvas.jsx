import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Line } from 'react-konva'
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');       // Herramienta en uso
    const [elements, setElements] = useState([]);               // Elementos Guardados
    const [canMoveElements, setCanMoveElements] = useState(false); 
    const [canCreateElement, setCanCreateElement] = useState(true);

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
    
    // Posición del Mouse
    const getPos = (e) => e.target.getStage().getPointerPosition();

    // Evento: Click Abajo
    const handleMouseDown = (e) => { 
        if (canCreateElement) currentTool.onMouseDown(getPos(e)); 
    }

    // Evento: Mover Mouse
    const handleMouseMove = (e) => { 
        if (canCreateElement) currentTool.onMouseMove(getPos(e)); 
    }    

    // Evento: Soltar Click
    const handleMouseUp = (e) => { 
        if (canCreateElement) currentTool.onMouseUp(getPos(e)); 
    }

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
            <Line key={el.id} points={el.points} stroke="blue" strokeWidth={3} lineCap="round" draggable={canMoveElements}/>
        );

        // Rectángulos
        if (el.type === 'rect') return (
            <Rect key={el.id} x={el.x} y={el.y} width={el.width} height={el.height} stroke="blue" strokeWidth={3} fill="blue" opacity={0.3} draggable={canMoveElements}/>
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
                <button onClick={() => { setActiveTool('line'); setCanCreateElement(true); setCanMoveElements(false); }} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Línea</button>
                <button onClick={() =>{ setActiveTool('rect'); setCanCreateElement(true); setCanMoveElements(false); }} style={{ fontWeight: activeTool === 'rect' ? 'bold' : 'normal' }}>Rectángulo</button>
                <button onClick={() => { setCanCreateElement(false); setCanMoveElements(true); }}>Mover</button>
                <button onClick={() => delteElement()}>Borrar</button>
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