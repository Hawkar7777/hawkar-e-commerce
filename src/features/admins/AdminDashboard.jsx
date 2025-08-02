import React from "react";
import { useQuery } from "@tanstack/react-query";
import {
  getVendors,
  getCustomers,
  getAllProductsWithVendor,
  getAllOrdersWithDetails,
} from "../../services/adminService";
// React Icons
import {
  AiOutlineUser,
  AiOutlineShop,
  AiOutlineStar,
  AiOutlineAppstore,
  AiOutlineShoppingCart,
  AiOutlineDollarCircle,
} from "react-icons/ai";
import Spinner from "../../components/Spinner";

const statsConfig = [
  {
    label: "Total Customers",
    valueKey: "totalCustomers",
    icon: <AiOutlineUser size={28} className="text-indigo-500" />,
    prefix: "",
  },
  {
    label: "Total Vendors",
    valueKey: "totalVendors",
    icon: <AiOutlineShop size={28} className="text-green-500" />,
    prefix: "",
  },
  {
    label: "Avg. Vendor Rating",
    valueKey: "avgVendorRating",
    icon: <AiOutlineStar size={28} className="text-yellow-400" />,
    prefix: "",
  },
  {
    label: "Total Products",
    valueKey: "totalProducts",
    icon: <AiOutlineAppstore size={28} className="text-blue-500" />,
    prefix: "",
  },
  {
    label: "Total Orders",
    valueKey: "totalOrders",
    icon: <AiOutlineShoppingCart size={28} className="text-pink-500" />,
    prefix: "",
  },
  {
    label: "Total Revenue",
    valueKey: "totalRevenue",
    icon: <AiOutlineDollarCircle size={28} className="text-teal-500" />,
    prefix: "$",
  },
];

export default function Dashboard() {
  // Fetch data
  const { data: vendors = [], isLoading: loadingVendors } = useQuery({
    queryKey: ["vendors"],
    queryFn: getVendors,
  });
  const { data: customers = [], isLoading: loadingCustomers } = useQuery({
    queryKey: ["customers"],
    queryFn: getCustomers,
  });
  const { data: products = [], isLoading: loadingProducts } = useQuery({
    queryKey: ["products"],
    queryFn: getAllProductsWithVendor,
  });
  const { data: orders = [], isLoading: loadingOrders } = useQuery({
    queryKey: ["orders"],
    queryFn: getAllOrdersWithDetails,
  });

  const isLoading =
    loadingVendors || loadingCustomers || loadingProducts || loadingOrders;

  // Compute metrics
  const totalVendors = vendors.length;
  const avgVendorRating =
    vendors.length > 0
      ? (
          vendors
            .map((v) => parseFloat(v.averageRating))
            .reduce((sum, r) => sum + r, 0) / vendors.length
        ).toFixed(2)
      : "0.00";

  const totalCustomers = customers.length;
  const totalProducts = products.length;

  // Filter out cancelled orders before calculations
  const validOrders = orders.filter((order) => order.status !== "cancelled");

  const totalOrders = validOrders.length;
  const totalRevenue =
    validOrders.length > 0
      ? validOrders
          .map((o) => parseFloat(o.total_amount))
          .reduce((sum, a) => sum + a, 0)
          .toFixed(2)
      : "0.00";

  if (isLoading) {
    return <Spinner />;
  }

  // Merge computed stats
  const stats = {
    totalCustomers,
    totalVendors,
    avgVendorRating,
    totalProducts,
    totalOrders,
    totalRevenue,
  };

  return (
    <div className="p-6 space-y-6">
      <h1 className="text-3xl font-extrabold text-gray-800">Admin Dashboard</h1>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {statsConfig.map(({ label, valueKey, icon, prefix }) => (
          <div
            key={valueKey}
            className="flex items-center space-x-4 bg-white rounded-2xl shadow-lg p-5 hover:shadow-2xl transition-shadow duration-300"
          >
            <div className="p-3 bg-gray-100 rounded-full">{icon}</div>
            <div>
              <p className="text-sm font-medium text-gray-500">{label}</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">
                {prefix}
                {stats[valueKey]}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
