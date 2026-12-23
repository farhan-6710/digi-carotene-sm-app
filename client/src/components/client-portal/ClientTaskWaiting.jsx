import { FadeIn } from "@/components/shared/FadeIn";
import { useAuth } from "@/hooks/auth/useAuth";
import { isWaitingForClient } from "@/utils/client-portal/clientTasks";

// The orange box above a task that waits for the client: what the team needs, and where to answer
export function ClientTaskWaiting({ task, children }) {
  const { clientId } = useAuth();
  if (!isWaitingForClient(task, clientId)) return null;

  return (
    <FadeIn className="rounded-md border border-attention-line bg-attention-soft px-4 py-3">
      <p className="font-semibold text-attention-text">This waits for you</p>
      {task.waiting_note ? <p className="mt-1 whitespace-pre-wrap wrap-anywhere">{task.waiting_note}</p> : null}
      <p className="mt-1 text-muted-foreground">{children}</p>
    </FadeIn>
  );
}
