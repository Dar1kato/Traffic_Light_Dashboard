import React, { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import mapboxgl from 'mapbox-gl';

const Marker = ({ map, coordinates, data }) => {
  const markerRef = useRef();
  const markerElementRef = useRef(null);

  if (!markerElementRef.current) {
    markerElementRef.current = document.createElement('div');
  }

  useEffect(() => {
    if (!map) return;
    
    markerRef.current = new mapboxgl.Marker({
      element: markerElementRef.current
    })
      .setLngLat(coordinates)
      .addTo(map);

    return () => {
      if (markerRef.current) {
        markerRef.current.remove();
      }
    };
  }, [map]);

  return createPortal(
    <div className="custom-marker">
      <span style={{ background: 'red', padding: '4px', color: 'white' }}>
        {data.city}
      </span>
    </div>,
    markerElementRef.current
  );
};

export default Marker;