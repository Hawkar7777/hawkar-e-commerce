// src/hooks/useUser.js
import { useEffect, useState } from "react";
import { supabase } from "../services/supabase";

export function useUser() {
  const [user, setUser] = useState(null);
  const [isLoading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      setUser(data?.user || null);
      setLoading(false);
    });
  }, []);

  return { user, isLoading };
}
