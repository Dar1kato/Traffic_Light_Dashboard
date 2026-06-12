import { useEffect, useState } from 'react';
import { Stage, Layer, Rect, Arrow, Line } from 'react-konva';
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';
import usePolyTool from './tools/usePolyTool';
import '../styles/canvas.css';
import Konva from 'konva';
import api from '../api/api';

const WS_URL = 'ws://localhost:8000/ws/bounding_boxes';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');               // Herramienta en uso
    const [elements, setElements] = useState([]);                       // Elementos Guardados
    const [boundingBoxes, setBoundingBoxes] = useState([]);
    const [canMoveElements, setCanMoveElements] = useState(false);      // Mover Elementos
    const [canCreateElement, setCanCreateElement] = useState(true);     // Crear Elementos
    const [canDeleteElement, setCanDeleteElement] = useState(false);    // Borrar Elementos
    const [collidingIDs, setCollidingIDs] = useState(new Set());        // Lineas en Colision
    const [counter, setCounter] = useState(0);                          // Contador de Colisiones Provisional
    const [wsStatus, setWsStatus] = useState("disconnected");           // Estado del websocket

    // WebSocket
    const wsRef = useRef(null);
    const counterRef = useRef(0); // Ref para evitar stale closure en el contador

    useEffect(() => {
        function connect() {
            const ws = new WebSocket(WS_URL);
            wsRef.current = ws;
 
            ws.onopen = () => {
                setWsStatus('connected');
                console.log('[WS] Conectado al servidor de bounding boxes');
            };
 
            ws.onmessage = (event) => {
                try {
                    const data = JSON.parse(event.data);
                    if (Array.isArray(data.boxes)) {
                        setBoundingBoxes(data.boxes);
                    }
                } catch (err) {
                    console.error('[WS] Error al parsear mensaje:', err);
                }
            };
 
            ws.onerror = (err) => {
                console.error('[WS] Error:', err);
                setWsStatus('error');
            };
 
            ws.onclose = () => {
                setWsStatus('disconnected');
                console.warn('[WS] Conexión cerrada. Reintentando en 3s...');
                // Reconexión automática
                setTimeout(connect, 3000);
            };
        }
 
        connect();
 
        return () => {
            // Evitar reconexión automática al desmontar el componente
            if (wsRef.current) {
                wsRef.current.onclose = null;
                wsRef.current.close();
            }
        };
    }, []);


// Guardar Elementos Creados
    const onCommit =(element) => {
        setElements(prev => [...prev, element]);
    }

    const lineTool = useLineTool({ onCommit });     // Herramienta de Linea
    const rectTool = useRectTool({ onCommit });     // Herramienta de Rectangulo
    const polyTool = usePolyTool({ onCommit });     // Herramienta de Poligono


    // Diccionario de Herramientas
    const tools = {
        line: lineTool,
        rect: rectTool,
        poly: polyTool,
    }

    const currentTool = tools[activeTool]           // Referencia a Herramienta en Uso

    
    //! Detección de Colisiones - Simular Bounding Boxes
    useEffect(() => {
        // Lineas, Rectangulos y Poligonos
        const lines = elements.filter(el => el.type === 'line');
        const rects = boundingBoxes.filter(el => el.type === 'rect');

        const newCollidingIDs = new Set();

        // Calcular bounding box de una línea a partir de sus puntos
        const getLineBoundingBox = (line) => {
            const [x1, y1, x2, y2] = line.points;
            return {
                x: Math.min(x1, x2),
                y: Math.min(y1, y2),
                width: Math.abs(x2 - x1),
                height: Math.abs(y2 - y1),
            };
        };

        // Obtener cada linea y reactagulo
        rects.forEach(rect => {
            const rectBox = { x: rect.x, y: rect.y, width: rect.width, height: rect.height };

            lines.forEach(line => {
                const lineBox = getLineBoundingBox(line);

                //! Método de detección provisional, sugerido mejorar en el futuro
                if (Konva.Util.haveIntersection(rectBox, lineBox)) {
                    newCollidingIDs.add(line.id);
                    if (!collidingIDs.has(line.id)) {
                        counterRef.current += 1;
                        setCounter(counterRef.current);
                    }
                }
            });
        });

        // Actualizar lineas en colisión
        setCollidingIDs(newCollidingIDs);
    }, [elements, boundingBoxes]);

    const lineTool = useLineTool({ onCommit});      // Herramienta de Linea
    const rectTool = useRectTool({ onCommit });     // Herramienta de Rectangulo

    // Diccionario de Herramientas
    const tools = {
        line: lineTool,
        rect: rectTool,
    }
    const currentTool = tools[activeTool]

    // Funciones de Creación de Elementos
    const getPos = (e) => e.target.getStage().getPointerPosition();                                 // Posición del Mouse
    const handleMouseDown = (e) => { if (canCreateElement) currentTool.onMouseDown(getPos(e)); }    // Evento: Click Abajo
    const handleMouseMove = (e) => {  if (canCreateElement) currentTool.onMouseMove(getPos(e)); }   // Evento: Mover Mouse
    const handleMouseUp = (e) => { if (canCreateElement) currentTool.onMouseUp(getPos(e)); }        // Evento: Soltar Click


    // Cargar JSON Desde el Server
    const loadElementsJSON = async () => {
        try {
            const response = await api.get("/lines");
            setElements(response.data.lines);
        } catch (error) {
            console.error("Error Fetching: ", error);
        }
    }

    // Guardar JSON Creado al Server
    const saveElementsJSON = async () => {
        try {
            await api.delete("/lines");
            for (const element of elements) {
                await api.post('/lines', element);
            }
            console.log("Guardado exitoso");
        } catch (error) {
            console.error("Error Posting: ", error);
        }
    }

    // Borrar Elementos
    const deleteElement = (e) => {
        if (!canDeleteElement) return;

        const id = e.target.id();
        const newElements = elements.filter((element) => element.id  !== id);
        setElements(newElements);
    }
 
    // Mostrar Elementos
    const renderElement = (el) => {
        // TODO: Mejorar las condiciones de coloreado para elementos a borrar
        const isColliding = collidingIDs.has(el.id);

        // Lineas
        if (el.type === 'line') return (
            <Arrow 
                key={el.id} 
                id={el.id} 
                points={el.points} 
                pointerAtBeginning={true} 
                stroke="blue" 
                strokeWidth={4} lineCap="round" 
                draggable={canMoveElements} 
                onClick={deleteElement}
            />
        );

        // Rectángulos
        if (el.type === 'rect') return (
            <Rect 
                key={el.id} 
                id={el.id} 
                x={el.x} 
                y={el.y} 
                width={el.width} 
                height={el.height} 
                stroke="green"
                strokeWidth={3} 
                fill="green"
                opacity={0.3} 
                draggable={canMoveElements} 
                onClick={deleteElement} 
                onDragEnd={updateRect}
                onMouseEnter={() => setHoveredID(el.id)}
                onMouseLeave={() => setHoveredID(null)}
            />
        );

        if (el.type === 'poly') return (
            <Line 
                key={el.id}
                id={el.id}
                points={el.points}
                fill="dark-grey"
                stroke="dark-grey"
                opacity={0.6}
                draggable={canMoveElements}
                onClick={deleteElement}
                closed
            />
        )
    };

    //TODO: Ajustar el diseño de la bounding box
    const renderBoundingBox = (box) => (
        <Rect
            key={box.id}
            id={box.id}
            x={box.x}
            y={box.y}
            width={box.width}
            height={box.height}
            stroke="blue"
            strokeWidth={4}
            fill="transparent"
            listening={false} // No interactivas: no bloquean eventos del canvas
        />
    );

    // Mostrar Preview de Elementos
    const renderPreview = (preview) => {
        if (!preview) return null;

        // Lineas
        if (preview.type === 'line') return (
            <Arrow 
                points={preview.points} 
                stroke="blue" 
                pointerAtBeginning={true} 
                strokeWidth={3} 
                dash={[8, 4]} 
                opacity={0.6} 
            />
        );

        // Rectángulos
        if (preview.type === 'rect') return (
            <Rect 
                x={preview.x} 
                y={preview.y} 
                width={preview.width} 
                height={preview.height} 
                stroke="blue" 
                strokeWidth={3} 
                dash={[8, 4]} 
                opacity={0.6}
            />
        );

        // Poligonos
        if (preview.type === 'poly-preview') return (
            <Line 
                points={preview.points}
                stroke="black"
                dash={[8, 4]}
                strokeWidth={5}
            />
        )
    };

    const wsStatusColor = {
        connected:    '#4ade80',
        disconnected: '#f87171',
        error:        '#fb923c',
    }[wsStatus] ?? '#94a3b8';

    return (
        <div id='canvas-container'>
            {/* Menú provisional */}
            <div className='tool-menu'>
                <button onClick={() => { setActiveTool('line'); setCanCreateElement(true); setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Línea</button>
                <button onClick={() => { setActiveTool('rect'); setCanCreateElement(true); setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'rect' ? 'bold' : 'normal' }}>Rectángulo</button>
                <button onClick={() => { setActiveTool('poly'); setCanCreateElement(true); setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'poly' ? 'bold' : 'normal' }}>Poligono</button>
                <button onClick={() => { setCanCreateElement(false); setCanMoveElements(true); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Mover</button>
                <button onClick={() => { setCanDeleteElement(true); setCanCreateElement(false); setCanMoveElements(false); }} style={{ fontWeight: activeTool === 'move' ? 'bold' : 'normal' }}>Borrar</button>
                <button onClick={() => { setElements([])}} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Limpiar</button>
                <button onClick={() => getElementsJSON()} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Guardar</button>
                <button onClick={() => loadElementsJSON()} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Cargar</button>
                <br></br>
                <p>Counter: {counter}</p>
            </div>
 
            {/* Video de fondo */}
            <video className="background-video" src='../public/test.mp4' autoPlay loop muted />
 
            {/* Área de Dibujo */}
            <Stage
                width={window.innerWidth}
                height={window.innerHeight}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
            >
                <Layer>
                    {/* Bounding boxes en vivo (capa inferior, no interactivas) */}
                    {boundingBoxes.map(renderBoundingBox)}
 
                    {/* Elementos dibujados por el usuario */}
                    {elements.map(renderElement)}
 
                    {/* Preview del elemento en construcción */}
                    {renderPreview(currentTool.preview)}
                </Layer>
            </Stage>
        </div>
    );
}