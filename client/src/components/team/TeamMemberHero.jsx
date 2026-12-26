import { Link } from "react-router";

import { ContactButtons } from "@/components/shared/ContactButtons";
import { PersonAvatar } from "@/components/shared/PersonAvatar";
import { RecordFact } from "@/components/shared/RecordFact";
import { RecordHero } from "@/components/shared/RecordHero";
import { RecordNumbers } from "@/components/shared/RecordNumbers";
import { StatusLabel } from "@/components/shared/StatusLabel";
import { TeamMemberDetailActions } from "@/components/team/TeamMemberDetailActions";
import { TeamMemberNextStep } from "@/components/team/TeamMemberNextStep";
import { getRoleName } from "@/utils/team/teamMemberDisplayUtils";
import { buildWorkloadNumbers, getMemberNextStep } from "@/utils/team/teamMemberWorkload";

// The top card of a team member: who they are, how to reach them, how much they work on and what to do next.
// projects and plans: only the work of now. tasks: undefined when they did not load
export function TeamMemberHero({ member, projects, plans, tasks, back, canManage, onAssignProjects, onEdit, onDeleted }) {
  const managedCount = projects.managedProjects.length;
  const projectCount = projects.assignments.length + managedCount;
  const planCount = plans.planAssignments.length + plans.roleAssignedPlans.length;
  const step = getMemberNextStep({ member, projectCount, planCount, tasks });

  // A number that opens a page is a link
  const numbers = buildWorkloadNumbers({
    memberId: member.id, projectCount, managedCount, planCount, tasks,
  }).map(({ href, ...number }) => ({
    ...number,
    value: href ? (
      <Link to={href} className="underline decoration-1 underline-offset-4 hover:decoration-2">
        {number.value}
      </Link>
    ) : (
      number.value
    ),
  }));

  return (
    <RecordHero
      back={back}
      picture={<PersonAvatar name={member.member_name} className="size-13 text-base" />}
      eyebrow={getRoleName(member.role)}
      title={member.member_name}
      facts={
        <RecordFact label="Status">
          <StatusLabel label={member.on_leave ? "On leave" : "Working"} isOn={!member.on_leave} />
        </RecordFact>
      }
      actions={<TeamMemberDetailActions member={member} onEdit={onEdit} onDeleted={onDeleted} />}
      nextStep={
        step ? (
          <TeamMemberNextStep step={step} canManage={canManage} onAct={member.role ? onAssignProjects : onEdit} />
        ) : null
      }
    >
      <ContactButtons phone={member.mobile_number} email={member.email} />
      {numbers.length > 0 ? <RecordNumbers numbers={numbers} /> : null}
    </RecordHero>
  );
}
