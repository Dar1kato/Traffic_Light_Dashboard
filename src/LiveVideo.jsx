import Canvas from "./components/canvas";
import SideMenu from "./components/sideMenu";

export default function LiveVideo() {
  return (
    <div className="w-dvw h-dvh relative">
      <SideMenu />
      
      <Canvas />
    </div>
  )
}