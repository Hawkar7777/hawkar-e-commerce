import { useNavigate, useParams } from "react-router-dom";
import { useOrderDetails } from "./useOrderDetails";
import { useUpdateOrderStatus } from "./useUpdateOrderStatus";
import { Button } from "../../ui/Button";
import Modal from "../../ui/Modal";
import CancelOrderForm from "./CancelOrderForm";
import { useState } from "react";
import Spinner from "../../components/Spinner";
export default function VendorOrderDetails() {
  const { orderId } = useParams();
  const { data: order, isPending, error } = useOrderDetails(orderId);
  const { updateStatus, isPending: isUpdating } = useUpdateOrderStatus();
  const navigate = useNavigate();
  const [showCancelModal, setShowCancelModal] = useState(false);

  const openCancelModal = () => setShowCancelModal(true);
  const closeCancelModal = () => setShowCancelModal(false);

  const handleCancelSubmit = async (reason) => {
    await updateStatus({
      orderId: order.id,
      newStatus: "cancelled",
      reason,
    });
    closeCancelModal();
    navigate("/vendor/orders");
  };

  if (isPending) return <Spinner />;
  if (error)
    return <p className="text-center text-red-600 mt-6">❌ {error.message}</p>;
  if (!order) return <p className="text-center mt-6">Order not found.</p>;

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6 bg-blue-600 text-yellow-300 rounded-lg">
      <Button
        onClick={() => navigate(-1)}
        className="bg-yellow-400 hover:bg-yellow-300 text-blue-600 rounded"
      >
        🔙 Back
      </Button>

      <h1 className="text-3xl font-semibold mb-4">📦 Order Details</h1>

      <div className="bg-blue-700 shadow-md rounded p-4 space-y-2 border border-yellow-300">
        <p>
          <span className="font-medium">Order ID:</span> #
          {order.id.slice(0, 6).toUpperCase()}
        </p>
        <p>
          <span className="font-medium">Date:</span>{" "}
          {new Date(order.created_at).toLocaleString()}
        </p>
        <p>
          <span className="font-medium">Status:</span>{" "}
          <span className="capitalize font-semibold">{order.status}</span>
        </p>
        {order.status === "cancelled" && order.cancel_reason && (
          <p className="text-red-400 italic">
            ❗ Reason: {order.cancel_reason}
          </p>
        )}
      </div>

      <div className="bg-blue-700 shadow-md rounded p-4 border border-yellow-300">
        <h2 className="text-lg font-semibold mb-2">🚚 Shipping Info</h2>
        <p>📍 Address: {order.shipping_address}</p>
        <p>📞 Phone: {order.phone}</p>
      </div>

      <div className="bg-blue-700 shadow-md rounded p-4 border border-yellow-300">
        <h2 className="text-lg font-semibold mb-4">🛒 Items</h2>
        <ul className="space-y-4">
          {order.order_items.map((item, i) => (
            <li
              key={i}
              className="flex justify-between items-center border-b border-yellow-300 pb-2 gap-4"
            >
              {/* Product image */}
              <img
                src={item.product.image_url}
                alt={item.product.name}
                className="w-16 h-16 object-cover rounded"
              />
              {/* Product name and quantity */}
              <span className="flex-1">
                {item.product.name} × {item.quantity}
              </span>
              {/* Price */}
              <span className="font-medium">
                ${(+item.price * +item.quantity).toFixed(2)}
              </span>
            </li>
          ))}
        </ul>
        <p className="text-right font-bold mt-4">
          Total: ${order.total_amount.toFixed(2)}
        </p>
      </div>

      {order.status === "pending" && (
        <div className="flex flex-col sm:flex-row gap-4 pt-4 items-center justify-center">
          <Button
            onClick={async () => {
              await updateStatus({ orderId: order.id, newStatus: "shipped" });
              navigate("/vendor/orders");
            }}
            disabled={isUpdating}
            className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded w-full sm:w-auto"
          >
            ✅ Mark as Shipped
          </Button>

          <Button
            onClick={openCancelModal}
            disabled={isUpdating}
            className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded w-full sm:w-auto"
          >
            ❌ Cancel Order
          </Button>
        </div>
      )}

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
  );
}
