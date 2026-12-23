
import { useState } from "react";
import { Outlet } from "react-router-dom";

import Header from "../Components/Header";
import SideBar from "../Components/SideBar";

const DashBoardLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(
    () => window.innerWidth >= 1024
  );

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <SideBar
        sidebarOpen={sidebarOpen}
        setSidebarOpen={setSidebarOpen}
      />

      {/* Right Section */}
      <div className="flex flex-1 flex-col min-w-0">
        <Header
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
        />

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 bg-[var(--color-background)] text-[var(--color-primary-text)] transition-colors duration-200">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default DashBoardLayout;
