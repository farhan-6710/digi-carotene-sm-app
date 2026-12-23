import { Link } from "react-router";

import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";

// The page for an address that does not exist
export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <Illustration name="page-not-found" />
      <h1 className="page-title">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        That address does not match a page in the portal.
      </p>
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
    </section>
  );
}
