import { useState } from "react";
import { Outlet } from "react-router-dom";
import SideBar from "./SideBar";
import Header from "./Header";
import { FaBars, FaTimes } from "react-icons/fa";

export default function AppLayout({ sidebarLinks }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="h-screen grid grid-cols-1 md:grid-cols-5 relative">
      {/* Mobile Sidebar Drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 bg-black bg-opacity-40 md:hidden"
          onClick={() => setIsOpen(false)}
        >
          <aside
            className="w-80 h-full bg-blue-700 text-white p-4 absolute left-0 top-0 z-50"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="text-white text-2xl mb-4"
              onClick={() => setIsOpen(false)}
            >
              <FaTimes />
            </button>
            <SideBar links={sidebarLinks} />
          </aside>
        </div>
      )}

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col h-screen bg-blue-700 text-white p-4 md:col-span-1">
        <SideBar links={sidebarLinks} />
      </aside>

      {/* Main Content */}
      <main className="flex flex-col md:col-span-4 bg-gray-50 overflow-x-hidden min-h-0">
        {/* Header */}
        <div className="sticky top-0 z-30 bg-white shadow-sm px-4 md:px-0">
          <div className="flex items-center p-4 md:hidden">
            <button
              className="text-2xl text-blue-700"
              onClick={() => setIsOpen(true)}
              aria-label="Open menu"
            >
              <FaBars />
            </button>
          </div>
          <Header />
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 min-h-0">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
