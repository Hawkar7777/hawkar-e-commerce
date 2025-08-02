import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";
import { toast } from "react-toastify";
import { createNotification } from "../../services/notificationService";

/**
 * Hook to update order status and notify the customer.
 */
export function useUpdateOrderStatus() {
  const queryClient = useQueryClient();

  const { mutate: updateStatus, isPending } = useMutation({
    mutationFn: async ({ orderId, newStatus, reason = null }) => {
      // 1️⃣ Fetch order to get the customer (user_id)
      const { data: orderData, error: fetchError } = await supabase
        .from("orders")
        .select("user_id")
        .eq("id", orderId)
        .single();

      if (fetchError) throw new Error("❌ Failed to fetch order owner");

      // 2️⃣ Prepare update payload
      const updateData =
        newStatus === "cancelled"
          ? { status: newStatus, cancel_reason: reason }
          : { status: newStatus };

      const { error: updateError } = await supabase
        .from("orders")
        .update(updateData)
        .eq("id", orderId);

      if (updateError) throw new Error("❌ Failed to update order status");

      // 3️⃣ Notify customer
      const title = `Order ${
        newStatus.charAt(0).toUpperCase() + newStatus.slice(1)
      }`;
      const message =
        newStatus === "cancelled"
          ? `Your order has been cancelled. Reason: ${
              reason || "No reason provided"
            }`
          : `Your order status has been updated to "${newStatus}".`;

      await createNotification({
        userId: orderData.user_id,
        title,
        message,
        orderId, // ✅ THIS is the fix
      });
    },

    onSuccess: () => {
      toast.success("✅ Order status updated");
      queryClient.invalidateQueries({ queryKey: ["vendorOrders"] });
    },

    onError: (err) => {
      toast.error(err.message || "❌ Failed to update order status");
    },
  });

  return { updateStatus, isPending };
}
