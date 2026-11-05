import MapBox from '../components/MapBox';
import SideMenu from '../components/SideMenu';
import '../styles/App.css'

export default function App() {
  return (
      <div className="app-shell">
        <SideMenu />
        <main className="app-main map-page">
          <header className="page-header">
            <div className="page-heading-copy">
              <p className="page-eyebrow">Operaciones / Resumen</p>
              <h1>Mapa operativo</h1>
              <p className="page-subtitle">Ubicaciones y actividad de la flota</p>
            </div>
            <div className="header-status">
              <span className="status-dot" />
              Centro Puebla activo
            </div>
          </header>
          <section className="map-workspace" aria-label="Mapa operativo de Puebla">
            <div className="map-context">
              <div className="map-context-marker">P</div>
              <div>
                <strong>Centro Puebla</strong>
                <span>19.0300° N, 98.2420° W</span>
              </div>
            </div>
            <MapBox />
          </section>
        </main>
      </div>
  )
}