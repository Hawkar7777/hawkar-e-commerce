import { useMutation } from "@tanstack/react-query";
import { updateFeedback } from "../../services/feedbackService";
import { toast } from "react-toastify";

export function useUpdateFeedback() {
  return useMutation({
    mutationFn: ({ feedbackId, rating, comment }) =>
      updateFeedback(feedbackId, { rating, comment }),
    onError: () => toast.error("Failed to update feedback."),
  });
}
