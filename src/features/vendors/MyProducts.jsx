import { useMyProducts } from "./useMyPorducts";
import Table from "../../ui/Table";
import { Button } from "../../ui/Button";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient, useQuery } from "@tanstack/react-query";
import { deleteProduct } from "../../services/productService";
import { getProductRatings } from "../../services/feedbackService";
import { toast } from "react-toastify";
import { getDiscountedPrice } from "../../utils/getDiscountedPrice";
import StarRating from "../../ui/StarRating";
import Spinner from "../../components/Spinner";
export default function MyProducts() {
  const { data: products, isLoading, error } = useMyProducts();

  const {
    data: ratings,
    isLoading: ratingsLoading,
    error: ratingsError,
  } = useQuery({
    queryKey: ["productRatings"],
    queryFn: getProductRatings,
  });

  const queryClient = useQueryClient();

  const { mutate: removeProduct, isPending } = useMutation({
    mutationFn: deleteProduct,
    onSuccess: () => {
      toast.success("Product deleted!");
      queryClient.invalidateQueries(["products"]);
    },
    onError: (err) => toast.error(err.message),
  });

  function handleDelete(productId) {
    const confirm = window.confirm(
      "Are you sure you want to delete this product?"
    );
    if (confirm) removeProduct(productId);
  }

  if (isLoading || ratingsLoading) return <Spinner />;

  if (error)
    return (
      <p className="p-4 text-red-500">
        Error loading products: {error.message}
      </p>
    );

  if (ratingsError)
    return (
      <p className="p-4 text-red-500">
        Error loading ratings: {ratingsError.message}
      </p>
    );

  if (!products?.length)
    return (
      <p className="p-4 text-blue-500 flex items-center justify-center font-semibold text-5xl">
        No products found.
      </p>
    );

  const columns = [
    { label: "Image", accessor: "image_url" },
    { label: "Name", accessor: "name" },
    { label: "Price", accessor: "price" },
    { label: "Discount", accessor: "discount" },
    { label: "Final Price", accessor: "final_price" },
    { label: "Category", accessor: "category" },
    { label: "Stock", accessor: "stock" },
    { label: "Actions" },
  ];

  const productsWithDiscount = products.map((product) => {
    const { finalPrice, hasDiscount, discountPercent } =
      getDiscountedPrice(product);
    return {
      ...product,
      discount: hasDiscount ? `${discountPercent}%` : "-",
      final_price: finalPrice,
    };
  });

  function renderNameCell(product) {
    const ratingInfo = ratings?.[product.id] || {
      averageRating: 0,
      reviewCount: 0,
    };

    return (
      <div className="flex items-center gap-2">
        <span>{product.name}</span>
        {ratingInfo.averageRating > 0 && (
          <div className="flex items-center gap-1">
            <StarRating rating={ratingInfo.averageRating} />
            <span className="text-xs text-gray-500">
              ({ratingInfo.reviewCount})
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-6">
      <h2 className="text-xl font-bold mb-4 text-blue-700">My Products</h2>
      <Table
        columns={columns}
        data={productsWithDiscount}
        renderCell={(product, accessor) => {
          if (accessor === "name") return renderNameCell(product);
          if (accessor === "image_url")
            return (
              <img
                src={product.image_url}
                alt={product.name}
                className="w-16 h-16 object-cover rounded"
              />
            );
          return product[accessor];
        }}
        renderActions={(product) => (
          <div className="flex gap-2">
            <Link
              to={`/vendor/products/${product.id}`}
              className="px-4 py-2 text-base bg-blue-500 hover:bg-blue-600 transition-all duration-300 text-white border border-blue-700 rounded-lg font-semibold"
            >
              View
            </Link>
            <Link
              to={`/vendor/products/${product.id}/edit`}
              className="px-4 py-2 text-base bg-yellow-500 hover:bg-yellow-600 transition-all duration-300 text-white rounded-lg font-semibold"
            >
              Edit
            </Link>
            <div>
              <Button
                onClick={() => handleDelete(product.id)}
                disabled={isPending}
                className="px-4 py-2 text-base bg-red-500 hover:bg-red-600 transition-all duration-300 text-white rounded-lg font-semibold"
              >
                {isPending ? "Deleting..." : "Delete"}
              </Button>
            </div>
          </div>
        )}
      />
    </div>
  );
}
