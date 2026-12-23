import { LogIn } from "lucide-react";
import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

// The way into the portals. The sign-in page sends someone who is signed in straight on
export function PortalButton({ className }) {
  const { user } = useAuth();

  return (
    <Button asChild variant="outline" className={className}>
      <Link to={buildAuthUrl()}>
        <LogIn aria-hidden="true" />
        {user ? "Open portal" : "Sign in"}
      </Link>
    </Button>
  );
}
