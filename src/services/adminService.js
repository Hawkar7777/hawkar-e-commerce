import { supabase } from "./supabase";

export async function getVendors() {
  // Step 1: Get vendors with their products only
  const { data: vendors, error } = await supabase
    .from("users")
    .select(
      `
      id,
      username,
      email,
      role,
      products:products!vendor_id(id)
    `
    )
    .eq("role", "vendor");

  if (error) throw new Error("Failed to fetch vendors");

  // Step 2: Collect all product IDs from all vendors to fetch feedback in one go
  const allProductIds = vendors
    .flatMap((v) => v.products ?? [])
    .map((p) => p.id);

  // If no products, skip feedback fetching
  if (allProductIds.length === 0) {
    // Return vendors with 0 rating and productCount
    return vendors.map((vendor) => ({
      ...vendor,
      productCount: vendor.products.length,
      averageRating: "0.00",
    }));
  }

  // Step 3: Fetch all feedback for those product IDs
  const { data: feedbackData, error: feedbackError } = await supabase
    .from("feedback")
    .select("product_id, rating")
    .in("product_id", allProductIds);

  if (feedbackError) throw new Error("Failed to fetch feedback");

  // Step 4: Map product_id => array of ratings
  const ratingsMap = {};
  feedbackData.forEach(({ product_id, rating }) => {
    if (!ratingsMap[product_id]) ratingsMap[product_id] = [];
    ratingsMap[product_id].push(rating);
  });

  // Step 5: Calculate average rating per vendor based on their products
  return vendors.map((vendor) => {
    const productCount = vendor.products.length;

    // Collect all ratings for this vendor's products
    const allRatings = vendor.products.flatMap(
      (product) => ratingsMap[product.id] ?? []
    );

    const averageRating =
      allRatings.length > 0
        ? allRatings.reduce((a, b) => a + b, 0) / allRatings.length
        : 0;

    return {
      ...vendor,
      productCount,
      averageRating: averageRating.toFixed(2),
    };
  });
}

export async function getCustomers() {
  const { data, error } = await supabase
    .from("users")
    .select("*")
    .eq("role", "customer"); // Filter only customers

  if (error) throw new Error("Failed to fetch users");
  return data;
}

export async function updateUserRole({ userId, newRole }) {
  // 1. Delete feedback from this user
  const { error: feedbackError } = await supabase
    .from("feedback")
    .delete()
    .eq("user_id", userId);
  if (feedbackError) throw new Error("Failed to delete feedback");

  // 2. Get all order IDs of this user (to delete order_items)
  const { data: orders, error: ordersFetchError } = await supabase
    .from("orders")
    .select("id")
    .eq("user_id", userId);
  if (ordersFetchError) throw new Error("Failed to fetch user orders");

  const orderIds = orders.map((order) => order.id);

  // 3. Delete order_items linked to these orders
  if (orderIds.length > 0) {
    const { error: orderItemsError } = await supabase
      .from("order_items")
      .delete()
      .in("order_id", orderIds);
    if (orderItemsError) throw new Error("Failed to delete order items");
  }

  // 4. Delete orders from this user
  const { error: ordersDeleteError } = await supabase
    .from("orders")
    .delete()
    .eq("user_id", userId);
  if (ordersDeleteError) throw new Error("Failed to delete orders");

  // 5. Delete products where user is vendor
  const { error: productsError } = await supabase
    .from("products")
    .delete()
    .eq("vendor_id", userId);
  if (productsError) throw new Error("Failed to delete products");

  // 6. Finally, update the user role
  const { error: updateError } = await supabase
    .from("users")
    .update({ role: newRole })
    .eq("id", userId);
  if (updateError) throw new Error("Failed to update user role");
}

export async function deleteUser(userId) {
  const { error } = await supabase.from("users").delete().eq("id", userId);

  if (error) throw new Error("Failed to delete user");
}
export async function getAllProductsWithVendor() {
  // 1. Fetch products with vendor info
  const { data: products, error } = await supabase.from("products").select(`
    id,
    name,
    price,
    stock,
    vendor:vendor_id (id, username, email)
  `);

  if (error) throw new Error("Failed to fetch products");

  const productIds = products.map((p) => p.id);

  if (productIds.length === 0) return [];

  // 2. Fetch all feedback entries for those products
  const { data: feedbacks, error: feedbackError } = await supabase
    .from("feedback")
    .select("product_id, rating")
    .in("product_id", productIds);

  if (feedbackError) throw new Error("Failed to fetch product ratings");

  // 3. Map product_id => average rating
  const ratingsMap = {};
  feedbacks.forEach(({ product_id, rating }) => {
    if (!ratingsMap[product_id]) ratingsMap[product_id] = [];
    ratingsMap[product_id].push(rating);
  });

  // 4. Append average rating to each product
  return products.map((product) => {
    const ratings = ratingsMap[product.id] || [];
    const avg =
      ratings.length > 0
        ? (ratings.reduce((sum, r) => sum + r, 0) / ratings.length).toFixed(2)
        : "0.00";
    return { ...product, averageRating: avg };
  });
}
export async function getAllOrdersWithDetails() {
  const { data, error } = await supabase
    .from("orders")
    .select(
      `
      id,
      total_amount,
      status,
      created_at,
      shipping_address,
      phone,
      cancel_reason,
      user:user_id (
        id, username, email
      ),
      order_items (
        id,
        quantity,
        price,
        product:product_id (
          id,
          name,
          image_url,
          vendor:vendor_id ( id, username, email )
        )
      )
    `
    )
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data;
}

export async function updateOrderStatus(orderId, status, cancelReason = null) {
  const updates = { status };
  if (status === "cancelled") {
    updates.cancel_reason = cancelReason;
  } else {
    updates.cancel_reason = null;
  }
  const { error } = await supabase
    .from("orders")
    .update(updates)
    .eq("id", orderId);
  if (error) throw new Error(error.message);
}

export async function signUp(username, email, password, role = "admin") {
  // First, check if the username already exists
  const { data: existingUser, error: checkError } = await supabase
    .from("users")
    .select("id")
    .or(`username.eq.${username},email.eq.${email}`)
    .maybeSingle();

  if (existingUser) throw new Error("User already exist");
  if (checkError && checkError.code !== "PGRST116") throw checkError;

  // Create the auth user
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
  });
  if (error) throw error;

  const userId = data.user?.id;
  if (!userId) throw new Error("Signup failed. No user ID returned.");

  // Insert into custom users table
  const { error: insertError } = await supabase
    .from("users")
    .insert([{ id: userId, username, email, role }]);
  if (insertError) throw insertError;

  return data.user;
}
