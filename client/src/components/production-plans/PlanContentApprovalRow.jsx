import { StatusLabel } from "@/components/shared/StatusLabel";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { APPROVAL_STATUS_LABELS, CLIENT_APPROVAL_STATUS_LABELS } from "@/constants/production-plans/approvals";
import { useUpdatePlanContent } from "@/hooks/production-plans/useUpdatePlanContent";
import { cn } from "@/lib/utils";

// One of the three approvals: who gives it, and below that the answer, or a switch for those who may change it.
// isClient: with the words for a client
export function PlanContentApprovalRow({ content, approval, personName, canChange, isClient }) {
  const update = useUpdatePlanContent(content.id);
  const status = content[approval.name];
  const labels = isClient ? CLIENT_APPROVAL_STATUS_LABELS : APPROVAL_STATUS_LABELS;
  const choices = Object.entries(labels).map(([id, label]) => ({
    id,
    label,
    disabled: update.isPending,
  }));

  const change = (next) => {
    if (next === status) return;
    update.mutate({
      data: { [approval.name]: next },
      message: `${approval.label} approval: ${labels[next].toLowerCase()}.`,
    });
  };

  return (
    <li className="space-y-2 py-3">
      <p>
        <span className="font-semibold">{approval.label}</span>
        {personName ? <span className="text-muted-foreground"> · {personName}</span> : null}
      </p>
      {canChange ? (
        <ViewSwitch
          label={`${approval.label} approval`}
          items={choices}
          value={update.isPending ? update.variables.data[approval.name] : status}
          onChange={change}
        />
      ) : (
        <StatusLabel
          label={labels[status]}
          isOn={status === "approved"}
          className={cn(status === "rejected" && !isClient && "text-destructive")}
        />
      )}
    </li>
  );
}
