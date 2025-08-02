import { useParams, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProductById,
  updateProduct,
  getCategories,
} from "../../services/productService";
import { Input } from "../../ui/Input";
import { Button } from "../../ui/Button";
import { toast } from "react-toastify";
import { useEffect, useState } from "react";
import { useUploadImage } from "./useUploadImage";
import Spinner from "../../components/Spinner";

function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: getCategories,
  });
}

export default function EditProduct() {
  const { productId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const { data: product, isLoading } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProductById(productId),
  });

  const {
    data: categories,
    isLoading: loadingCategories,
    error: categoriesError,
  } = useCategories();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const uploadImage = useUploadImage();
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const discountStart = watch("discount_start");

  const { mutate: editProduct, isLoading: isPending } = useMutation({
    mutationFn: (data) => updateProduct(productId, data),
    onSuccess: () => {
      toast.success("Product updated!");
      queryClient.invalidateQueries(["product", productId]);
      navigate("/vendor/products");
    },
    onError: (err) => toast.error(err.message),
  });

  async function onSubmit(data) {
    try {
      let imageUrl = product.image_url;

      if (!selectedFile && !imageUrl) {
        toast.error("Image is required");
        return;
      }

      if (selectedFile) {
        imageUrl = await uploadImage(selectedFile);
      }

      // Normalize empty strings to null for discount fields
      const discount_percent =
        data.discount_percent === "" ? null : data.discount_percent;
      const discount_start =
        data.discount_start === "" ? null : data.discount_start;
      const discount_end = data.discount_end === "" ? null : data.discount_end;

      const updated = {
        ...data,
        discount_percent,
        discount_start,
        discount_end,
        image_url: imageUrl,
      };

      editProduct(updated);
    } catch (err) {
      toast.error(err.message);
    }
  }

  useEffect(() => {
    if (product) {
      reset(product);
      setPreviewUrl(product.image_url || null);
    }
  }, [product, reset]);

  if (isLoading || loadingCategories) return <Spinner />;

  if (categoriesError)
    return (
      <p className="p-4 text-red-600 font-semibold">
        Error loading categories: {categoriesError.message}
      </p>
    );

  return (
    <div className="p-6 max-w-xl mx-auto bg-white rounded shadow">
      <h2 className="text-2xl font-bold mb-6 text-blue-700">Edit Product</h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Name */}
        <div>
          <label className="block mb-1">Name</label>
          <Input {...register("name", { required: "Name is required" })} />
          {errors.name && (
            <span className="text-red-500 text-sm">{errors.name.message}</span>
          )}
        </div>

        {/* Price */}
        <div>
          <label className="block mb-1">Price</label>
          <Input
            type="number"
            step="0.01"
            {...register("price", { required: "Price is required" })}
          />
          {errors.price && (
            <span className="text-red-500 text-sm">{errors.price.message}</span>
          )}
        </div>

        {/* Category */}
        <div>
          <label className="block mb-1">Category</label>
          <select
            className="w-full rounded border border-gray-300 px-3 py-2 focus:outline-none focus:ring-2 focus:ring-yellow-300"
            {...register("category", { required: "Category is required" })}
            defaultValue={product?.category || ""}
          >
            <option value="" disabled>
              Select category
            </option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <span className="text-red-500 text-sm">
              {errors.category.message}
            </span>
          )}
        </div>

        {/* Description */}
        <div>
          <label className="block mb-1">Description</label>
          <textarea
            rows={4}
            {...register("description", {
              required: "Description is required",
            })}
            className="w-full border border-gray-300 rounded-lg p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {errors.description && (
            <span className="text-red-500 text-sm">
              {errors.description.message}
            </span>
          )}
        </div>

        {/* Stock */}
        <div>
          <label className="block mb-1">Stock</label>
          <Input
            type="number"
            min="0"
            {...register("stock", {
              required: "Stock is required",
              valueAsNumber: true,
              min: { value: 0, message: "Stock cannot be negative" },
            })}
          />
          {errors.stock && (
            <span className="text-red-500 text-sm">{errors.stock.message}</span>
          )}
        </div>

        {/* Image */}
        <div>
          <label className="block mb-1">Image</label>
          {previewUrl && (
            <img
              src={previewUrl}
              alt="Preview"
              className="w-full h-48 object-cover rounded mb-2"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files[0];
              if (file) {
                setSelectedFile(file);
                setPreviewUrl(URL.createObjectURL(file));
              }
            }}
            className="block w-full text-sm text-gray-700
              file:mr-4 file:py-2 file:px-4
              file:rounded-full file:border-0
              file:text-sm file:font-semibold
              file:bg-blue-50 file:text-blue-700
              hover:file:bg-blue-100"
          />
          {!selectedFile && !product?.image_url && (
            <span className="text-red-500 text-sm">Image is required</span>
          )}
        </div>

        {/* Discount Percent */}
        <div>
          <label className="block mb-1">Discount Percent (%)</label>
          <Input
            type="number"
            step="0.01"
            min={0}
            max={100}
            {...register("discount_percent", {
              valueAsNumber: true,
              min: { value: 0, message: "Must be at least 0%" },
              max: { value: 100, message: "Cannot exceed 100%" },
              validate: (value) =>
                value === undefined ||
                value === null ||
                value === "" ||
                (value >= 0 && value <= 100) ||
                "Discount percent must be between 0 and 100",
            })}
          />
          {errors.discount_percent && (
            <span className="text-red-500 text-sm">
              {errors.discount_percent.message}
            </span>
          )}
        </div>

        {/* Discount Start */}
        <div>
          <label className="block mb-1">Discount Start Date</label>
          <Input
            type="datetime-local"
            {...register("discount_start", {
              validate: (value) => {
                if (!value) return true;
                const selectedDate = new Date(value);
                const now = new Date();
                if (selectedDate < now)
                  return "Start date cannot be in the past";
                return true;
              },
            })}
          />
          {errors.discount_start && (
            <span className="text-red-500 text-sm">
              {errors.discount_start.message}
            </span>
          )}
        </div>

        {/* Discount End */}
        <div>
          <label className="block mb-1">Discount End Date</label>
          <Input
            type="datetime-local"
            {...register("discount_end", {
              validate: (value) => {
                if (!value) return true;
                const selectedDate = new Date(value);
                const now = new Date();
                if (selectedDate < now) return "End date cannot be in the past";

                if (discountStart) {
                  const startDate = new Date(discountStart);
                  if (selectedDate <= startDate)
                    return "End date must be after start date";
                }
                return true;
              },
            })}
          />
          {errors.discount_end && (
            <span className="text-red-500 text-sm">
              {errors.discount_end.message}
            </span>
          )}
        </div>

        {/* Submit button */}
        <Button
          type="submit"
          className="bg-yellow-500 hover:bg-yellow-600 text-white"
          disabled={isPending}
        >
          {isPending ? "Updating..." : "Update Product"}
        </Button>
      </form>
    </div>
  );
}
