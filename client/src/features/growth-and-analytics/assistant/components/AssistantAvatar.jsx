import { AssistantMark } from "@/features/growth-and-analytics/assistant/components/AssistantMark";

export function AssistantAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-card text-primary shadow-xs">
      <AssistantMark className="size-4.5" />
    </span>
  );
}
