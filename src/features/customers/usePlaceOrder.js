import { useMutation, useQueryClient } from "@tanstack/react-query";
import { placeOrder } from "../../services/orderService";
import { createNotification } from "../../services/notificationService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { clearCart } from "./cartSlice";
import { supabase } from "../../services/supabase"; // Required for vendor lookup

export function usePlaceOrder() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      userId,
      items,
      totalAmount,
      shippingAddress,
      phone,
    }) => {
      if (!userId) throw new Error("User not authenticated");
      return await placeOrder(
        userId,
        items,
        totalAmount,
        shippingAddress,
        phone
      );
    },

    onSuccess: async (newOrder, variables) => {
      toast.success("✅ Order placed successfully!");
      dispatch(clearCart());

      // 1. Notify the customer
      await createNotification({
        userId: variables.userId,
        title: "Order Placed",
        message: "Your order has been placed successfully!",
        orderId: newOrder.id,
      });

      queryClient.invalidateQueries(["notifications", variables.userId]);

      // 2. Fetch vendor IDs from order items
      const { data: itemsWithVendor, error: fetchError } = await supabase
        .from("order_items")
        .select("product:product_id(vendor_id)")
        .eq("order_id", newOrder.id);

      if (fetchError) {
        console.error(fetchError.message);
        throw new Error("Failed to get vendor info");
      }

      // 3. Extract unique vendor IDs
      const vendorIds = [
        ...new Set(itemsWithVendor.map((item) => item.product.vendor_id)),
      ];

      // 4. Notify vendors
      await Promise.all(
        vendorIds.map((vendorId) =>
          createNotification({
            userId: vendorId,
            title: "New Order Received",
            message:
              "A customer placed an order that includes your product(s).",
            orderId: newOrder.id,
          })
        )
      );

      vendorIds.forEach((vendorId) =>
        queryClient.invalidateQueries(["notifications", vendorId])
      );

      // 5. Navigate to customer order
      navigate(`/shop/orders/${newOrder.id}`);
    },

    onError: (err) => {
      toast.error("❌ " + err.message);
    },
  });
}
