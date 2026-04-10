import { useRef, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import Marker from './marker';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../styles/map.css';

export default function MapBox() {
  const mapRef = useRef();
  const mapContainerRef = useRef();
  const [mapInstance, setMapInstance] = useState(null);
  
  const MARKERS = [
    { id: 0, coordinates: [-98.2420, 19.02999], city: 'Puebla' },
    { id: 1, coordinates: [-98.2500, 19.03000], city: 'Chihuahua' },
    { id: 2, coordinates: [-98.2450, 19.02800], city: 'Tokyo' },
  ]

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

  return (
    <div 
      className='w-dvw h-dvh '
      ref={mapContainerRef}
    >
      {mapInstance &&
        MARKERS.map((marker, index) => (
          <Marker
            key={`${marker.city}-${index}`}
            map={mapInstance}
            data={marker}
          />
        ))}
    </div>
  )
}