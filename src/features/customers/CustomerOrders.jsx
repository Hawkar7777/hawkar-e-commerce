import { useState } from "react";
import { Link } from "react-router-dom";
import Spinner from "../../components/Spinner";
import { useUser } from "../../hooks/useUser";
import { useCustomerOrders, useCancelOrder } from "./useCustomerOrders";

export default function CustomerOrders() {
  const { user, isLoading: userLoading } = useUser();
  const [statusFilter, setStatusFilter] = useState("all");

  const {
    data: orders = [],
    isLoading: ordersLoading,
    error,
  } = useCustomerOrders(user, statusFilter);

  const cancelMutation = useCancelOrder(user?.id, statusFilter);

  if (userLoading || ordersLoading) return <Spinner />;

  if (error)
    return (
      <p className="p-6 text-red-600 text-lg">
        ❌ Failed to load orders: {error.message}
      </p>
    );

  return (
    <div className="max-w-6xl mx-auto p-8 bg-gray-50 rounded-xl shadow-lg">
      <h1 className="text-5xl font-extrabold mb-8 text-blue-500">
        🧾 My Orders
      </h1>

      {/* Filter dropdown */}
      <div className="mb-8 flex items-center space-x-6">
        <label className="font-semibold text-blue-600 text-lg">
          Filter by status:
        </label>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-yellow-300 bg-blue-600 text-yellow-300 px-4 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-yellow-300 text-lg"
        >
          <option value="all">All</option>
          <option value="pending">Pending</option>
          <option value="shipped">Shipped</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      {orders.length === 0 ? (
        <p className="text-gray-500 text-xl">
          You haven't placed any orders yet.
        </p>
      ) : (
        <ul className="space-y-8">
          {orders.map((order) => (
            <li
              key={order.id}
              className="bg-blue-600 text-yellow-300 border border-blue-800 rounded-2xl shadow-md p-8 hover:shadow-xl transition"
            >
              {/* Order header */}
              <div className="mb-6">
                <p className="text-base text-yellow-200">
                  Date: {new Date(order.created_at).toLocaleDateString()}
                </p>
                <p className="text-2xl font-semibold">
                  Order ID:{" "}
                  <span className="text-yellow-300">
                    #{order.id.slice(0, 6).toUpperCase()}
                  </span>
                </p>
                <p className="mt-2 text-lg">
                  Status:{" "}
                  <span className="inline-block px-4 py-2 text-sm rounded-full bg-yellow-300 text-blue-700 font-medium">
                    {order.status}
                  </span>
                </p>
              </div>

              {/* Ordered items */}
              <div className="mt-6 border-t border-blue-800 pt-6 space-y-6">
                {order.order_items?.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center border-b border-blue-800 last:border-none pb-6"
                  >
                    <div className="w-20 h-20 bg-white rounded-lg flex-shrink-0 overflow-hidden mr-6">
                      <img
                        src={item.product.image_url}
                        alt={item.product.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-xl">
                        {item.product.name}
                      </p>
                      <p className="text-xl text-yellow-300">
                        Qty: {item.quantity} × ${item.price}
                      </p>
                    </div>
                    <p className="text-xl font-bold text-yellow-300">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Total + Action Buttons */}
              <div className="mt-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                {/* Total */}
                <div className="text-2xl font-bold">
                  Total:{" "}
                  <span className="text-yellow-300">
                    ${order.total_amount.toFixed(2)}
                  </span>
                </div>

                {/* Buttons */}
                <div className="flex flex-wrap gap-4">
                  {order.status === "pending" && (
                    <button
                      onClick={() => {
                        const confirmed = window.confirm(
                          "Are you sure you want to cancel this order?"
                        );
                        if (confirmed) {
                          cancelMutation.mutate(order.id);
                        }
                      }}
                      className="bg-red-500 hover:bg-red-600 text-white px-5 py-2 rounded-lg shadow font-semibold transition"
                    >
                      {cancelMutation.isLoading
                        ? "Cancelling..."
                        : "Cancel Order"}
                    </button>
                  )}

                  <Link
                    to={`/shop/orders/${order.id}`}
                    className="bg-yellow-300 text-blue-600 px-6 py-3 rounded-xl shadow hover:bg-yellow-400 font-semibold text-lg transition"
                  >
                    View Details →
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
