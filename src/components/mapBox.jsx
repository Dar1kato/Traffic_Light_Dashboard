import { useRef, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import Marker from './marker';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../styles/map.css';

export default function MapBox() {
  const mapRef = useRef();
  const mapContainerRef = useRef();
  const [mapInstance, setMapInstance] = useState(null);
  const [isAddingMarker, setIsAddingMarker] = useState(false);

  const [markers, setMarkers] = useState([
    { id: 0, coordinates: [-98.2420, 19.02999], city: 'Puebla' },
    { id: 1, coordinates: [-98.2500, 19.03000], city: 'Chihuahua' },
    { id: 2, coordinates: [-98.2450, 19.02800], city: 'Tokyo' },
  ]);
  const nextMarkerIdRef = useRef(3);

  useEffect(() => {
    mapboxgl.accessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN;
    mapRef.current = new mapboxgl.Map({
      container: mapContainerRef.current,
      style: "mapbox://styles/mapbox/streets-v11",
      center: [-98.2420, 19.02999],
      zoom: 15.05
    });

    mapRef.current.on('load', () => {
      setMapInstance(mapRef.current);
    });

    return () => {
      mapRef.current.remove();
    }
  }, [])

  useEffect(() => {
    if (!mapInstance) return;

    const handleMapClick = (event) => {
      if (!isAddingMarker) return;

      const id = nextMarkerIdRef.current++;
      const defaultName = `Marker ${id}`;
      const inputName = window.prompt('Nombre del marker', defaultName);
      const nextName = inputName && inputName.trim() ? inputName.trim() : defaultName;

      setMarkers((prev) => [
        ...prev,
        {
          id,
          coordinates: [event.lngLat.lng, event.lngLat.lat],
          city: nextName,
        },
      ]);

      setIsAddingMarker(false);
    };

    mapInstance.on('click', handleMapClick);

    return () => {
      mapInstance.off('click', handleMapClick);
    };
  }, [mapInstance, isAddingMarker]);

  const handleAddMarker = () => {
    if (!mapInstance) return;
    setIsAddingMarker((prev) => !prev);
  };

  const handleRenameMarker = (id, nextName) => {
    setMarkers((prev) =>
      prev.map((marker) =>
        marker.id === id
          ? { ...marker, city: nextName }
          : marker
      )
    );
  };

  return (
    <div className='relative w-dvw h-dvh'>
      <div
        className={
          isAddingMarker
            ? 'w-full h-full cursor-crosshair'
            : 'w-full h-full'
        }
        ref={mapContainerRef}
      />

      {mapInstance &&
        markers.map((marker) => (
          <Marker
            key={`marker-${marker.id}`}
            map={mapInstance}
            data={marker}
            onRename={handleRenameMarker}
          />
        ))}

      <button
        type='button'
        onClick={handleAddMarker}
        disabled={!mapInstance}
        aria-label='Agregar marker'
        className={
          isAddingMarker
            ? 'absolute bottom-4 right-4 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-900 text-white shadow-md ring-1 ring-slate-900 hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60'
            : 'absolute bottom-4 right-4 z-10 inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-slate-900 shadow-md ring-1 ring-slate-200 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60'
        }
      >
        <svg
          xmlns='http://www.w3.org/2000/svg'
          viewBox='0 0 24 24'
          fill='none'
          stroke='currentColor'
          strokeWidth='4'
          strokeLinecap='round'
          strokeLinejoin='round'
          className='h-10'
          aria-hidden='true'
        >
          <path d='M12 5v14' />
          <path d='M5 12h14' />
        </svg>
      </button>
    </div>
  )
}