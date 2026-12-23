import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";

// Shown when a page breaks, or did not load because a new version of the app is out. The console has the error
export function RouteErrorPage() {
  return (
    <section
      role="alert"
      className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center gap-4 px-6 text-center"
    >
      <Illustration name="something-went-wrong" />
      <h1 className="page-title">This page did not open</h1>
      <p className="text-sm text-muted-foreground">
        Refresh the page to try again. If it happens again, tell the person who looks after the app.
      </p>
      <Button type="button" onClick={() => window.location.reload()}>
        Refresh page
      </Button>
    </section>
  );
}
