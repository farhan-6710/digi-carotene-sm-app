import { Link } from "react-router";

import { Button } from "@/components/ui/button";

// What to do next for a team member, with one button. It is the last row of the top card.
// step: made by getMemberNextStep. onAct: what the button does when the step opens no page, for those who manage the team
export function TeamMemberNextStep({ step, canManage, onAct }) {
  return (
    <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-medium wrap-anywhere">{step.text}</p>
      </div>
      {step.to ? (
        <Button asChild variant="accent">
          <Link to={step.to}>{step.action}</Link>
        </Button>
      ) : null}
      {!step.to && canManage ? (
        <Button type="button" variant="accent" onClick={onAct}>
          {step.action}
        </Button>
      ) : null}
    </section>
  );
}
