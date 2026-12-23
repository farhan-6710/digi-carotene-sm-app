import { AssistantLogo } from "@/components/assistant/AssistantLogo";

// The small picture of Pulse next to its answers
export function AssistantAvatar() {
  return (
    <span className="grid size-8 shrink-0 place-items-center rounded-full border border-border bg-card text-primary shadow-xs">
      <AssistantLogo className="size-4.5" />
    </span>
  );
}
