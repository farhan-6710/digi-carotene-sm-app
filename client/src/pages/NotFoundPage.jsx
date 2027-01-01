import { Link } from "react-router";

import { LogoPage } from "@/components/site/LogoPage";
import { MessageCard } from "@/components/site/MessageCard";
import { Button } from "@/components/ui/button";
import { usePageInfo } from "@/hooks/site/usePageInfo";

// The page for an address that does not exist
export function NotFoundPage() {
  usePageInfo("Page not found");

  return (
    <LogoPage>
      <MessageCard
        picture="page-not-found"
        title="Page not found"
        text="There is no page at this address. Maybe it has a typing mistake, or the page was moved."
      >
        <Button asChild variant="accent">
          <Link to="/">Go to the home page</Link>
        </Button>
      </MessageCard>
    </LogoPage>
  );
}
