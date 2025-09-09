import { useQuery } from "@tanstack/react-query";

export function useAuth() {
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    retry: false,
    throwOnError: false,
  });

  // If we get a 401, we're not authenticated but it's not an error state
  const isActuallyLoading = isLoading && !error;

  return {
    user,
    isLoading: isActuallyLoading,
    isAuthenticated: !!user,
  };
}