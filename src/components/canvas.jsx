import { useEffect, useRef, useState } from 'react'
import { Stage, Layer, Rect, Line, Arrow } from 'react-konva'
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';
import '../styles/canvas.css';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');               // Herramienta en uso
    const [elements, setElements] = useState([]);                       // Elementos Guardados
    const [canMoveElements, setCanMoveElements] = useState(false);      // Mover Elementos
    const [canCreateElement, setCanCreateElement] = useState(true);     // Crear Elementos
    const [canDeleteElement, setCanDeleteElement] = useState(false);    // Borrar Elementos

    // Guardar Elementos Creados
    const onCommit =(element) => {
        setElements(prev => [...prev, element]);
    }

    const lineTool = useLineTool({ onCommit});      // Herramienta de Linea
    const rectTool = useRectTool({ onCommit });     // Herramienta de Rectangulo

    // Diccionario de Herramientas
    const tools = {
        line: lineTool,
        rect: rectTool,
    }

    // Referencia a Herramienta en Uso
    const currentTool = tools[activeTool]

    //* Funciones de Creación de Elementos
    const getPos = (e) => e.target.getStage().getPointerPosition();                                 // Posición del Mouse
    const handleMouseDown = (e) => { if (canCreateElement) currentTool.onMouseDown(getPos(e)); }    // Evento: Click Abajo
    const handleMouseMove = (e) => {  if (canCreateElement) currentTool.onMouseMove(getPos(e)); }   // Evento: Mover Mouse
    const handleMouseUp = (e) => { if (canCreateElement) currentTool.onMouseUp(getPos(e)); }        // Evento: Soltar Click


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

    //! Cargado Automatico de Elementos - Habilitar
    //TODO Habilitar cuando haya conexión al servidor
    /**
    useEffect(() => {
        loadElementsJSON()
    }, [])
     */

    // Borrar Elementos
    const deleteElement = (e) => {
        if (!canDeleteElement) return;

        const id = e.target.id();
        const newElements = elements.filter((element) => element.id  !== id);
        setElements(newElements);
    }

    // Mostrar Elementos
    const renderElement = (el) => {
        // Lineas
        if (el.type === 'line') return (
            <Arrow key={el.id} id={el.id} points={el.points} pointerAtBeginning={true} stroke="blue" strokeWidth={4} lineCap="round" draggable={canMoveElements} onClick={deleteElement}/>
        );

        // Rectángulos
        if (el.type === 'rect') return (
            <Rect key={el.id} id={el.id} x={el.x} y={el.y} width={el.width} height={el.height} stroke="blue" strokeWidth={3} fill="blue" opacity={0.3} draggable={canMoveElements} onClick={deleteElement}/>
        );
    };

    // Mostrar Preview de Elementos
    const renderPreview = (preview) => {
        if (!preview) return null;

        // Lineas
        if (preview.type === 'line') return (
            <Arrow points={preview.points} stroke="blue" pointerAtBeginning={true} strokeWidth={3} dash={[8, 4]} opacity={0.6} />
        );

        // Rectángulos
        if (preview.type === 'rect') return (
            <Rect x={preview.x} y={preview.y} width={preview.width} height={preview.height} stroke="blue" strokeWidth={3} dash={[8, 4]} opacity={0.6} />
        );
    };

    return (
        <div id='canvas-container'>
            {/* Menú provisional */}
            <div className='tool-menu'>
                <button onClick={() => { setActiveTool('line'); setCanCreateElement(true); setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Línea</button>
                <button onClick={() =>{ setActiveTool('rect'); setCanCreateElement(true); setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'rect' ? 'bold' : 'normal' }}>Rectángulo</button>
                <button onClick={() => { setCanCreateElement(false); setCanMoveElements(true); setCanDeleteElement(false); }}>Mover</button>
                <button onClick={() => setCanDeleteElement(true)}>Borrar</button>
                <button onClick={() => getElementsJSON()}>Guardar</button>
                <button onClick={() => loadElementsJSON()}>Cargar</button>
            </div>

            <video className="background-video" src='../public/test.mp4' autoPlay loop muted />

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
        </div>
    );
}