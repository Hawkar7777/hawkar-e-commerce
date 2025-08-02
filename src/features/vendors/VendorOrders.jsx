import { useVendorOrders } from "./useVendorOrders";
import { useUpdateOrderStatus } from "./useUpdateOrderStatus";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { useState } from "react";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import CancelOrderForm from "./CancelOrderForm";
import Spinner from "../../components/Spinner";

export default function VendorOrders() {
  const vendorId = useSelector((state) => state.auth.user?.id);
  const { data: orders, isPending, error } = useVendorOrders(vendorId);
  const { updateStatus, isPending: isUpdating } = useUpdateOrderStatus();

  const [filter, setFilter] = useState("all");

  // Cancel modal state
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const openCancelModal = (order) => {
    setSelectedOrder(order);
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setSelectedOrder(null);
  };

  const handleCancelSubmit = (reason) => {
    updateStatus({
      orderId: selectedOrder.id,
      newStatus: "cancelled",
      reason,
    });
    closeCancelModal();
  };

  const handleAcceptAndShip = (orderId) => {
    updateStatus({
      orderId,
      newStatus: "shipped",
    });
  };

  if (isPending) return <Spinner />;

  if (error)
    return (
      <p className="p-6 text-red-500 text-center text-xl font-semibold">
        ❌ {error.message}
      </p>
    );

  const filteredOrders =
    filter === "all"
      ? orders
      : orders.filter((order) => order.status === filter);

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-5xl mx-auto bg-blue-600 rounded-3xl shadow-lg p-8 text-yellow-300">
        <h1 className="text-4xl font-extrabold mb-8 text-yellow-300 flex items-center gap-3">
          📦 Your Orders
        </h1>

        {/* Filter */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center gap-4">
          <label
            htmlFor="filter"
            className="font-semibold text-2xl text-yellow-300 min-w-[140px]"
          >
            Filter by Status:
          </label>
          <select
            id="filter"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="border border-gray-300 rounded-md px-4 py-3 text-2xl text-blue-700 focus:outline-none focus:ring-2 focus:ring-yellow-400"
          >
            <option value="all">All</option>
            <option value="pending">Pending</option>
            <option value="shipped">Shipped</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {/* Orders List */}
        {filteredOrders.length === 0 ? (
          <p className="text-2xl text-yellow-300 text-center py-16">
            No orders found for selected filter.
          </p>
        ) : (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-blue-800 rounded-xl shadow-md p-6 mb-8"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4">
                <p className="text-2xl font-semibold tracking-wide">
                  Order #{order.id.slice(0, 6).toUpperCase()} •{" "}
                  {new Date(order.created_at).toLocaleDateString()}
                </p>
                <span
                  className={`capitalize font-bold text-lg px-4 py-1 rounded-full
                    ${
                      order.status === "pending"
                        ? "bg-yellow-400 text-blue-900"
                        : order.status === "shipped"
                        ? "bg-green-500 text-white"
                        : order.status === "cancelled"
                        ? "bg-red-600 text-white"
                        : "bg-gray-400 text-black"
                    }
                  `}
                >
                  {order.status}
                </span>
              </div>

              {order.cancel_reason && (
                <p className="italic mb-4 text-yellow-200 bg-yellow-900 rounded-md p-3 max-w-md">
                  ❗ Cancel reason: {order.cancel_reason}
                </p>
              )}

              {/* Items */}
              <div className="divide-y divide-yellow-400">
                {order.order_items.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-6 py-4 last:pb-0"
                  >
                    <img
                      src={item.product.image_url}
                      alt={item.product.name}
                      className="w-20 h-20 rounded-lg object-cover flex-shrink-0"
                    />
                    <div className="flex-1">
                      <p className="text-xl font-semibold">
                        {item.product.name}
                      </p>
                      <p className="text-yellow-300">
                        Quantity: {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-xl min-w-[80px] text-right">
                      ${item.price * item.quantity}
                    </p>
                  </div>
                ))}
              </div>

              {/* Actions and Total */}
              <div className="mt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <p className="text-2xl font-bold">
                  Total: ${order.total_amount.toFixed(2)}
                </p>

                <div className="flex flex-wrap gap-4 sm:gap-2 justify-center sm:justify-end w-full sm:w-auto">
                  {/* View Details */}
                  <Link
                    to={`/vendor/orders/${order.id}`}
                    className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-semibold px-5 py-3 rounded-md transition"
                  >
                    View Details
                  </Link>

                  {/* Accept & Cancel */}
                  {order.status === "pending" && (
                    <>
                      <Button
                        onClick={() => handleAcceptAndShip(order.id)}
                        disabled={isUpdating}
                        className="bg-yellow-400 hover:bg-yellow-500 text-blue-900 px-5 py-3 rounded-md font-semibold"
                      >
                        {isUpdating ? "Updating..." : "Accept & Ship"}
                      </Button>

                      <Button
                        onClick={() => openCancelModal(order)}
                        disabled={isUpdating}
                        className="bg-red-600 hover:bg-red-700 text-yellow-300 px-5 py-3 rounded-md font-semibold"
                      >
                        Cancel Order
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ))
        )}

        {/* Cancel Modal */}
        <Modal
          isOpen={showCancelModal}
          title="Cancel Order"
          onClose={closeCancelModal}
        >
          <CancelOrderForm
            onCancel={closeCancelModal}
            onSubmit={handleCancelSubmit}
          />
        </Modal>
      </div>
    </div>
  );
}
