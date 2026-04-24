import { useEffect, useState } from 'react';
import { Stage, Layer, Rect, Arrow, Line } from 'react-konva';
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';
import usePolyTool from './tools/usePolyTool';
import '../styles/canvas.css';
import Konva from 'konva';

export default function Canvas() {
    const [searchParams] = useSearchParams();
    const [activeTool, setActiveTool] = useState('line');               // Herramienta en uso
    const [elements, setElements] = useState([]);                       // Elementos Guardados
    const [canMoveElements, setCanMoveElements] = useState(false);      // Mover Elementos
    const [canCreateElement, setCanCreateElement] = useState(true);     // Crear Elementos
    const [canDeleteElement, setCanDeleteElement] = useState(false);    // Borrar Elementos
    const [collidingIDs, setCollidingIDs] = useState(new Set());        // Lineas en Colision
    const [counter, setCounter] = useState(0);                          // Contador de Colisiones Provisional
    const [videoStats, setVideoStats] = useState({ width: 0, height: 0, pixels: 0 });
    const videoContainerRef = useRef(null);

    // URLs de video por ID
    const URLS = [
        "https://www.youtube.com/embed/mp3RS0y77tY?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&playsinline=1&loop=1",
        "https://www.youtube.com/embed/IcvugJWPXz8?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&playsinline=1&loop=1",
        "https://www.youtube.com/embed/6dp-bvQ7RWo?autoplay=1&mute=1&controls=0&disablekb=1&fs=0&modestbranding=1&rel=0&playsinline=1&loop=1&playlist=6dp-bvQ7RWo",
    ];

    const VIDEO_META = [
        { fps: 30 },
        { fps: 30 },
        { fps: 30 },
    ];

    // Obtener ID del query param y seleccionar URL
    const videoId = searchParams.get('id') || '0'; // Default a 0 si no hay param
    const parsedVideoId = Number.parseInt(videoId, 10);
    const safeVideoId = Number.isNaN(parsedVideoId) ? 0 : parsedVideoId;
    const currentVideoUrl = URLS[safeVideoId] || URLS[0];
    const currentVideoMeta = VIDEO_META[safeVideoId] || { fps: 'N/D' };

    useEffect(() => {
        if (!videoContainerRef.current) return;

        const updateStats = () => {
            const { clientWidth, clientHeight } = videoContainerRef.current;
            const width = Math.round(clientWidth);
            const height = Math.round(clientHeight);
            setVideoStats({
                width,
                height,
                pixels: width && height ? width * height : 0,
            });
        };

        updateStats();

        const resizeObserver = new ResizeObserver(updateStats);
        resizeObserver.observe(videoContainerRef.current);

        return () => {
            resizeObserver.disconnect();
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
        const rects = elements.filter(el => el.type === 'rect');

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
                    if (!collidingIDs.has(line.id)) setCounter(counter + 1);
                }
            });
        });

        // Actualizar lineas en colisión
        setCollidingIDs(newCollidingIDs);
    }, [elements]);

   //! Movimiento de Rectangulos - Simular Bounding Boxes
    const updateRect = (e) => {
        const { x, y } = e.target.position();
        setElements(prev => prev.map(el => 
            el.id === e.target.id() ? { ...el, x, y } : el
        ));
    }


    // Funciones de Creación de Elementos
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

    return (
        <div id='canvas-container' className='bg-gray-300'>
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

            {/* Video */}
            <div className="absolute left-64 right-4 top-4 z-0">
                <div className="grid gap-3">
                    <div
                        ref={videoContainerRef}
                        className="aspect-video overflow-hidden rounded-lg bg-black ring-1 ring-black/10 shadow-lg"
                    >
                        <iframe
                            className="h-full w-full"
                            src={currentVideoUrl}
                            title={`Video ${videoId}`}
                            allow="encrypted-media; picture-in-picture"
                            allowFullScreen={false}
                            tabIndex={-1}
                        />
                    </div>

                    <div className="rounded-lg bg-white/90 px-4 py-3 text-slate-900 shadow-lg ring-1 ring-black/5 backdrop-blur">
                        <div className="text-[11px] uppercase tracking-[0.3em] text-slate-500">
                            Video info
                        </div>
                        <div className="mt-2 grid grid-cols-2 gap-y-1 text-sm">
                            <span className="text-slate-500">Resolucion</span>
                            <span className="font-semibold">
                                {videoStats.width && videoStats.height
                                    ? `${videoStats.width} x ${videoStats.height}`
                                    : '--'}
                            </span>
                            <span className="text-slate-500">Pixeles</span>
                            <span className="font-semibold">
                                {videoStats.width && videoStats.height
                                    ? videoStats.pixels.toLocaleString()
                                    : '--'}
                            </span>
                            <span className="text-slate-500">FPS</span>
                            <span className="font-semibold">
                                {currentVideoMeta.fps ?? 'N/D'}
                            </span>
                            <span className="text-slate-500">Aspecto</span>
                            <span className="font-semibold">
                                {videoStats.width && videoStats.height
                                    ? (videoStats.width / videoStats.height).toFixed(2)
                                    : '--'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Area de Dibujo */}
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