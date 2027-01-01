import { useEffect } from "react";
import { useSearchParams } from "react-router";

import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";
import { usePageInfo } from "@/hooks/site/usePageInfo";
import { buildDesktopSignInLink } from "@/utils/auth/desktopSignInLink";
import { BRAND } from "@brand";

// Google returns here, in the browser, when someone signs in to the desktop app. Hands the code on to the app.
// Installed apps depend on this page
export function DesktopOAuthBridgePage() {
  usePageInfo("Sign in to the desktop app");
  const [searchParams] = useSearchParams();
  const code = searchParams.get("code");
  const link = code && buildDesktopSignInLink(code);

  // Open the app. The browser may ask first, or wait for a click on the button
  useEffect(() => {
    if (link) window.location.href = link;
  }, [link]);

  return (
    <LogoPage>
      {link ? (
        <MessageCard
          picture="all-caught-up"
          title={`Go back to ${BRAND.name}`}
          text="The desktop app finishes signing in. You can close this tab then."
        >
          <Button asChild variant="accent">
            <a href={link}>Open the desktop app</a>
          </Button>
        </MessageCard>
      ) : (
        <MessageCard
          role="alert"
          picture="link-not-valid"
          title="Signing in did not work"
          text="Close this tab, and try again in the desktop app."
        />
      )}
    </LogoPage>
  );
}
