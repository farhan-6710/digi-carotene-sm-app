import { useMutation } from "@tanstack/react-query";

import { FullPageSpinner } from "@/components/shared/FullPageSpinner";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";
import { BRAND } from "@/constants/shared/brand";
import { companyContact } from "@/constants/shared/companyContact";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { isPendingAccess } from "@/utils/auth/profile";
import { showToast } from "@/utils/shared/showToast";

// Shown to a signed-in user who is not linked to the team or a client yet
export function UserPortalPage() {
  const { loading, user, signOut, refreshProfile } = useAuth();
  usePageInfo("Access pending");

  // Load the profile again. UserRoute then opens the portal once there is access
  const checkAccess = useMutation({
    mutationFn: () => refreshProfile({ throwOnError: true }),
    onSuccess: ({ data }) => {
      if (isPendingAccess(data)) showToast("info", "Not open yet. Try again later.");
    },
    onError: (error) => showToast("error", error.message),
  });

  if (loading) return <FullPageSpinner />;

  return (
    <LogoPage>
      <MessageCard
        picture="access-pending"
        title="Access pending"
        text={
          <>
            You are signed in as <span className="font-semibold wrap-anywhere text-foreground">{user?.email}</span>, but no
            portal is open for this email yet. Ask your contact at {BRAND.name} to add it.
          </>
        }
      >
        <Button type="button" disabled={checkAccess.isPending} onClick={() => checkAccess.mutate()}>
          {checkAccess.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
          Check again
        </Button>
        <Button type="button" variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </MessageCard>
      <p className="text-center text-muted-foreground">
        Questions?{" "}
        <Button asChild variant="link" size="inline">
          <a href={companyContact.emailHref}>{companyContact.email}</a>
        </Button>
      </p>
    </LogoPage>
  );
}
