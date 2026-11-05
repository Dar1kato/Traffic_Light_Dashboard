import { useEffect, useState, useRef } from 'react';
import { Stage, Layer, Rect, Arrow, Line } from 'react-konva';
import { FiCrosshair, FiMinus, FiMove, FiPenTool, FiRotateCcw, FiSave, FiSquare, FiTrash2, FiUpload } from 'react-icons/fi';
import { 
    deleteElement,
    saveElements,
    loadElements,
    connectToBackend,
    getCollidingLineIDs

 } from '../logic/canvas';
import useLineTool from './tools/useLineTool';
import useRectTool from './tools/useRectTool';
import usePolyTool from './tools/usePolyTool';
import useCanvasElements from './tools/useCanvasElements';
import '../styles/canvas.css';

export default function Canvas() {
    const [activeTool, setActiveTool] = useState('line');               // Herramienta en uso
    const { elements, setElements, onCommit } = useCanvasElements();    // Generar Elementos
    const [boundingBoxes, setBoundingBoxes] = useState([]);             // Bounding Boxes
    const [canMoveElements, setCanMoveElements] = useState(false);      // Mover Elementos
    const [canCreateElement, setCanCreateElement] = useState(true);     // Crear Elementos
    const [canDeleteElement, setCanDeleteElement] = useState(false);    // Borrar Elementos
    const [collidingIDs, setCollidingIDs] = useState(new Set());        // Lineas en Colision
    const [counter, setCounter] = useState(0);                          // Contador de Colisiones Provisional

    // WebSocket
    const wsRef = useRef(null);
    const counterRef = useRef(0); // Ref para evitar stale closure en el contador
    const collidingIDsRef = useRef(new Set());
    const canvasMediaRef = useRef(null);
    const [stageSize, setStageSize] = useState({ width: 0, height: 0 });
    const [videoAspectRatio, setVideoAspectRatio] = useState(16 / 9);

    // Funciones de Creación de Elementos
    const getPos = (e) => e.target.getStage().getPointerPosition();                                 // Posición del Mouse
    const handleMouseDown = (e) => { if (canCreateElement) currentTool.onMouseDown(getPos(e)); }    // Evento: Click Abajo
    const handleMouseMove = (e) => {  if (canCreateElement) currentTool.onMouseMove(getPos(e)); }   // Evento: Mover Mouse
    const handleMouseUp = (e) => { if (canCreateElement) currentTool.onMouseUp(getPos(e)); }        // Evento: Soltar Click

    // Hooks de Herramientas
    const lineTool = useLineTool({ onCommit });     // Herramienta de Linea
    const rectTool = useRectTool({ onCommit });     // Herramienta de Rectangulo
    const polyTool = usePolyTool({ onCommit });     // Herramienta de Poligono

    // Diccionario de Herramientas
    const tools = {
        line: lineTool,
        rect: rectTool,
        poly: polyTool,
    }

    // Referencia a Herramienta en Uso
    const currentTool = tools[activeTool]
    const activeMode = canMoveElements ? 'move' : canDeleteElement ? 'delete' : canCreateElement ? activeTool : null;

    const activateMode = (mode) => {
        const isDrawingTool = ['line', 'rect', 'poly'].includes(mode);
        if (isDrawingTool) setActiveTool(mode);
        setCanCreateElement(isDrawingTool);
        setCanMoveElements(mode === 'move');
        setCanDeleteElement(mode === 'delete');
    };

    useEffect(() => {
        const media = canvasMediaRef.current;
        if (!media) return;

        const resizeObserver = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            const fittedWidth = Math.min(width, height * videoAspectRatio);
            const fittedHeight = fittedWidth / videoAspectRatio;
            setStageSize({
                width: Math.floor(fittedWidth),
                height: Math.floor(fittedHeight),
            });
        });

        resizeObserver.observe(media);
        return () => resizeObserver.disconnect();
    }, [videoAspectRatio]);


    // Conectar a WebSocket
    useEffect(() => {
        return connectToBackend(wsRef, setBoundingBoxes);
    }, []);

    
    // Detección de Colisiones - Simular Bounding Boxes
    useEffect(() => {
        const newCollidingIDs = getCollidingLineIDs(elements, boundingBoxes);
        const newlyCollidingCount = [...newCollidingIDs].filter(
            id => !collidingIDsRef.current.has(id)
        ).length;

        if (newlyCollidingCount > 0) {
            counterRef.current += newlyCollidingCount;
            setCounter(counterRef.current);
        }

        // Actualizar lineas en colisión
        collidingIDsRef.current = newCollidingIDs;
        setCollidingIDs(newCollidingIDs);
    }, [elements, boundingBoxes]);
    

    // Cargar JSON Desde el Server
    const handleLoadElements = async () => {
        const loadedElements = await loadElements();
        if (Array.isArray(loadedElements)) {
            setElements(loadedElements);
        }
    }

    // Guardar JSON Creado al Server
    const handleSaveElements = async () => {
        saveElements(elements)
    }

    // Borrar Elementos
    const handleDeleteElement = (item) => {
        if (!canDeleteElement) return;

        setElements(deleteElement(elements, item));
    }
 
    // Mostrar Elementos
    const renderElement = (el) => {
        const isColliding = collidingIDs.has(el.id);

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
                onClick={handleDeleteElement}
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
                onClick={handleDeleteElement} 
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
                onClick={handleDeleteElement}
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
            stroke="#9ce4cb"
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
                stroke="#f2a16f"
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
                stroke="#f2a16f"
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
        <div className="canvas-editor">
            <div className="tool-menu" role="toolbar" aria-label="Herramientas del lienzo">
                <div className="tool-segment" aria-label="Modo de edición">
                    <button className={`tool-button${activeMode === 'line' ? ' is-active' : ''}`} type="button" title="Dibujar línea" aria-label="Dibujar línea" aria-pressed={activeMode === 'line'} onClick={() => activateMode('line')}>
                        <FiMinus /><span>Línea</span>
                    </button>
                    <button className={`tool-button${activeMode === 'rect' ? ' is-active' : ''}`} type="button" title="Dibujar rectángulo" aria-label="Dibujar rectángulo" aria-pressed={activeMode === 'rect'} onClick={() => activateMode('rect')}>
                        <FiSquare /><span>Rectángulo</span>
                    </button>
                    <button className={`tool-button${activeMode === 'poly' ? ' is-active' : ''}`} type="button" title="Dibujar polígono" aria-label="Dibujar polígono" aria-pressed={activeMode === 'poly'} onClick={() => activateMode('poly')}>
                        <FiPenTool /><span>Polígono</span>
                    </button>
                    <span className="tool-separator" />
                    <button className={`tool-button${activeMode === 'move' ? ' is-active' : ''}`} type="button" title="Mover elementos" aria-label="Mover elementos" aria-pressed={activeMode === 'move'} onClick={() => activateMode('move')}>
                        <FiMove /><span>Mover</span>
                    </button>
                    <button className={`tool-button${activeMode === 'delete' ? ' is-active is-destructive' : ''}`} type="button" title="Borrar elementos" aria-label="Borrar elementos" aria-pressed={activeMode === 'delete'} onClick={() => activateMode('delete')}>
                        <FiTrash2 /><span>Borrar</span>
                    </button>
                </div>

                <div className="tool-actions" aria-label="Acciones del lienzo">
                    <button className="action-button clear-action" type="button" title="Limpiar lienzo" aria-label="Limpiar lienzo" onClick={() => setElements([])}>
                        <FiRotateCcw /><span>Limpiar</span>
                    </button>
                    <button className="action-button" type="button" title="Cargar elementos" aria-label="Cargar elementos" onClick={handleLoadElements}>
                        <FiUpload /><span>Cargar</span>
                    </button>
                    <button className="action-button save-action" type="button" title="Guardar elementos" aria-label="Guardar elementos" onClick={handleSaveElements}>
                        <FiSave /><span>Guardar</span>
                    </button>
                </div>
            </div>

            <div className="canvas-media" ref={canvasMediaRef}>
                <div id="canvas-container" style={stageSize.width ? stageSize : undefined}>
                    <video
                        className="background-video"
                        src="/test.mp4"
                        autoPlay
                        loop
                        muted
                        playsInline
                        onLoadedMetadata={(event) => {
                            const { videoWidth, videoHeight } = event.currentTarget;
                            if (videoWidth && videoHeight) setVideoAspectRatio(videoWidth / videoHeight);
                        }}
                    />

                    <div className="canvas-viewport">
                        {stageSize.width > 0 && stageSize.height > 0 && (
                            <Stage
                                width={stageSize.width}
                                height={stageSize.height}
                                onMouseDown={handleMouseDown}
                                onMouseMove={handleMouseMove}
                                onMouseUp={handleMouseUp}
                            >
                                <Layer>
                                    {boundingBoxes.map(renderBoundingBox)}
                                    {elements.map(renderElement)}
                                    {canCreateElement && renderPreview(currentTool.preview)}
                                </Layer>
                            </Stage>
                        )}
                    </div>

                    <div className="canvas-feed-label">
                        <span className="feed-live-mark" />
                        <span><strong>DEMO FEED</strong><small>Reproducción local · Cámara 01</small></span>
                    </div>

                    <div className="canvas-counter" aria-live="polite">
                        <FiCrosshair aria-hidden="true" />
                        <span>Cruces detectados</span>
                        <strong>{counter}</strong>
                    </div>
                </div>
            </div>
        </div>
    );
}