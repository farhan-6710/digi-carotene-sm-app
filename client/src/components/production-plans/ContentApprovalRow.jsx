import { StatusLabel } from "@/components/shared/StatusLabel";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { APPROVAL_STATUS_LABELS } from "@/constants/production-plans/approvals";
import { useUpdateContent } from "@/hooks/production-plans/useUpdateContent";
import { cn } from "@/lib/utils";

// One of the three approvals: who gives it and the answer, with a switch for those who may change it
export function ContentApprovalRow({ content, approval, personName, canChange }) {
  const update = useUpdateContent(content.id);
  const status = content[approval.name];
  const choices = Object.entries(APPROVAL_STATUS_LABELS).map(([id, label]) => ({
    id,
    label,
    disabled: update.isPending,
  }));

  const change = (next) => {
    if (next === status) return;
    update.mutate({
      data: { [approval.name]: next },
      message: `${approval.label} approval: ${APPROVAL_STATUS_LABELS[next].toLowerCase()}.`,
    });
  };

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 py-3">
      <div className="min-w-0">
        <p className="font-medium">{approval.label}</p>
        {personName ? <p className="text-xs text-muted-foreground">{personName}</p> : null}
      </div>
      {canChange ? (
        <ViewSwitch
          label={`${approval.label} approval`}
          items={choices}
          value={update.isPending ? update.variables.data[approval.name] : status}
          onChange={change}
          size="sm"
        />
      ) : (
        <StatusLabel
          label={APPROVAL_STATUS_LABELS[status]}
          isOn={status === "approved"}
          className={cn(status === "rejected" && "text-destructive")}
        />
      )}
    </li>
  );
}
