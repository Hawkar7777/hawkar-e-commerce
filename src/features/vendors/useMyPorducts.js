import { getProductsByVendor } from "../../services/productService";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";

export function useMyProducts() {
  const { user } = useSelector((state) => state.auth);

  return useQuery({
    queryKey: ["my-products", user?.id],
    queryFn: () => getProductsByVendor(user.id),
    enabled: !!user?.id,
  });
}
