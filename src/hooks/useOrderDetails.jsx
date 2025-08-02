import { useQuery } from "@tanstack/react-query";
import { supabase } from "../services/supabase";

export function useOrderDetails(orderId) {
  return useQuery({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select(
          `
          id,
          total_amount,
          status,
          created_at,
          order_items (
            id,
            quantity,
            price,
            product:products (
              name,
              image_url,
              description
            )
          )
        `
        )
        .eq("id", orderId)
        .single();

      if (error) throw new Error("Order not found");
      return data;
    },
    enabled: !!orderId, // Prevents query from running if orderId is undefined
  });
}
