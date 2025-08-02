import { useQuery } from "@tanstack/react-query";
import { getNotifications } from "../services/notificationService";

/**
 * React‑Query hook that returns a user’s notifications list.
 * Query key = ['notifications', userId]
 */
export default function useNotifications(userId) {
  return useQuery({
    enabled: Boolean(userId), // don’t run until we have an id
    queryKey: ["notifications", userId],
    queryFn: () => getNotifications(userId),
    staleTime: 0, // always refetch on invalidation
  });
}
