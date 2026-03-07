import { useRef, useEffect, useState } from 'react'
import mapboxgl from 'mapbox-gl'
import Marker from './marker';
import 'mapbox-gl/dist/mapbox-gl.css';
import '../styles/map.css';

export default function MapBox() {
  const mapRef = useRef();
  const mapContainerRef = useRef();
  const [mapInstance, setMapInstance] = useState(null);
  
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
    <div id="map-container" ref={mapContainerRef}>
      {mapInstance && (
        <Marker
          map={mapInstance}
          coordinates={[-98.2420, 19.02999]}
          data={{ city: 'Puebla' }}
        />
      )}
    </div>
  )
}