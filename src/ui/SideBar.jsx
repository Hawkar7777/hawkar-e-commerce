import { NavLink } from "react-router-dom";

export default function SideBar({ links }) {
  const navClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-2 rounded-md font-medium transition-all ${
      isActive
        ? "bg-blue-800 text-white"
        : "text-gray-100 hover:bg-blue-800 hover:text-white"
    }`;

  return (
    <nav className="space-y-2">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to} className={navClass} end>
          {/* Render the icon if available */}
          {link.icon && (
            <span className="text-lg">
              <link.icon />
            </span>
          )}
          <span>{link.label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
