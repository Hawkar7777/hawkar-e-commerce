import { useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";
import { toast } from "react-toastify";

export function useAcceptOrder(vendorId) {
  const queryClient = useQueryClient();

  const { mutate: acceptOrder, isPending } = useMutation({
    mutationFn: async (order) => {
      const vendorItems = order.order_items.filter(
        (item) => item.product.vendor_id === vendorId
      );

      for (const item of vendorItems) {
        const productId = item.product_id;
        const quantity = item.quantity;

        // 1. Fetch current stock
        const { data: product, error: fetchError } = await supabase
          .from("products")
          .select("stock")
          .eq("id", productId)
          .single();

        if (fetchError || !product) {
          console.error("❌ Failed to fetch stock", fetchError);
          throw new Error("Failed to fetch stock for a product");
        }

        if (product.stock < quantity) {
          throw new Error(
            `Not enough stock for "${item.product.name}" (need ${quantity}, available ${product.stock})`
          );
        }

        // 2. Update stock
        const { error: updateError } = await supabase
          .from("products")
          .update({ stock: product.stock - quantity })
          .eq("id", productId);

        if (updateError) {
          console.error("❌ Stock update failed", updateError);
          throw new Error("Failed to reduce stock");
        }
      }

      // 3. Update order status
      const { error: statusError } = await supabase
        .from("orders")
        .update({ status: "shipped" })
        .eq("id", order.id);

      if (statusError) throw new Error("Failed to update order status");
    },

    onSuccess: () => {
      toast.success("✅ Order accepted and stock updated");
      queryClient.invalidateQueries({ queryKey: ["vendorOrders"] });
    },

    onError: (err) => {
      toast.error(`❌ ${err.message}`);
    },
  });

  return { acceptOrder, isPending };
}
