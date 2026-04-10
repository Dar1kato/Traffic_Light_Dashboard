"use client";

import { Sidebar, SidebarItem, SidebarItemGroup, SidebarItems } from "flowbite-react";
import { FaMap, FaVideo, FaChartPie, FaGear} from "react-icons/fa6";
import { Link } from 'react-router-dom';

export default function SideMenu() {
  return (
    <div className="absolute top-0 left-0 z-10 h-dvh">
      <Sidebar aria-label="Default sidebar example">
        <SidebarItems>
          <SidebarItemGroup>
            <SidebarItem as={Link} to="/" icon={FaMap}>
              Dashboard
            </SidebarItem>
            <SidebarItem as={Link} to="/live" icon={FaVideo}>
              Video En Vivo
            </SidebarItem>
            <SidebarItem as={Link} to="/inbox" icon={FaChartPie}>
              Estadísticas
            </SidebarItem>
            <SidebarItem as={Link} to="/users" icon={FaGear}>
              Users
            </SidebarItem>
          </SidebarItemGroup>
        </SidebarItems>
      </Sidebar>
    </div>
  );
}