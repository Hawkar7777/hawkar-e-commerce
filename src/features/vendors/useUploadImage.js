import { uploadProductImage } from "../../services/productService";

export function useUploadImage() {
  return async (file) => {
    return await uploadProductImage(file);
  };
}
