import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router";

import { useAuth } from "@/hooks/auth/useAuth";
import { BRAND } from "@/constants/shared/brand";
import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { Illustration } from "@/components/shared/Illustration";
import { Button } from "@/components/ui/button";
import { showToast } from "@/utils/shared/showToast";

// Shown to a signed-in user who is not linked to the team or a client yet
export function UserPortalPage() {
  const { loading, signOut, refreshProfile } = useAuth();

  // Load the profile again. UserRoute then opens the portal once there is access
  const refreshMutation = useMutation({
    mutationFn: () => refreshProfile({ throwOnError: true }),
    onError: (error) => showToast("error", error.message),
  });

  if (loading) {
    return <FullPageSpinner />;
  }

  return (
    <div className="flex min-h-dvh flex-col bg-background text-foreground">
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
        <div className="mb-8 text-center">
          <Link
            to="/"
            className="text-3xl font-semibold text-muted-foreground transition hover:text-foreground"
          >
            {BRAND.name}
          </Link>
        </div>

        <div className="raised-card p-6 text-center">
          <Illustration name="access-pending" />
          <h1 className="mt-3 page-title">Access pending</h1>
          <p className="mt-3 text-sm text-muted-foreground">
            Your account is active, but portal access has not been configured yet.
            Please contact {BRAND.name} to have team or client portal access
            assigned to your email.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Once access is granted, refresh this page and you will be redirected
            automatically.
          </p>

          <div className="mt-6 flex flex-col gap-2">
            <Button
              type="button"
              variant="outline"
              disabled={refreshMutation.isPending}
              onClick={() => refreshMutation.mutate()}
            >
              Refresh access
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => void signOut()}
            >
              Sign out
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
