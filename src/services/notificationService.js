import { supabase } from "./supabase";

/**
 * Insert a new notification row
 */
export async function createNotification({
  userId,
  title,
  message,
  orderId = null,
  productId = null,
}) {
  const { error } = await supabase.from("notifications").insert([
    {
      user_id: userId,
      title,
      message,
      order_id: orderId,
      product_id: productId,
    },
  ]);

  if (error) throw new Error("Failed to create notification");
}

/**
 * Get all notifications for a single user (latest first)
 */
export async function getNotifications(userId) {
  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function markNotificationAsRead(notificationId) {
  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("id", notificationId);

  if (error) throw new Error("Failed to mark notification as read");
}
