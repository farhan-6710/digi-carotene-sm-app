import { STATUS_LABEL } from "@/features/growth-and-analytics/assistant/constants/assistantStatus";
import type { AssistantStatus } from "@/features/growth-and-analytics/assistant/types/components";
import { SheetDescription } from "@/shared/ui/sheet";

export function AssistantStatusLine({
  status,
  detail,
}: {
  status: AssistantStatus;
  detail: string | null;
}) {
  const label =
    detail && status !== "idle" ? detail : STATUS_LABEL[status];
  return (
    <SheetDescription className="mt-0.5 flex items-center gap-2 text-xs">
      <span className="relative flex size-2" aria-hidden="true">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-primary opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-primary" />
      </span>
      <span aria-live="polite">{label}</span>
    </SheetDescription>
  );
}
