import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/auth/useAuth";

// Full page, shown when a signed-in user's profile did not load, so nobody knows yet what they may open
export function ProfileLoadError() {
  const { refreshProfile, signOut } = useAuth();

  return (
    <LogoPage>
      <MessageCard
        role="alert"
        picture="no-connection"
        title="Could not load your account"
        text="Check your connection and try again."
      >
        <Button type="button" variant="accent" onClick={() => void refreshProfile()}>
          Try again
        </Button>
        <Button type="button" variant="outline" onClick={() => void signOut()}>
          Sign out
        </Button>
      </MessageCard>
    </LogoPage>
  );
}
