import { FaShoppingBag, FaShoppingCart, FaClipboardList } from "react-icons/fa";

const customerLinks = [
  {
    to: "/shop",
    label: "Browse Products",
    icon: FaShoppingBag,
  },
  {
    to: "/shop/cart",
    label: "My Cart",
    icon: FaShoppingCart,
  },
  {
    to: "/shop/orders",
    label: "My Orders",
    icon: FaClipboardList,
  },
];

export default customerLinks;
