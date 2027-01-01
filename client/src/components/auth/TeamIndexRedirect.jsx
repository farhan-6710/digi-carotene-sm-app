import { Redirect } from "@/components/auth/Redirect";
import { useAuth } from "@/hooks/auth/useAuth";

// `/team-portal` opens the first page that this role may open
export function TeamIndexRedirect() {
  const { homePath } = useAuth();
  return <Redirect to={homePath} />;
}
