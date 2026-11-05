import Canvas from '../components/Canvas';
import SideMenu from '../components/SideMenu';
import '../styles/LiveVideo.css';

export default function LiveVideo() {
    return (
        <div className="app-shell">
            <SideMenu />
            <main className="app-main live-main">
                <section className="live-workspace" aria-label="Vista y herramientas de cámara">
                <Canvas />
                </section>
            </main>
        </div>
    );
}