import { Link } from "react-router";

import { ContactButtons } from "@/components/shared/ContactButtons";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { DetailFact } from "@/components/shared/DetailFact";
import { DetailHero } from "@/components/shared/DetailHero";
import { DetailNextStep } from "@/components/shared/DetailNextStep";
import { DetailNumbers } from "@/components/shared/DetailNumbers";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TeamMemberDetailActions } from "@/components/team/TeamMemberDetailActions";
import { Button } from "@/components/ui/button";
import { getRoleName } from "@/utils/team/teamMemberNames";
import { buildWorkloadNumbers, getMemberNextStep } from "@/utils/team/teamMemberWorkload";

// What to do next for a team member, with one button. It is the last row of the top card.
// step: made by getMemberNextStep. onAct: what the button does when the step opens no page, for those who manage the team
function TeamMemberNextStep({ step, canManage, onAct }) {
  const button = step.to ? (
    <Button asChild variant="accent">
      <Link to={step.to}>{step.action}</Link>
    </Button>
  ) : (
    <Button type="button" variant="accent" onClick={onAct}>
      {step.action}
    </Button>
  );

  return <DetailNextStep button={step.to || canManage ? button : null}>{step.text}</DetailNextStep>;
}

// The top card of a team member: who they are, how to reach them, how much they work on and what to do next.
// projects and plans: only the work of now. tasks: undefined when they did not load
export function TeamMemberHero({ member, projects, plans, tasks, back, canManage, onAssignProjects, onEdit, onDeleted }) {
  const managedCount = projects.managedProjects.length;
  const projectCount = projects.assignments.length + managedCount;
  const planCount = plans.planAssignments.length + plans.roleAssignedPlans.length;
  const step = getMemberNextStep({ member, projectCount, planCount, tasks });

  const numbers = buildWorkloadNumbers({
    memberId: member.id, projectCount, managedCount, planCount, tasks,
  });

  return (
    <DetailHero
      back={back}
      picture={<PersonAvatar name={member.member_name} className="size-13 text-base" />}
      eyebrow={getRoleName(member.role)}
      title={member.member_name}
      facts={
        <DetailFact label="Status">
          <StatusLabel label={member.on_leave ? "On leave" : "Working"} isOn={!member.on_leave} />
        </DetailFact>
      }
      actions={<TeamMemberDetailActions member={member} onEdit={onEdit} onDeleted={onDeleted} />}
      nextStep={
        step ? (
          <TeamMemberNextStep step={step} canManage={canManage} onAct={member.role ? onAssignProjects : onEdit} />
        ) : null
      }
    >
      <ContactButtons phone={member.mobile_number} email={member.email} />
      {numbers.length > 0 ? <DetailNumbers numbers={numbers} /> : null}
    </DetailHero>
  );
}
