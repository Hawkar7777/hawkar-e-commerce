// src/features/vendors/useCreateProduct.js
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createProduct } from "../../services/productService";

import { toast } from "react-toastify";

export function useCreateProduct() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createProduct,
    onSuccess: () => {
      toast.success("Product added!");
      queryClient.invalidateQueries(["my-products"]);
    },
    onError: (err) => toast.error(err.message),
  });
}
