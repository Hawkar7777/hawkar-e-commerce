import {
  FaTachometerAlt,
  FaUsers,
  FaUserCheck,
  FaBoxOpen,
  FaShoppingCart,
  FaUserPlus,
} from "react-icons/fa";

const adminLinks = [
  { label: "Dashboard", to: "/admin/dashboard", icon: FaTachometerAlt },
  { label: "Vendors", to: "/admin/vendors", icon: FaUsers },
  { label: "Customers", to: "/admin/customers", icon: FaUserCheck },
  { label: "Products", to: "/admin/products", icon: FaBoxOpen },
  { label: "Orders", to: "/admin/orders", icon: FaShoppingCart },
  { label: "Add Admin", to: "/admin/add-admin", icon: FaUserPlus },
];

export default adminLinks;
