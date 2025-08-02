import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getAllProductsWithVendor } from "../../services/adminService";
import { supabase } from "../../services/supabase";
import Table from "../../ui/Table";
import { toast } from "react-toastify";
import { FaStar } from "react-icons/fa";
import Spinner from "../../components/Spinner";
import { createNotification } from "../../services/notificationService"; // NEW IMPORT

export default function AdminProducts() {
  const queryClient = useQueryClient();

  const { data: products = [], isLoading } = useQuery({
    queryKey: ["admin-products"],
    queryFn: getAllProductsWithVendor,
  });

  const deleteMutation = useMutation({
    mutationFn: async (productId) => {
      const { error } = await supabase
        .from("products")
        .delete()
        .eq("id", productId);

      if (error) throw new Error("Failed to delete product");
    },
    onSuccess: () => {
      toast.success("Product deleted");
      queryClient.invalidateQueries(["admin-products"]);
    },
    onError: () => toast.error("Failed to delete product"),
  });

  const handleDelete = async (productId) => {
    const confirm = window.confirm(
      "Are you sure you want to delete this product?"
    );
    if (!confirm) return;

    try {
      // 1. Fetch product info before deletion
      const { data: product, error } = await supabase
        .from("products")
        .select("id, name, price, stock, vendor_id")
        .eq("id", productId)
        .single();

      if (error || !product) throw new Error("Failed to fetch product details");

      const { vendor_id, name, price, stock } = product;

      // 2. Notify the vendor
      await createNotification({
        userId: vendor_id,
        title: "Product Deleted",
        message: `Your product "${name}" (Stock: ${stock}, Price: $${price}) was deleted by an admin.`,
        productId: productId,
      });

      // 3. Delete the product
      deleteMutation.mutate(productId);
    } catch (err) {
      toast.error(err.message || "Something went wrong");
    }
  };

  const columns = [
    { label: "Name", accessor: "name" },
    { label: "Price", accessor: "price" },
    { label: "Stock", accessor: "stock" },
    { label: "Vendor", accessor: "vendor" },
    { label: "Rating", accessor: "averageRating" },
    { label: "Status", accessor: "status" },
    { label: "Actions" },
  ];

  const renderRating = (rating) => {
    if (rating === 0 || rating === "0.00") {
      return <span className="text-gray-500 italic">No reviews</span>;
    }
    return (
      <span className="flex items-center gap-1 text-yellow-500 font-semibold">
        <FaStar />
        <span className="text-gray-700 ml-1">{rating}/5</span>
      </span>
    );
  };

  return (
    <div className="p-4">
      <h1 className="text-xl font-bold mb-4">All Products</h1>

      {isLoading ? (
        <Spinner />
      ) : (
        <Table
          columns={columns}
          data={products}
          renderCell={(row, accessor) => {
            if (accessor === "price") {
              return `$${Number(row.price).toFixed(2)}`;
            }

            if (accessor === "vendor") {
              const username = row.vendor?.username || "Unknown";
              const email = row.vendor?.email || "No email";
              return (
                <div>
                  <div className="font-medium">{username}</div>
                  <div className="text-sm text-gray-500">{email}</div>
                </div>
              );
            }

            if (accessor === "status") {
              return row.stock > 0 ? (
                <span className="text-green-600 font-medium">In Stock</span>
              ) : (
                <span className="text-red-600 font-medium">Out of Stock</span>
              );
            }

            if (accessor === "averageRating") {
              return renderRating(Number(row.averageRating));
            }

            return row[accessor];
          }}
          renderActions={(row) => (
            <div className="flex justify-center">
              <button
                onClick={() => handleDelete(row.id)}
                className="text-red-600 hover:underline"
              >
                Delete
              </button>
            </div>
          )}
        />
      )}
    </div>
  );
}
