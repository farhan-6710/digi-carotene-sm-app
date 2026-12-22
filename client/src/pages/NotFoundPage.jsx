import { Link } from "react-router";

import { Button } from "@/components/ui/button";

/** Unknown addresses (BUG-2). */
export function NotFoundPage() {
  return (
    <section className="mx-auto flex min-h-[60vh] max-w-lg flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-sm text-muted-foreground">
        That address does not match a page in the portal.
      </p>
      <Button asChild>
        <Link to="/">Go home</Link>
      </Button>
    </section>
  );
}
