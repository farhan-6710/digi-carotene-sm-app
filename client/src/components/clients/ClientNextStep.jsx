import { Link } from "react-router";

import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/shared/usePermission";

// What to do next for a client, with one button. It is the last row of the top card. step: made by getClientNextStep
export function ClientNextStep({ client, step, onEdit }) {
  const { can } = usePermission();
  const canOpen = step.to && (!step.permission || can(step.permission));

  return (
    <section aria-label="Next step" className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
      <div className="min-w-0 flex-1 basis-60">
        <h2 className="text-xs text-muted-foreground">Next step</h2>
        <p className="mt-0.5 font-medium wrap-anywhere">{step.text}</p>
      </div>
      {canOpen ? (
        <Button asChild variant="accent">
          <Link to={step.to}>{step.action}</Link>
        </Button>
      ) : null}
      {!step.to && can("clients.update", client) ? (
        <Button type="button" variant="accent" onClick={onEdit}>
          {step.action}
        </Button>
      ) : null}
    </section>
  );
}
