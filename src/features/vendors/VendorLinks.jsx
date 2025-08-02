import {
  FaTachometerAlt,
  FaBox,
  FaPlus,
  FaSeedling,
  FaShoppingCart,
} from "react-icons/fa";

const vendorLinks = [
  {
    label: "Dashboard",
    to: "/vendor/dashboard",
    icon: FaTachometerAlt,
  },
  {
    label: "My Products",
    to: "/vendor/products",
    icon: FaBox,
  },
  {
    label: "Add Product",
    to: "/vendor/add-product",
    icon: FaPlus,
  },
  {
    label: "Orders",
    to: "/vendor/orders",
    icon: FaShoppingCart,
  },
];

export default vendorLinks;
