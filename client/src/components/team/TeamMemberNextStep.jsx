import { Link } from "react-router";

import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { Button } from "@/components/ui/button";

// What to do next for a team member, with one button. It is the last row of the top card.
// step: made by getMemberNextStep. onAct: what the button does when the step opens no page, for those who manage the team
export function TeamMemberNextStep({ step, canManage, onAct }) {
  const button = step.to ? (
    <Button asChild variant="primary">
      <Link to={step.to}>{step.action}</Link>
    </Button>
  ) : (
    <Button type="button" variant="primary" onClick={onAct}>
      {step.action}
    </Button>
  );

  return <DetailNextStep button={step.to || canManage ? button : null}>{step.text}</DetailNextStep>;
}
