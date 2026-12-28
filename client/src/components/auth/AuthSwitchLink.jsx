import { Link, useSearchParams } from "react-router";

import { Button } from "@/components/ui/button";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

// A question with a link to another form of the sign-in page, below the form. to: one of AUTH_FORM_TYPES.
// next: the page to open after signing in, else the one that was asked for before
export function AuthSwitchLink({ question, label, to, next }) {
  const [searchParams] = useSearchParams();

  return (
    <p className="text-center text-muted-foreground">
      {question}{" "}
      <Button asChild variant="link" size="inline">
        <Link to={buildAuthUrl(to, next ?? searchParams.get("next"))}>{label}</Link>
      </Button>
    </p>
  );
}
