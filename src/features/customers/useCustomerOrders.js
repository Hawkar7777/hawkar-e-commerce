import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";
import { createNotification } from "../../services/notificationService";

/**
 * Fetch all orders for a customer with optional status filter
 */
export async function fetchCustomerOrders(userId, statusFilter = "all") {
  let query = supabase
    .from("orders")
    .select(
      `
      id, total_amount, status, created_at,
      order_items (
        id, quantity, price, product_id,
        product:products ( name, image_url )
      )
    `
    )
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (statusFilter !== "all") {
    query = query.eq("status", statusFilter);
  }

  const { data, error } = await query;
  if (error) throw new Error("Failed to fetch orders");
  return data;
}

/**
 * React Query hook for customer orders
 */
export function useCustomerOrders(user, statusFilter) {
  return useQuery({
    queryKey: ["customer-orders", user?.id, statusFilter],
    queryFn: () => fetchCustomerOrders(user.id, statusFilter),
    enabled: !!user,
  });
}

/**
 * React Query mutation for cancelling a customer's pending order,
 * and notifying all vendors whose products are in that order.
 */
export function useCancelOrder(userId, statusFilter) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (orderId) => {
      // 1. Cancel the order (only if pending)
      const { error: updateError } = await supabase
        .from("orders")
        .update({ status: "cancelled" })
        .eq("id", orderId)
        .eq("status", "pending");

      if (updateError) throw new Error(updateError.message);

      // 2. Fetch vendor IDs associated with the order
      const { data: itemsWithVendors, error: fetchError } = await supabase
        .from("order_items")
        .select("product:product_id(vendor_id)")
        .eq("order_id", orderId);

      if (fetchError) {
        console.error("Vendor fetch error:", fetchError.message);
        throw new Error("Failed to retrieve vendor information");
      }

      const vendorIds = [
        ...new Set(itemsWithVendors.map((item) => item.product.vendor_id)),
      ];

      // 3. Notify each vendor
      await Promise.all(
        vendorIds.map((vendorId) =>
          createNotification({
            userId: vendorId,
            title: "Order Cancelled",
            message:
              "A customer has cancelled an order that included your product(s).",
            orderId,
          })
        )
      );
    },

    onSuccess: () => {
      // 4. Invalidate customer's order list
      queryClient.invalidateQueries({
        queryKey: ["customer-orders", userId, statusFilter],
      });
    },

    onError: (err) => {
      console.error("❌ Cancel order failed:", err.message);
    },
  });
}
