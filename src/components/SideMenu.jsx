import { NavLink, Link } from 'react-router-dom';
import { FaChevronDown, FaMap, FaVideo } from 'react-icons/fa6';
import '../styles/SideMenu.css';

export default function SideMenu() {
  return (
    <aside className="side-nav">
      <div className="workspace-picker">
        <span className="workspace-avatar">IDIT</span>
        <span className="workspace-copy">
          <strong>Ibero Puebla IDIT</strong>
          <small>Centro de operaciones</small>
        </span>
        <FaChevronDown className="workspace-chevron" aria-hidden="true" />
      </div>

      <nav className="side-nav-links" aria-label="Navegación principal">
        <span className="nav-section-label">MONITOREO</span>
        <NavLink to="/" end className={({ isActive }) => `side-nav-link${isActive ? ' is-active' : ''}`}>
          <FaMap aria-hidden="true" />
          <span>Mapa operativo</span>
        </NavLink>
        <NavLink to="/live" className={({ isActive }) => `side-nav-link${isActive ? ' is-active' : ''}`}>
          <FaVideo aria-hidden="true" />
          <span>Video en vivo</span>
        </NavLink>
      </nav>

      <div className="side-nav-footer">
        <span className="footer-status-mark" />
        <span>
          <strong>Centro Puebla</strong>
          <small>Zona horaria UTC-6</small>
        </span>
      </div>
    </aside>
  );
}