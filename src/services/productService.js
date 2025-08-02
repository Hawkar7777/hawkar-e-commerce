// src/services/productService.js
import { supabase } from "./supabase";

export async function uploadProductImage(file) {
  // Check file and session
  if (!file) throw new Error("No file provided");

  const {
    data: { session },
    error: sessionError,
  } = await supabase.auth.getSession();

  if (!session || sessionError) {
    console.error("Auth session error", sessionError);
    throw new Error("User not authenticated");
  }

  // Create unique filename
  const fileExt = file.name.split(".").pop();
  const fileName = `${crypto.randomUUID()}.${fileExt}`;
  const filePath = `products/${fileName}`;

  // Upload to Supabase Storage
  const { error: uploadError } = await supabase.storage
    .from("product-images")
    .upload(filePath, file, {
      upsert: false,
      cacheControl: "3600",
      contentType: file.type || "image/jpeg",
    });

  if (uploadError) {
    console.error("Upload failed:", uploadError.message);
    throw uploadError;
  }

  // Get public URL
  const { data } = supabase.storage
    .from("product-images")
    .getPublicUrl(filePath);

  if (!data?.publicUrl) throw new Error("Failed to get public URL");

  return data.publicUrl;
}

// Insert product to DB
export async function createProduct(product) {
  const { error } = await supabase.from("products").insert([product]);
  if (error) throw error;
}

// Get products by vendor ID (can be used in Admin too)
export async function getProductsByVendor(vendorId) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("vendor_id", vendorId);

  if (error) throw new Error(error.message);
  return data;
}

export async function getProductById(id) {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("id", id)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// src/services/productService.js
export async function updateProduct(id, updatedData) {
  const { data, error } = await supabase
    .from("products")
    .update(updatedData)
    .eq("id", id)
    .select()
    .single();

  if (error) throw new Error(error.message);
  return data;
}

// Correct helper to extract path relative to the bucket root
function extractStoragePath(publicUrl) {
  const parts = publicUrl.split("/object/public/product-images/");
  return parts.length > 1 ? parts[1] : null;
}

export async function deleteProduct(id) {
  const { data: product, error: fetchError } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", id)
    .single();

  if (fetchError || !product) {
    console.error("❌ Error fetching product for deletion:", fetchError);
    throw new Error("Failed to fetch product data");
  }

  const storagePath = extractStoragePath(product.image_url);

  if (storagePath) {
    const { error: bucketError } = await supabase.storage
      .from("product-images")
      .remove([storagePath]);

    if (bucketError) {
      console.error("❌ Failed to delete image from bucket:", bucketError);
      throw new Error(
        "Failed to delete image from bucket. Product was NOT deleted."
      );
    }
  } else {
    console.warn("⚠️ Storage path is empty or invalid. Skipping image delete.");
  }

  const { error: deleteError } = await supabase
    .from("products")
    .delete()
    .eq("id", id);

  if (deleteError) {
    console.error("❌ Error deleting product row:", deleteError);
    throw new Error("Image deleted but failed to delete product from database");
  }

  return { success: true };
}

// Fetch all products for customer browsing
export async function getAllProducts() {
  const { data, error } = await supabase.from("products").select("*");

  if (error) throw new Error(error.message);
  return data;
}

export async function getVendorEmailById(vendorId) {
  const { data, error } = await supabase
    .from("users")
    .select("email")
    .eq("id", vendorId)
    .eq("role", "vendor")
    .single();

  if (error) throw error;
  return data; // { email: "vendor@example.com" }
}

export async function getCategories() {
  const { data, error } = await supabase
    .from("products")
    .select("category")
    .not("category", "is", null)
    .order("category", { ascending: true });

  if (error) throw new Error(error.message);

  // Extract unique categories sorted alphabetically
  const uniqueCategories = Array.from(
    new Set(data.map((p) => p.category))
  ).sort();

  return uniqueCategories;
}
