import React, { useEffect, useState } from "react";
import {
  getAllOrdersWithDetails,
  updateOrderStatus,
} from "../../services/adminService";
import { supabase } from "../../services/supabase";
import Table from "../../ui/Table";
import { format } from "date-fns";
import { toast } from "react-toastify";
import Spinner from "../../components/Spinner";
import { createNotification } from "../../services/notificationService";

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingOrder, setEditingOrder] = useState(null);
  const [newStatus, setNewStatus] = useState("");
  const [cancelReason, setCancelReason] = useState("");

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await getAllOrdersWithDetails();
      setOrders(data);
    } catch (error) {
      toast.error("Failed to fetch orders: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleEditClick = (order) => {
    setEditingOrder(order);
    setNewStatus(order.status);
    setCancelReason(order.cancel_reason || "");
  };

  const handleSave = async () => {
    if (!newStatus) {
      toast.error("Please select a status");
      return;
    }

    if (newStatus === "cancelled" && !cancelReason.trim()) {
      toast.error("Cancel reason is required when cancelling an order");
      return;
    }

    try {
      await updateOrderStatus(editingOrder.id, newStatus, cancelReason);
      toast.success("Order status updated");

      // Notify the customer
      await createNotification({
        userId: editingOrder.user.id,
        title: "Order Status Updated",
        message: `Your order has been marked as "${newStatus}" by the admin.`,
        orderId: editingOrder.id,
      });

      // Notify all vendors
      const vendorMap = {};
      editingOrder.order_items.forEach((item) => {
        const vendor = item.product?.vendor;
        if (vendor && vendor.id) {
          vendorMap[vendor.id] = vendor;
        }
      });

      for (const vendor of Object.values(vendorMap)) {
        await createNotification({
          userId: vendor.id,
          title: "Order Status Changed",
          message: `An order containing your product was updated to "${newStatus}".`,
          orderId: editingOrder.id,
        });
      }

      setOrders((prev) =>
        prev.map((o) =>
          o.id === editingOrder.id
            ? {
                ...o,
                status: newStatus,
                cancel_reason: newStatus === "cancelled" ? cancelReason : null,
              }
            : o
        )
      );

      setEditingOrder(null);
      setNewStatus("");
      setCancelReason("");
    } catch (error) {
      toast.error("Failed to update order: " + error.message);
    }
  };

  const handleDeleteOrder = async (orderId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this order?"
    );
    if (!confirmDelete) return;

    try {
      // Fetch order with vendor + user info
      const { data: orderWithDetails, error: fetchError } = await supabase
        .from("orders")
        .select(
          `
          id,
          user:user_id ( id, username, email ),
          order_items (
            product:product_id (
              id,
              name,
              vendor:vendor_id ( id, username, email )
            )
          )
        `
        )
        .eq("id", orderId)
        .single();

      if (fetchError || !orderWithDetails) {
        throw new Error("Failed to fetch order details for notification");
      }

      // Notify vendors
      const vendorMap = {};
      orderWithDetails.order_items.forEach((item) => {
        const vendor = item.product?.vendor;
        if (vendor && vendor.id) {
          vendorMap[vendor.id] = vendor;
        }
      });

      for (const vendor of Object.values(vendorMap)) {
        await createNotification({
          userId: vendor.id,
          title: "Order Deleted",
          message: `An order containing your product has been deleted by the admin.`,
          orderId: null,
        });
      }

      // Notify customer
      if (orderWithDetails.user?.id) {
        await createNotification({
          userId: orderWithDetails.user.id,
          title: "Order Deleted",
          message: "Your order has been deleted by the admin.",
          orderId: null,
        });
      }

      // Delete order_items
      const { error: itemsError } = await supabase
        .from("order_items")
        .delete()
        .eq("order_id", orderId);
      if (itemsError) throw new Error("Failed to delete order items");

      // Delete order
      const { error: orderError } = await supabase
        .from("orders")
        .delete()
        .eq("id", orderId);
      if (orderError) throw new Error("Failed to delete order");

      setOrders((prev) => prev.filter((order) => order.id !== orderId));
      toast.success("Order deleted successfully");
    } catch (error) {
      toast.error("Error deleting order: " + error.message);
    }
  };

  const columns = [
    { label: "Order ID", accessor: "id" },
    { label: "Customer", accessor: "user" },
    { label: "Vendor", accessor: "vendors" },
    { label: "Amount", accessor: "total_amount" },
    { label: "Status", accessor: "status" },
    { label: "Date", accessor: "created_at" },
    { label: "Shipping", accessor: "shipping_address" },
    { label: "Phone", accessor: "phone" },
    { label: "Items", accessor: "order_items" },
    { label: "Cancel Reason", accessor: "cancel_reason" },
    { label: "Actions" },
  ];

  const renderCell = (row, accessor) => {
    switch (accessor) {
      case "user":
        return row.user ? `${row.user.username} (${row.user.email})` : "-";
      case "total_amount":
        return `$${row.total_amount.toFixed(2)}`;
      case "created_at":
        return format(new Date(row.created_at), "PPpp");
      case "order_items":
        return (
          <ul>
            {row.order_items.map((item) => (
              <li key={item.id}>
                {item.product?.name || "Unknown Product"} × {item.quantity} @ $
                {item.price.toFixed(2)}
              </li>
            ))}
          </ul>
        );
      case "vendors": {
        const vendors = row.order_items
          .map((item) => item.product?.vendor)
          .filter(Boolean);

        const uniqueVendors = Object.values(
          vendors.reduce((acc, vendor) => {
            if (vendor?.id && !acc[vendor.id]) acc[vendor.id] = vendor;
            return acc;
          }, {})
        );

        if (uniqueVendors.length === 0) return "-";

        return uniqueVendors.map((v) => (
          <div key={v.id}>
            {v.username || "Unknown Vendor"} ({v.email})
          </div>
        ));
      }
      case "cancel_reason":
        return row.cancel_reason || "-";
      default:
        return row[accessor] || "-";
    }
  };

  const renderActions = (order) => (
    <div className="flex gap-2">
      <button
        className="px-2 py-1 bg-indigo-600 text-white rounded hover:bg-indigo-700"
        onClick={() => handleEditClick(order)}
      >
        Edit Status
      </button>
      <button
        className="px-2 py-1 bg-red-600 text-white rounded hover:bg-red-700"
        onClick={() => handleDeleteOrder(order.id)}
      >
        Delete
      </button>
    </div>
  );

  return (
    <div>
      <h1 className="text-2xl font-bold mb-4">Admin Orders</h1>
      {loading ? (
        <Spinner />
      ) : (
        <Table
          columns={columns}
          data={orders}
          renderCell={renderCell}
          renderActions={renderActions}
        />
      )}

      {/* Edit modal */}
      {editingOrder && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
          <div className="bg-white rounded p-6 w-96">
            <h2 className="text-xl font-semibold mb-4">Edit Order Status</h2>
            <p className="mb-2">
              <strong>Order ID:</strong> {editingOrder.id}
            </p>
            <label className="block mb-2">
              Status:
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
                className="mt-1 block w-full border rounded p-2"
              >
                <option value="pending">Pending</option>
                <option value="shipped">Shipped</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </label>

            {newStatus === "cancelled" && (
              <label className="block mb-4">
                Cancel Reason:
                <textarea
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  className="mt-1 block w-full border rounded p-2"
                  rows={3}
                />
              </label>
            )}

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setEditingOrder(null)}
                className="px-4 py-2 border rounded"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
