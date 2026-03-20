import MapBox from './components/mapBox'
import SideMenu from "./components/sideMenu";
import '../src/styles/App.css'

export default function App() {
  return (
    <>
      <div className="app-container">
        <MapBox />
        <div className="side-menu-overlay">
          <SideMenu />
        </div>
      </div>
    </>
  )
}