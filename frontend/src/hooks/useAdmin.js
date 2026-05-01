import { useAuth } from "react-oidc-context";

export function useAdmin() {
  const auth = useAuth();

  // cognito:groups appears in the ID token profile claims
  const groups = auth.user?.profile?.["cognito:groups"] || [];
  const isAdmin = Array.isArray(groups)
    ? groups.includes("admin")
    : groups === "admin";

  return { isAdmin };
}