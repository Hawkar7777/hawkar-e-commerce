import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getAllProducts } from "../../services/productService";
import { getProductRatings } from "../../services/feedbackService";
import { useDispatch, useSelector } from "react-redux";
import { addToCart } from "./cartSlice";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getDiscountedPrice } from "../../utils/getDiscountedPrice";
import StarRating from "../../ui/StarRating";
import { Button } from "../../ui/Button";
import Spinner from "../../components/Spinner";
import { supabase } from "../../services/supabase"; // we'll add a custom hook here

// Custom hook to fetch distinct categories from products table
function useCategories() {
  return useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("products")
        .select("category", { count: "exact" })
        .not("category", "is", null)
        .order("category", { ascending: true });

      if (error) throw new Error(error.message);

      // Extract distinct categories
      const uniqueCategories = Array.from(
        new Set(data.map((p) => p.category))
      ).sort();

      return uniqueCategories;
    },
  });
}

export default function Shop() {
  const dispatch = useDispatch();
  const cartItems = useSelector((state) => state.cart.items);

  // Pagination & filters
  const [currentPage, setCurrentPage] = useState(1);
  const PRODUCTS_PER_PAGE = 12;

  // Filters
  const [selectedCategory, setSelectedCategory] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch products & ratings
  const {
    data: products,
    isLoading: loadingProducts,
    error: productsError,
  } = useQuery({
    queryKey: ["products"],
    queryFn: getAllProducts,
  });

  const {
    data: ratings,
    isLoading: loadingRatings,
    error: ratingsError,
  } = useQuery({
    queryKey: ["productRatings"],
    queryFn: getProductRatings,
  });

  // Fetch categories
  const {
    data: categories,
    isLoading: loadingCategories,
    error: categoriesError,
  } = useCategories();

  if (loadingProducts || loadingRatings || loadingCategories)
    return <Spinner />;

  if (productsError)
    return (
      <p className="text-center text-red-600 font-semibold mt-10">
        Error loading products: {productsError.message}
      </p>
    );

  if (ratingsError)
    return (
      <p className="text-center text-red-600 font-semibold mt-10">
        Error loading ratings: {ratingsError.message}
      </p>
    );

  if (categoriesError)
    return (
      <p className="text-center text-red-600 font-semibold mt-10">
        Error loading categories: {categoriesError.message}
      </p>
    );

  // Filter products: in stock + match category + match search term
  let filteredProducts = products.filter((p) => p.stock > 0);

  if (selectedCategory) {
    filteredProducts = filteredProducts.filter(
      (p) => p.category === selectedCategory
    );
  }

  if (searchTerm.trim() !== "") {
    filteredProducts = filteredProducts.filter((p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * PRODUCTS_PER_PAGE,
    currentPage * PRODUCTS_PER_PAGE
  );

  // Reset page if filters change and currentPage is out of range
  if (currentPage > totalPages && totalPages > 0) {
    setCurrentPage(1);
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-4xl font-extrabold mb-8 text-gray-900">
        Shop Our Products
      </h1>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:space-x-4 mb-20 gap-4 ">
        {/* Category select */}
        <select
          className="bg-blue-600 text-yellow-300 rounded-xl px-4 py-2 shadow-md focus:outline-none focus:ring-2 focus:ring-yellow-300"
          value={selectedCategory}
          onChange={(e) => {
            setSelectedCategory(e.target.value);
            setCurrentPage(1);
          }}
        >
          <option value="">All Categories</option>
          {categories?.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {/* Search input */}
        <input
          type="text"
          placeholder="Search products..."
          className="flex-grow bg-blue-600 text-yellow-300 rounded-xl px-4 py-2 shadow-md placeholder-yellow-300 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
        />
      </div>

      {filteredProducts.length === 0 ? (
        <p className="text-center text-yellow-300 bg-blue-600 p-6 rounded-xl shadow-lg text-lg font-semibold">
          No items available at the moment.
        </p>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-20">
            {paginatedProducts.map((product) => {
              const {
                finalPrice,
                hasDiscount,
                originalPrice,
                discountPercent,
              } = getDiscountedPrice(product);

              const cartQuantity =
                cartItems.find((item) => item.id === product.id)?.quantity || 0;

              const remainingStock = product.stock - cartQuantity;
              const isOutOfStock = remainingStock <= 0;
              const isLowStock = remainingStock > 0 && remainingStock <= 5;

              const ratingInfo = ratings?.[product.id] || {
                averageRating: 0,
                reviewCount: 0,
              };

              const finalPriceNum = Number(finalPrice);
              const originalPriceNum = Number(originalPrice);

              return (
                <div
                  key={product.id}
                  className="bg-blue-600 text-yellow-300 rounded-2xl shadow-xl overflow-hidden flex flex-col transform transition hover:shadow-2xl hover:scale-105 relative"
                >
                  {hasDiscount && (
                    <span className="absolute top-3 left-3 bg-rose-600 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md z-10">
                      -{discountPercent}%
                    </span>
                  )}

                  <div className="bg-white relative">
                    <img
                      src={product.image_url}
                      alt={product.name}
                      className="w-full h-40 sm:h-56 object-cover rounded-t-2xl"
                    />
                    {isLowStock && (
                      <span className="absolute top-3 right-3 bg-yellow-500 text-white text-xs font-semibold px-3 py-1 rounded-full shadow-md z-10">
                        Low stock
                      </span>
                    )}
                  </div>

                  <div className="flex-1 flex flex-col p-4 sm:p-6">
                    <h2 className="font-semibold text-base sm:text-xl truncate">
                      {product.name}
                    </h2>

                    <div className="flex items-center space-x-2 mt-2 sm:mt-3">
                      <StarRating rating={ratingInfo.averageRating} />
                      <span className="text-xs sm:text-sm">
                        ({ratingInfo.reviewCount})
                      </span>
                    </div>

                    <div className="mt-3 sm:mt-4">
                      {hasDiscount ? (
                        <>
                          <p className="text-xs sm:text-sm line-through text-yellow-200">
                            ${originalPriceNum.toFixed(2)}
                          </p>
                          <p className="font-extrabold text-lg sm:text-2xl">
                            ${finalPriceNum.toFixed(2)}
                          </p>
                        </>
                      ) : (
                        <p className="text-lg sm:text-2xl font-bold">
                          ${finalPriceNum.toFixed(2)}
                        </p>
                      )}
                    </div>

                    <p
                      className={`text-xs sm:text-sm mt-3 ${
                        isOutOfStock
                          ? "text-red-300 font-semibold"
                          : isLowStock
                          ? "text-yellow-300 font-medium"
                          : "text-yellow-300"
                      }`}
                    >
                      {isOutOfStock
                        ? "Out of stock"
                        : `Only ${remainingStock} left${
                            cartQuantity > 0
                              ? ` (${cartQuantity} in your cart)`
                              : ""
                          }`}
                    </p>

                    <div className="mt-auto flex items-center justify-between gap-4 pt-5 sm:pt-6">
                      <Link
                        to={`/shop/${product.id}`}
                        className="text-yellow-300 hover:text-yellow-200 text-xs sm:text-sm font-semibold transition"
                      >
                        View Details
                      </Link>

                      <Button
                        onClick={() => {
                          if (isOutOfStock) {
                            toast.error("No more available stock!");
                            return;
                          }
                          dispatch(
                            addToCart({
                              ...product,
                              price: finalPriceNum,
                            })
                          );
                        }}
                        disabled={isOutOfStock}
                        className={`px-4 py-2 sm:px-5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold transition ${
                          isOutOfStock
                            ? "bg-gray-300 text-gray-500 cursor-not-allowed"
                            : "bg-yellow-400 hover:bg-yellow-300 text-yellow-900"
                        }`}
                      >
                        {isOutOfStock ? "Unavailable" : "Add to Cart"}
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pagination Controls */}
          <div className="flex justify-center mt-10 space-x-2">
            <button
              onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
            >
              Prev
            </button>

            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentPage(i + 1)}
                className={`px-4 py-2 rounded ${
                  currentPage === i + 1
                    ? "bg-yellow-400 text-black font-bold"
                    : "bg-gray-200 text-gray-700"
                }`}
              >
                {i + 1}
              </button>
            ))}

            <button
              onClick={() =>
                setCurrentPage((prev) => Math.min(prev + 1, totalPages))
              }
              disabled={currentPage === totalPages}
              className="px-4 py-2 bg-blue-500 text-white rounded disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </>
      )}
    </div>
  );
}
