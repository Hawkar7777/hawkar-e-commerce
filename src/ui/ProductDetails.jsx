import { useNavigate, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getProductById, getVendorEmailById } from "../services/productService";
import { getProductFeedback } from "../services/feedbackService";
import { Button } from "./Button";
import { getDiscountedPrice } from "../utils/getDiscountedPrice";
import { useState } from "react";
import { useSubmitFeedback } from "../features/customers/useSubmitFeedback";
import { useUpdateFeedback } from "../features/customers/useUpdateFeedback";
import { useDeleteFeedback } from "../features/customers/useDeleteFeedback";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import StarRating from "./StarRating";
import Spinner from "../components/PageNotFound";
export default function ProductDetails({ role = "customer" }) {
  const { productId } = useParams();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const {
    data: product,
    isPending: isProductPending,
    error,
  } = useQuery({
    queryKey: ["product", productId],
    queryFn: () => getProductById(productId),
    enabled: !!productId,
  });

  const { data: vendorEmail, isLoading: isVendorEmailLoading } = useQuery({
    queryKey: ["vendorEmail", product?.vendor_id],
    queryFn: () => getVendorEmailById(product?.vendor_id),
    enabled: !!product?.vendor_id,
  });

  const {
    data: feedbackList,
    isLoading: isFeedbackLoading,
    error: feedbackError,
  } = useQuery({
    queryKey: ["feedback", productId],
    queryFn: () => getProductFeedback(productId),
  });

  const [rating, setRating] = useState(null);
  const [comment, setComment] = useState("");

  const { mutate: submitFeedback, isPending } = useSubmitFeedback();
  const { mutate: updateFeedback } = useUpdateFeedback();
  const { mutate: deleteFeedbackFn } = useDeleteFeedback();

  const id = useSelector((store) => store.auth.user.id);
  const hasUserFeedback = feedbackList?.some((fb) => fb.user_id === id);
  const userFeedback = feedbackList?.find((fb) => fb.user_id === id);
  const otherFeedback = feedbackList?.filter((fb) => fb.user_id !== id);
  const sortedFeedback = userFeedback
    ? [userFeedback, ...(otherFeedback || [])]
    : feedbackList;
  const [editingId, setEditingId] = useState(null);
  const [editRating, setEditRating] = useState(null);
  const [editComment, setEditComment] = useState("");

  const handleSubmitFeedback = () => {
    if (!rating || rating < 1 || rating > 5) {
      toast.error("Please provide a valid rating between 1 and 5.");
      return;
    }
    if (!comment.trim()) {
      toast.error("Comment cannot be empty.");
      return;
    }
    submitFeedback(
      { userId: id, productId, rating, comment },
      {
        onSuccess: () => {
          toast.success("Feedback submitted!");
          setRating(null);
          setComment("");
          queryClient.invalidateQueries(["feedback", productId]);
        },
        onError: () => {
          toast.error("Failed to submit feedback.");
        },
      }
    );
  };

  const handleUpdate = (feedbackId) => {
    if (!editRating || !editComment.trim()) {
      toast.error("Please enter rating and comment.");
      return;
    }
    updateFeedback(
      { feedbackId, rating: editRating, comment: editComment },
      {
        onSuccess: () => {
          toast.success("Feedback updated!");
          setEditingId(null);
          queryClient.invalidateQueries(["feedback", productId]);
        },
      }
    );
  };

  const handleDelete = (feedbackId) => {
    if (window.confirm("Are you sure you want to delete your feedback?")) {
      deleteFeedbackFn(feedbackId, {
        onSuccess: () => {
          toast.success("Feedback deleted.");
          queryClient.invalidateQueries(["feedback", productId]);
        },
      });
    }
  };

  if (isProductPending) return <Spinner />;

  if (error)
    return (
      <p className="p-4 text-center text-red-600 font-semibold">
        Failed to load product.
      </p>
    );

  const { finalPrice, hasDiscount, originalPrice, discountPercent } =
    getDiscountedPrice(product);

  return (
    <div className="max-w-3xl mx-auto bg-blue-600 text-yellow-300 rounded-xl shadow-lg p-8 mt-10">
      <h2 className="text-3xl font-extrabold mb-6 text-yellow-300">
        {product.name}
      </h2>
      {isVendorEmailLoading ? (
        <p className="text-yellow-200">Loading vendor email...</p>
      ) : (
        <h3 className="mb-10 italic text-yellow-200">
          Product By: {vendorEmail.email}
        </h3>
      )}

      <div className="bg-blue-100 rounded-lg p-2 mb-6 shadow">
        <img
          src={product.image_url}
          alt={product.name}
          className="w-full h-72 object-contain rounded-md"
        />
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6 text-lg">
        <p className="font-semibold">
          Price:{" "}
          {hasDiscount ? (
            <>
              <span className="line-through text-yellow-200 mr-3">
                ${originalPrice}
              </span>
              <span className="font-bold text-yellow-50">${finalPrice}</span>
              <span className="ml-3 font-semibold text-green-100">
                ({discountPercent}% OFF)
              </span>
            </>
          ) : (
            <span className="text-yellow-50">${finalPrice}</span>
          )}
        </p>

        <p className="font-semibold">
          Category:{" "}
          <span className="font-medium text-yellow-200">
            {product.category}
          </span>
        </p>
      </div>

      <p className="mb-8 whitespace-pre-line">{product.description}</p>

      {role === "customer" && hasUserFeedback && (
        <p className="mb-8 text-2xl font-semibold text-green-200">
          You have already submitted feedback for this product.
        </p>
      )}

      {role === "customer" && !hasUserFeedback && (
        <div className="mb-10 border-t pt-6">
          <h3 className="text-xl font-semibold mb-4 text-yellow-300">
            Leave Feedback
          </h3>

          <label className="block mb-1 font-medium">Rating (1–5)</label>
          <input
            type="number"
            min="1"
            max="5"
            value={rating || ""}
            onChange={(e) => setRating(Number(e.target.value))}
            className="w-full text-yellow-600 p-3 mb-5 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
            placeholder="Enter rating from 1 to 5"
          />

          <label className="block mb-1 font-medium">Comment</label>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="w-full p-3 mb-5 border border-yellow-300 text-yellow-600 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
            rows={5}
            placeholder="Write your feedback..."
          />

          <Button
            className="bg-yellow-500 hover:bg-yellow-600 text-white px-6 py-3 rounded-md font-semibold disabled:opacity-50"
            onClick={handleSubmitFeedback}
            disabled={isPending}
          >
            {isPending ? "Submitting..." : "Submit Feedback"}
          </Button>
        </div>
      )}

      <div className="border-t pt-6">
        <h3 className="text-2xl font-semibold mb-6">Customer Reviews</h3>

        {isFeedbackLoading && <Spinner />}

        {feedbackError && (
          <p className="font-semibold mb-6 text-red-600">
            Failed to load feedback.
          </p>
        )}

        {!isFeedbackLoading && sortedFeedback?.length === 0 && (
          <p className="mb-6">No reviews yet.</p>
        )}

        {sortedFeedback?.map((fb) => {
          const isUser = fb.user_id === id;
          const isEditing = editingId === fb.id;

          return (
            <div
              key={fb.id}
              className={`mb-6 p-5 rounded-lg shadow-md ${
                isUser ? "bg-green-50 border border-green-400" : "bg-gray-50"
              }`}
            >
              <div className="flex items-center mb-3">
                <img
                  src={fb.users?.avatar_url || "/default-avatar.png"}
                  alt={fb.users?.username || "Anonymous"}
                  className="w-12 h-12 rounded-full mr-4 object-cover border border-gray-300"
                />
                <div>
                  <p className="font-semibold text-2xl text-gray-900">
                    {fb.users?.username || "Anonymous"}
                  </p>
                  <p className="text-lg text-gray-700">
                    {fb.users?.email || "Anonymous"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {new Date(fb.created_at).toLocaleDateString()}
                  </p>
                </div>
              </div>

              {isEditing ? (
                <>
                  <input
                    type="number"
                    min="1"
                    max="5"
                    value={editRating}
                    onChange={(e) => setEditRating(Number(e.target.value))}
                    className="w-full p-3 mb-4 border border-yellow-300 rounded-md focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
                  />
                  <textarea
                    value={editComment}
                    onChange={(e) => setEditComment(e.target.value)}
                    className="w-full p-3 mb-4 border border-yellow-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-yellow-400 transition"
                    rows={4}
                  />
                  <div className="flex gap-3">
                    <Button
                      onClick={() => handleUpdate(fb.id)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded-md font-semibold"
                    >
                      Save
                    </Button>
                    <Button
                      onClick={() => setEditingId(null)}
                      className="bg-gray-400 hover:bg-gray-500 text-white px-5 py-2 rounded-md font-semibold"
                    >
                      Cancel
                    </Button>
                  </div>
                </>
              ) : (
                <>
                  <StarRating rating={fb.rating} />
                  <p className="mt-3 mb-3 whitespace-pre-line text-gray-800">
                    {fb.comment}
                  </p>
                  {isUser && (
                    <div className="flex gap-3">
                      <Button
                        className="bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded-md font-semibold"
                        onClick={() => {
                          setEditingId(fb.id);
                          setEditRating(fb.rating);
                          setEditComment(fb.comment);
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        className="bg-red-600 hover:bg-red-700 text-white px-5 py-2 rounded-md font-semibold"
                        onClick={() => handleDelete(fb.id)}
                      >
                        Delete
                      </Button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 flex justify-center">
        <Button
          onClick={() => navigate(-1)}
          className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 rounded-md font-semibold"
        >
          Back
        </Button>
      </div>
    </div>
  );
}
