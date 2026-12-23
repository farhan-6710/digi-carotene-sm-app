import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { buildAuthUrl } from "@/utils/auth/authUrlParams";

// A question with a link to another form of the sign-in page, below the form. to: one of AUTH_FORM_TYPES
export function AuthSwitchLink({ question, label, to }) {
  return (
    <p className="text-center text-muted-foreground">
      {question}{" "}
      <Button asChild variant="link" size="inline">
        <Link to={buildAuthUrl(to)}>{label}</Link>
      </Button>
    </p>
  );
}
