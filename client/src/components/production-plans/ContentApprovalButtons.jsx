import { Check, X } from "lucide-react";

import { LoadingSpinner } from "@/components/shared/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { useUpdateContent } from "@/hooks/production-plans/useUpdateContent";
import { getOwnWaitingApprovals } from "@/utils/production-plans/contentStatus";

// "Reject" and "Approve" for whoever this content waits for. They answer for every role this person has on the plan
export function ContentApprovalButtons({ content, access, size }) {
  const update = useUpdateContent(content.id);
  const waiting = getOwnWaitingApprovals(content, access);
  if (!waiting.length) return null;

  const answer = (status) =>
    update.mutate({
      data: Object.fromEntries(waiting.map((name) => [name, status])),
      message: `"${content.item_name}" ${status}.`,
    });

  return (
    <div className="flex items-center gap-2">
      <Button type="button" variant="outline" size={size} disabled={update.isPending} onClick={() => answer("rejected")}>
        <X aria-hidden="true" />
        Reject
      </Button>
      <Button type="button" size={size} disabled={update.isPending} onClick={() => answer("approved")}>
        {update.isPending ? <LoadingSpinner size="sm" className="text-current" /> : <Check aria-hidden="true" />}
        Approve
      </Button>
    </div>
  );
}
