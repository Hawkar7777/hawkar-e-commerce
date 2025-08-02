// hooks/useSubmitFeedback.js
import { useMutation } from "@tanstack/react-query";
import { submitFeedback } from "../../services/feedbackService";
import { toast } from "react-toastify";

export function useSubmitFeedback() {
  return useMutation({
    mutationFn: submitFeedback,
    onError: (error) => {
      toast.error(error.message || "Something went wrong.");
    },
  });
}
