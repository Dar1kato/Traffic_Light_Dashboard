import { useCallback, useState } from 'react';

export default function useCanvasElements() {
    const [elements, setElements] = useState([]);

    const onCommit = useCallback((element) => {
        setElements(currentElements => [...currentElements, element]);
    }, []);

    return { elements, setElements, onCommit };
}