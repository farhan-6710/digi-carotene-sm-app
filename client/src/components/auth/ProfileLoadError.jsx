import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";

// Full page, shown when a signed-in user's profile did not load, so nobody knows yet what they may open
export function ProfileLoadError() {
  const { refreshProfile, signOut } = useAuth();

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background px-6 text-foreground">
      <div role="alert" className="w-full max-w-md rounded-2xl border border-border bg-card p-6 text-center shadow-sm">
        <h1 className="text-lg font-semibold tracking-tight">Could not load your account</h1>
        <p className="mt-3 text-sm text-muted-foreground">Check your connection and try again.</p>
        <div className="mt-6 flex flex-col gap-2">
          <Button type="button" onClick={() => void refreshProfile()}>
            Try again
          </Button>
          <Button type="button" variant="outline" onClick={() => void signOut()}>
            Sign out
          </Button>
        </div>
      </div>
    </div>
  );
}
