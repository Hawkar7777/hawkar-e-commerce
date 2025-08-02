// src/hooks/useUserProfile.js
import { useQuery } from "@tanstack/react-query";
import { supabase } from "../services/supabase";

export async function fetchUserProfile(userId) {
  const { data, error } = await supabase
    .from("users")
    .select("username, email, avatar_url, role, created_at")
    .eq("id", userId)
    .single();

  if (error) throw new Error(error.message);
  return data;
}

export default function useUserProfile(userId) {
  return useQuery({
    queryKey: ["userProfile", userId],
    queryFn: () => fetchUserProfile(userId),
    enabled: !!userId,
  });
}
