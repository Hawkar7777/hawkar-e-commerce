import { supabase } from "./supabase";
import { getProductById } from "./productService";
import { createNotification } from "./notificationService";

export async function getProductRatings() {
  const { data, error } = await supabase
    .from("feedback")
    .select("product_id, rating", { count: "exact" });

  if (error) throw error;

  const ratingsMap = {};

  if (!data) return ratingsMap;

  data.forEach(({ product_id, rating }) => {
    if (!ratingsMap[product_id]) {
      ratingsMap[product_id] = { sumRating: 0, count: 0 };
    }
    ratingsMap[product_id].sumRating += rating;
    ratingsMap[product_id].count += 1;
  });

  Object.keys(ratingsMap).forEach((productId) => {
    const entry = ratingsMap[productId];
    ratingsMap[productId] = {
      averageRating: +(entry.sumRating / entry.count).toFixed(2),
      reviewCount: entry.count,
    };
  });

  return ratingsMap;
}

// ✅ SUBMIT feedback and notify vendor
export async function submitFeedback({ userId, productId, rating, comment }) {
  if (!rating || rating < 1 || rating > 5) {
    throw new Error("Rating must be between 1 and 5");
  }

  const { data, error } = await supabase.from("feedback").insert([
    {
      user_id: userId,
      product_id: productId,
      rating,
      comment: comment || null,
    },
  ]);

  if (error) {
    if (error.code === "23505") {
      throw new Error("You already submitted feedback for this product.");
    }
    throw error;
  }

  // 🎯 Notify vendor
  const product = await getProductById(productId);

  if (product?.vendor_id) {
    await createNotification({
      userId: product.vendor_id,
      title: "New Product Feedback",
      message: `A customer left feedback on "${product.name}".`,
      productId: productId,
    });
  }

  return data;
}

// ✅ GET feedback list
export async function getProductFeedback(productId) {
  const { data, error } = await supabase
    .from("feedback")
    .select(
      `
      id,
      rating,
      comment,
      created_at,
      user_id,
      users (
        id,
        username,
        email,
        avatar_url
      )
    `
    )
    .eq("product_id", productId)
    .order("created_at", { ascending: false });

  if (error) throw error;

  return data;
}

// ✅ UPDATE feedback
export async function updateFeedback(feedbackId, { rating, comment }) {
  const { data, error } = await supabase
    .from("feedback")
    .update({ rating, comment })
    .eq("id", feedbackId);

  if (error) throw error;
  return data;
}

// ✅ DELETE feedback
export async function deleteFeedback(feedbackId) {
  const { error } = await supabase
    .from("feedback")
    .delete()
    .eq("id", feedbackId);

  if (error) throw error;
}
