import { Navigate } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";

// `/team-portal` opens the first page that this role may open
export function TeamIndexRedirect() {
  const { homePath } = useAuth();
  return <Navigate to={homePath} replace />;
}
