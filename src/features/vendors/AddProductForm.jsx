import { useForm } from "react-hook-form";
import { useSelector } from "react-redux";
import { useUploadImage } from "./useUploadImage";
import { useCreateProduct } from "./useCreateProduct";
import { Button } from "../../ui/Button";
import { Input } from "../../ui/Input";

const CATEGORIES = [
  "Electronics",
  "Clothing",
  "Books",
  "Home & Kitchen",
  "Health & Beauty",
  "Toys",
  "Groceries",
  "Office Supplies",
];

export default function AddProductForm() {
  const { user } = useSelector((state) => state.auth);
  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm();

  const uploadImage = useUploadImage();
  const createProduct = useCreateProduct();
  const watchDiscountStart = watch("discount_start");
  const nowISOString = new Date().toISOString().slice(0, 16);

  const onSubmit = async (data) => {
    try {
      let imageUrl = null;
      if (data.image?.[0]) {
        const file = data.image[0];
        imageUrl = await uploadImage(file);
      }

      const product = {
        name: data.name,
        price: parseFloat(data.price),
        description: data.description,
        category: data.category,
        stock: data.stock,
        image_url: imageUrl,
        vendor_id: user.id,
        discount_percent: data.discount_percent
          ? parseFloat(data.discount_percent)
          : null,
        discount_start: data.discount_start || null,
        discount_end: data.discount_end || null,
      };

      createProduct.mutate(product, {
        onSuccess: () => reset(),
      });
    } catch (err) {
      console.error(err.message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="bg-blue-600 rounded-2xl p-10 max-w-2xl mx-auto space-y-8 text-yellow-300"
    >
      <h2 className="text-3xl font-bold mb-6">Add New Product</h2>

      {/* Product Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <label className="block text-sm font-semibold mb-2">
            Product Name
          </label>
          <Input
            {...register("name", { required: "Product name is required" })}
            placeholder="Product name"
            className="p-3 rounded-xl text-gray-900"
          />
          {errors.name && (
            <p className="text-sm text-red-400 mt-1">{errors.name.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Price</label>
          <Input
            type="number"
            step="0.01"
            {...register("price", { required: "Price is required" })}
            placeholder="Price"
            className="p-3 rounded-xl text-gray-900"
          />
          {errors.price && (
            <p className="text-sm text-red-400 mt-1">{errors.price.message}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Category</label>
          <select
            {...register("category", { required: "Category is required" })}
            className="p-3 rounded-xl text-gray-900 w-full"
          >
            <option value="" disabled>
              Select a category
            </option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          {errors.category && (
            <p className="text-sm text-red-400 mt-1">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold mb-2">Stock</label>
          <Input
            type="number"
            min="0"
            {...register("stock", {
              required: "Stock is required",
              valueAsNumber: true,
              min: { value: 0, message: "Stock cannot be negative" },
            })}
            placeholder="Stock quantity"
            className="p-3 rounded-xl text-gray-900"
          />
          {errors.stock && (
            <p className="text-sm text-red-400 mt-1">{errors.stock.message}</p>
          )}
        </div>
      </div>

      {/* Description */}
      <div>
        <label className="block text-sm font-semibold mb-2">Description</label>
        <textarea
          {...register("description", { required: "Description is required" })}
          placeholder="Description"
          rows={4}
          className="w-full border border-yellow-300 rounded-xl p-4 text-gray-900 placeholder-yellow-400 focus:outline-none focus:ring-2 focus:ring-yellow-400"
        />
        {errors.description && (
          <p className="text-sm text-red-400 mt-1">
            {errors.description.message}
          </p>
        )}
      </div>

      {/* Image Upload */}
      <div>
        <label className="block text-sm font-semibold mb-2">
          Product Image
        </label>
        <Input
          type="file"
          accept="image/*"
          {...register("image", { required: "Image is required" })}
          className="p-2 rounded-xl text-gray-900"
        />
        {errors.image && (
          <p className="text-sm text-red-400 mt-1">{errors.image.message}</p>
        )}
      </div>

      {/* Discount Section */}
      <div className="border-t border-yellow-300 pt-8 mt-8">
        <h3 className="text-xl font-semibold mb-6">Optional Discount</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div>
            <label className="block text-sm font-semibold mb-2">
              Discount (%)
            </label>
            <Input
              type="number"
              step="1"
              min="0"
              max="100"
              {...register("discount_percent", {
                min: { value: 0, message: "Discount can't be less than 0%" },
                max: {
                  value: 100,
                  message: "Discount can't be more than 100%",
                },
              })}
              placeholder="Discount %"
              className="p-3 rounded-xl text-gray-900"
            />
            {errors.discount_percent && (
              <p className="text-sm text-red-400 mt-1">
                {errors.discount_percent.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Discount Start
            </label>
            <Input
              type="datetime-local"
              min={nowISOString}
              {...register("discount_start", {
                validate: (value) => {
                  if (!value) return true;
                  const selected = new Date(value);
                  const now = new Date();
                  return selected >= now || "Start date cannot be in the past";
                },
              })}
              className="p-3 rounded-xl text-gray-900"
            />
            {errors.discount_start && (
              <p className="text-sm text-red-400 mt-1">
                {errors.discount_start.message}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">
              Discount End
            </label>
            <Input
              type="datetime-local"
              min={watchDiscountStart || nowISOString}
              {...register("discount_end", {
                validate: (value) => {
                  if (!value) return true;
                  const selected = new Date(value);
                  const now = new Date();
                  if (selected < now) return "End date cannot be in the past";
                  if (watchDiscountStart) {
                    const startDate = new Date(watchDiscountStart);
                    if (selected <= startDate)
                      return "End date must be after start date";
                  }
                  return true;
                },
              })}
              className="p-3 rounded-xl text-gray-900"
            />
            {errors.discount_end && (
              <p className="text-sm text-red-400 mt-1">
                {errors.discount_end.message}
              </p>
            )}
          </div>
        </div>
      </div>

      <div className="pt-6">
        <Button
          type="submit"
          disabled={createProduct.isPending}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-blue-900 font-semibold py-3 text-lg rounded-xl transition-colors duration-200"
        >
          Add Product
        </Button>
      </div>
    </form>
  );
}
