import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { CREATE_ORGANISATION_PATH } from "@/constants/routes/authRoutes";

const BOX_CLASS = "space-y-3 rounded-md border bg-background p-4";

// The two ways to a portal: create an organisation, or wait until someone adds this email.
// checkButton: loads the access again
export function AccessChoices({ checkButton }) {
  return (
    <>
      <section className={BOX_CLASS}>
        <h2 className="font-semibold">You run an agency</h2>
        <p className="text-pretty text-muted-foreground">Create an organisation for your team and clients.</p>
        <Button asChild variant="accent" className="w-full">
          <Link to={CREATE_ORGANISATION_PATH}>Create organisation</Link>
        </Button>
      </section>
      <section className={BOX_CLASS}>
        <h2 className="font-semibold">You work for or with an agency</h2>
        <p className="text-pretty text-muted-foreground">Ask your contact there to add exactly this email. Then check again.</p>
        {checkButton}
      </section>
    </>
  );
}
