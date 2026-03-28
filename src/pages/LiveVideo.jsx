import Canvas from "../components/canvas";
import SideMenu from "../components/sideMenu";
import '../styles/LiveVideo.css'

export default function LiveVideo() {
    return (
        <div className="app-container">
            <div className="side-menu-overlay">
                <SideMenu />
            </div>
            <div className="canvas-section">
                <Canvas />
            </div>
        </div>
    )
}