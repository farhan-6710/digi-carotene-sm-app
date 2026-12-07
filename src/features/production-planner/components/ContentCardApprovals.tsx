import { ContentApprovalField } from "@/features/production-planner/components/ContentApprovalField";
import type { ContentCardApprovalsProps } from "@/features/production-planner/types/contentCard";

/** Manager, shoot incharge and client approvals side by side. */
export function ContentCardApprovals({
  values,
  isSaving,
  canEditManagerApproval,
  canEditShootInchargeApproval,
  canEditClientApproval,
  onApprovalChange,
}: ContentCardApprovalsProps) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <ContentApprovalField
        label="Manager/Admin"
        status={values.managerApproval}
        canChange={canEditManagerApproval}
        disabled={isSaving}
        onChange={(status) => onApprovalChange("managerApproval", status)}
      />
      <ContentApprovalField
        label="Shoot Incharge"
        status={values.shootInchargeApproval}
        canChange={canEditShootInchargeApproval}
        disabled={isSaving}
        onChange={(status) => onApprovalChange("shootInchargeApproval", status)}
      />
      <ContentApprovalField
        label="Client"
        status={values.clientApproval}
        canChange={canEditClientApproval}
        disabled={isSaving}
        onChange={(status) => onApprovalChange("clientApproval", status)}
      />
    </div>
  );
}
