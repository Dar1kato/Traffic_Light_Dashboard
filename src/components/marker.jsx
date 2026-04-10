import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import mapboxgl from 'mapbox-gl';
import {useNavigate} from 'react-router-dom';

const Marker = ({ map, data, onRename }) => {
  const navigate = useNavigate();
  const markerRef = useRef();
  const markerElementRef = useRef(null);

  // Crea un si no existe
  if (!markerElementRef.current) {
    markerElementRef.current = document.createElement('div');
  }

  // Genera el marcador
  useEffect(() => {
    if (!map) return;

    const addMarker = () => {
      markerRef.current = new mapboxgl.Marker({
        element: markerElementRef.current
      })
      .setLngLat(data.coordinates)
      .addTo(map);
    };

    if (map.isStyleLoaded()) {
      addMarker();
    } else {
      map.once('styledata', addMarker);
    }

    return () => {
      if (markerRef.current) {
        markerRef.current.remove();
      }
    };
  }, [map]);

  return createPortal(
      <div
        className='cursor-pointer'
        onClick={(e) => {
          e.stopPropagation();
          if (e.shiftKey) {
            const inputName = window.prompt('Nuevo nombre', data.city);
            const nextName = inputName && inputName.trim() ? inputName.trim() : null;

            if (nextName && onRename) {
              onRename(data.id, nextName);
            }

            return;
          }

          navigate(`/live?id=${data.id}`);
        }}
      >
        <span className='bg-red-700 rounded-sm p-1 text-white'>
          {data.city}
        </span>
      </div>,
      markerElementRef.current
    );
};

export default Marker;