import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";

// Shown when a page breaks, or did not load because a new version of the app is out. The console has the error
export function RouteErrorPage() {
  return (
    <LogoPage>
      <MessageCard
        role="alert"
        picture="something-went-wrong"
        title="This page did not open"
        text="Load it again. If that does not help, tell the person who looks after the app."
      >
        <Button type="button" variant="accent" onClick={() => window.location.reload()}>
          Load again
        </Button>
      </MessageCard>
    </LogoPage>
  );
}
