// src/services/authService.js
import { supabase } from "./supabase";

// Signup
export async function signUp(username, email, password, role = "customer") {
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

// Login
export async function signIn(email, password) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });
  if (error) throw error;

  const user = data.user;

  // Fetch the role from users table
  const { data: profile, error: profileError } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    throw new Error("User role not found.");
  }
  return { user, role: profile.role };
}

// Logout
export async function signOut() {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
}
