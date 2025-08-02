// features/vendors/useVendorOrders.js
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../../services/supabase";

export function useVendorOrders(vendorId) {
  return useQuery({
    queryKey: ["vendorOrders", vendorId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          id,
          created_at,
          total_amount,
          status,
          cancel_reason,
          order_items (
            product_id,
            quantity,
            price,
            product:products (
              name,
              vendor_id,
              image_url
            )
          )
        `
        )
        .order("created_at", { ascending: false });

      if (error) throw new Error(error.message);

      // Filter items where vendor matches
      const filtered = data
        .map((order) => ({
          ...order,
          order_items: order.order_items.filter(
            (item) => item.product.vendor_id === vendorId
          ),
        }))
        .filter((order) => order.order_items.length > 0); // only keep orders with matching items

      return filtered;
    },
    enabled: !!vendorId,
  });
}
