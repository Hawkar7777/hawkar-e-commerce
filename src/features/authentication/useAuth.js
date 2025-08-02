import { useMutation, useQueryClient } from "@tanstack/react-query";
import { signIn, signUp, signOut } from "../../services/authService";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { setUser } from "./authSlice";
import { useDispatch } from "react-redux";
/* eslint-disable */
export function useSignup() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: async ({ username, email, password, role }) => {
      // Only allow 'customer' or 'vendor'
      if (role !== "customer" && role !== "vendor") {
        throw new Error("Invalid role. Only customers or vendors can sign up.");
      }

      return await signUp(username, email, password, role);
    },
    onSuccess: () => {
      toast.success("Signup successful! Check your email.");
      navigate("/login");
    },
    onError: (err) => {
      toast.error(err.message);
    },
  });
}

export function useLogin() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  return useMutation({
    mutationFn: ({ email, password }) => signIn(email, password),
    onSuccess: ({ user, role }) => {
      toast.success("Logged in successfully!");

      dispatch(setUser({ user, role }));

      if (role === "vendor") navigate("/vendor/dashboard");
      else if (role === "customer") navigate("/shop");
      else if (role === "admin") navigate("/admin/dashboard");
      else navigate("/");
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useLogout() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Logged out.");
    },
    onError: (err) => toast.error(err.message),
  });
}
