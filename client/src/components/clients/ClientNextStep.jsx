import { Link } from "react-router";

import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { Button } from "@/components/ui/button";
import { usePermission } from "@/hooks/shared/usePermission";

// What to do next for a client, with one button. It is the last row of the top card. step: made by getClientNextStep
export function ClientNextStep({ client, step, onEdit }) {
  const { can } = usePermission();
  const canOpen = step.to && (!step.permission || can(step.permission));
  const canEdit = !step.to && can("clients.update", client);

  const button = canOpen ? (
    <Button asChild variant="primary">
      <Link to={step.to}>{step.action}</Link>
    </Button>
  ) : (
    <Button type="button" variant="primary" onClick={onEdit}>
      {step.action}
    </Button>
  );

  return <DetailNextStep button={canOpen || canEdit ? button : null}>{step.text}</DetailNextStep>;
}
