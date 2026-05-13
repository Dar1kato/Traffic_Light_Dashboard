import { useEffect, useState, useRef } from 'react';
import { Stage, Layer, Rect, Arrow } from 'react-konva';
import useLineTool from '../hooks/useLineTool';
import useRectTool from '../hooks/useRectTool';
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

    // Detección de Colisiones
    useEffect(() => {
        // Lineas y Rectangulos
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

    //* Funciones de Creación de Elementos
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

    // Mover Posicion de Rectangulo
    const updateRect = (e) => {
        const { x, y } = e.target.position();
        setElements(prev => prev.map(el => 
            el.id === e.target.id() ? { ...el, x, y } : el
        ));
    }

    // Mostrar Elementos
    const renderElement = (el) => {
        const isColliding = collidingIDs.has(el.id)

        // Lineas
        if (el.type === 'line') return (
            <Arrow 
                key={el.id} 
                id={el.id} 
                points={el.points} 
                pointerAtBeginning={true} 
                stroke={isColliding ? 'yellow' : 'blue'} 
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
            />
        );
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
            stroke="red"
            strokeWidth={2}
            fill="red"
            opacity={0.3}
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
                <button onClick={() => { setActiveTool('line');  setCanCreateElement(true);  setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'line' ? 'bold' : 'normal' }}>Línea</button>
                <button onClick={() => { setActiveTool('rect');  setCanCreateElement(true);  setCanMoveElements(false); setCanDeleteElement(false); }} style={{ fontWeight: activeTool === 'rect' ? 'bold' : 'normal' }}>Rectángulo</button>
                <button onClick={() => { setCanCreateElement(false); setCanMoveElements(true);  setCanDeleteElement(false); }}>Mover</button>
                <button onClick={() => { setCanDeleteElement(true); }}>Borrar</button>
                <button onClick={() => setElements([])}>Limpiar</button>
                <button onClick={saveElementsJSON}>Guardar</button>
                <button onClick={loadElementsJSON}>Cargar</button>
                <br />
                <p>Colisiones: {counter}</p>
                
                {/* Indicador de estado WebSocket */}
                <p style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: wsStatusColor, display: 'inline-block' }} />
                    WS: {wsStatus}
                </p>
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