import { useMyProducts } from "./useMyPorducts";
import { useQuery } from "@tanstack/react-query";
import { getProductRatings } from "../../services/feedbackService";
import { useVendorOrders } from "./useVendorOrders";
import { useUser } from "../../hooks/useUser";
import MetricCard from "../../ui/MetricCard";
import Spinner from "../../components/Spinner";
import LineChartComponent from "../../components/LineChartComponent";
import BarChartComponent from "../../components/BarChartComponent";
import { useState } from "react";
import { format } from "date-fns";
import { FaBoxOpen, FaWarehouse, FaStar, FaCommentDots } from "react-icons/fa";
import ExportButton from "../../components/ExportChartButton";

export default function VendorDashboard() {
  const { user } = useUser();
  const vendorId = user?.id;
  const [filter, setFilter] = useState("30");

  const { data: products, isLoading: loadingProducts, error } = useMyProducts();

  const {
    data: ratingsMap,
    isLoading: loadingRatings,
    error: ratingsError,
  } = useQuery({
    queryKey: ["productRatings"],
    queryFn: getProductRatings,
  });

  const {
    data: orders = [],
    isLoading: loadingOrders,
    error: ordersError,
  } = useVendorOrders(vendorId);

  if (loadingProducts || loadingRatings || loadingOrders) return <Spinner />;
  if (error || ratingsError || ordersError)
    return (
      <p className="text-red-500 text-center mt-6">
        {error?.message || ratingsError?.message || ordersError?.message}
      </p>
    );

  const total = products?.length || 0;
  const totalStock = products?.reduce((sum, p) => sum + (p.stock || 0), 0);
  const vendorProductIds = products.map((p) => p.id);
  const vendorRatings = vendorProductIds
    .map((id) => ratingsMap?.[id])
    .filter(Boolean);
  const totalReviews = vendorRatings.reduce((sum, r) => sum + r.reviewCount, 0);
  const weightedSum = vendorRatings.reduce(
    (sum, r) => sum + r.averageRating * r.reviewCount,
    0
  );
  const averageRating =
    totalReviews > 0 ? (weightedSum / totalReviews).toFixed(2) : "0.0";

  const ordersByDate = orders.reduce((acc, order) => {
    const date = format(new Date(order.created_at), "yyyy-MM-dd");
    acc[date] = (acc[date] || 0) + (order.total_amount || 0);
    return acc;
  }, {});
  const fullChartData = Object.entries(ordersByDate).map(([date, total]) => ({
    date,
    total,
  }));
  const filteredChartData = fullChartData.filter((entry) => {
    const daysAgo = new Date();
    daysAgo.setDate(daysAgo.getDate() - Number(filter));
    return new Date(entry.date) >= daysAgo;
  });

  const stockBarData = products.map((product) => ({
    name: product.name,
    stock: product.stock,
  }));

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <h1 className="text-3xl font-bold text-center mb-6 text-blue-700">
        Vendor Dashboard 🚀
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Products"
          value={total}
          icon={FaBoxOpen}
          bgColor="bg-blue-100"
          iconColor="text-blue-700"
        />
        <MetricCard
          title="Total Stock"
          value={totalStock}
          icon={FaWarehouse}
          bgColor="bg-green-100"
          iconColor="text-green-700"
        />
        <MetricCard
          title="Average Rating"
          value={`${averageRating} ★`}
          icon={FaStar}
          bgColor="bg-yellow-100"
          iconColor="text-yellow-500"
        />
        <MetricCard
          title="Total Reviews"
          value={totalReviews}
          icon={FaCommentDots}
          bgColor="bg-gray-100"
          iconColor="text-gray-600"
        />
      </div>

      <div className="mt-10" id="orders-chart">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-blue-800">
            📈 Orders Over Time
          </h2>
          <div className="flex items-center gap-2">
            <select
              className="border border-gray-300 rounded px-3 py-1"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="7">Last 7 Days</option>
              <option value="30">Last 30 Days</option>
              <option value="90">Last 90 Days</option>
              <option value="365">Last 1 Year</option>
              <option value="10000">All Time</option>
            </select>
            <ExportButton elementId="orders-chart" filename="orders_chart" />
          </div>
        </div>
        <LineChartComponent
          data={filteredChartData}
          xKey="date"
          dataKey="total"
          color="#8884d8"
        />
      </div>

      <div className="mt-10" id="stock-chart">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-xl font-semibold text-green-800">
            📦 Stock per Product
          </h2>
          <ExportButton elementId="stock-chart" filename="stock_chart" />
        </div>
        <BarChartComponent
          data={stockBarData}
          xKey="name"
          dataKey="stock"
          color="#82ca9d"
        />
      </div>
    </div>
  );
}
