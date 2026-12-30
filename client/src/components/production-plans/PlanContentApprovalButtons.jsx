import { Check, MessageSquareWarning, X } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useUpdatePlanContent } from "@/hooks/production-plans/useUpdatePlanContent";
import { getOwnWaitingApprovals } from "@/utils/production-plans/planContentStatus";

// "Reject" and "Approve" for whoever this content waits for. A client reads "Ask for a change" instead of "Reject". They answer for every role this person has on the plan
export function PlanContentApprovalButtons({ content, access, size }) {
  const update = useUpdatePlanContent(content.id);
  const waiting = getOwnWaitingApprovals(content, access);
  if (!waiting.length) return null;

  const rejectedText = access.isClient ? `You asked for a change in "${content.item_name}".` : `"${content.item_name}" rejected.`;
  const RejectIcon = access.isClient ? MessageSquareWarning : X;

  const answer = (status) =>
    update.mutate({
      data: Object.fromEntries(waiting.map((name) => [name, status])),
      message: status === "rejected" ? rejectedText : `"${content.item_name}" approved.`,
    });

  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="outline" size={size} disabled={update.isPending} onClick={() => answer("rejected")}>
        {/* Without its icon on a phone, so that both buttons fit in one row */}
        <RejectIcon aria-hidden="true" className="max-sm:hidden" />
        {access.isClient ? "Ask for a change" : "Reject"}
      </Button>
      <Button type="button" size={size} disabled={update.isPending} onClick={() => answer("approved")}>
        {update.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Check aria-hidden="true" />}
        Approve
      </Button>
    </div>
  );
}
