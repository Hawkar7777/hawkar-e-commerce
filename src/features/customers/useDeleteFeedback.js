import { useMutation } from "@tanstack/react-query";
import { deleteFeedback } from "../../services/feedbackService";
import { toast } from "react-toastify";

export function useDeleteFeedback() {
  return useMutation({
    mutationFn: deleteFeedback,
    onError: () => toast.error("Failed to delete feedback."),
  });
}
