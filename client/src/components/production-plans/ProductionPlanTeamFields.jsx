import { ProjectFormGroup } from "@/components/projects/ProjectFormGroup";
import { ComboBox } from "@/components/shared/ComboBox";
import { FIELD_LABEL_CLASS } from "@/constants/shared/formStyles";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { usePickerOptions } from "@/hooks/shared/usePickerOptions";
import { fetchTeamMembers } from "@/services/team/teamMembersService";
import { mergeOptionsByValue } from "@/utils/shared/mergeOptionsByValue";

const FIELDS = [
  { field: "managerId", label: "Manager *", placeholder: "Select manager", savedPerson: "manager" },
  {
    field: "shootInchargeId",
    label: "Shoot incharge *",
    placeholder: "Select shoot incharge",
    savedPerson: "shoot_incharge",
  },
];

const toOption = (member) => ({ value: member.id, label: member.member_name });

// The manager and the shoot incharge in the form of a production plan
export function ProductionPlanTeamFields({ plan, form, onFieldChange, disabled }) {
  // Fetch the team members to pick from
  const members = usePickerOptions(QUERY_KEYS.TEAM_MEMBERS, fetchTeamMembers);

  return (
    <ProjectFormGroup title="Team" description="The manager and the shoot incharge both approve every content.">
      {FIELDS.map(({ field, label, placeholder, savedPerson }) => {
        // The saved person has a name here before the list is loaded
        const saved = plan?.[savedPerson];
        return (
          <label key={field} className={FIELD_LABEL_CLASS}>
            {label}
            <div className="mt-2">
              <ComboBox
                value={form[field]}
                onChange={(memberId) => onFieldChange(field, memberId)}
                options={mergeOptionsByValue(saved ? [toOption(saved)] : [], members.items.map(toOption))}
                isLoading={members.isLoading}
                onOpenChange={members.onOpenChange}
                placeholder={placeholder}
                listTitle="Team members"
                emptyMessage="No team members found."
                disabled={disabled}
              />
            </div>
          </label>
        );
      })}
    </ProjectFormGroup>
  );
}
