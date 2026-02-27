import { ThemeProvider } from "flowbite-react";
import MapBox from './components/mapBox'
import SideMenu from "./components/sideMenu";
import '../src/App.css'

export default function App() {
  return (
    <ThemeProvider>
      <div className="app-container">
        <MapBox />
        <div className="side-menu-overlay">
          <SideMenu />
        </div>
      </div>
    </ThemeProvider>
  )
}