import { useMutation } from "@tanstack/react-query";

import { AccessChoices } from "@/components/organisation/AccessChoices";
import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";
import { companyContact } from "@/constants/shared/companyContact";
import { useAuth } from "@/hooks/auth/useAuth";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { isPendingAccess } from "@/utils/auth/profile";
import { showToast } from "@/utils/shared/showToast";

// Shown to a signed-in user without a portal: nobody added their email yet, or their organisation is paused
export function UserPortalPage() {
  const { user, profile, signOut, refreshProfile } = useAuth();
  const isPaused = profile.is_organisation_paused;
  const title = isPaused ? "Your organisation is paused" : "Access pending";
  usePageInfo(title);

  // Load the profile again. PortalRoute then opens the portal once there is access
  const checkAccess = useMutation({
    mutationFn: () => refreshProfile({ throwOnError: true }),
    onSuccess: ({ data }) => {
      if (isPendingAccess(data)) showToast("info", "Not open yet. Try again later.");
    },
    onError: (error) => showToast("error", error.message),
  });

  const email = <span className="font-semibold wrap-anywhere text-foreground">{user?.email}</span>;
  const checkButton = (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      disabled={checkAccess.isPending}
      onClick={() => checkAccess.mutate()}
    >
      {checkAccess.isPending ? <LoadingSpinner size="sm" className="text-current" /> : null}
      Check again
    </Button>
  );

  return (
    <LogoPage>
      <MessageCard
        picture="access-pending"
        title={title}
        text={
          isPaused ? (
            <>You are signed in as {email}. Nobody can open the portal for now. Nothing is lost. Write to us to open it again.</>
          ) : (
            <>You are signed in as {email}, but no portal is open for this email yet.</>
          )
        }
      >
        {isPaused ? checkButton : <AccessChoices checkButton={checkButton} />}
        <Button type="button" variant={isPaused ? "outline" : "ghost"} onClick={() => void signOut()}>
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
