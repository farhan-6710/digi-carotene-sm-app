import { TeamNeedsAttentionList } from "@/features/team-dashboard/components/TeamNeedsAttentionList";
import type { TeamNeedsAttentionProps } from "@/features/team-dashboard/types/components";

export function TeamNeedsAttention({
  items,
  isLoading,
  error,
}: TeamNeedsAttentionProps) {
  return (
    <TeamNeedsAttentionList items={items} isLoading={isLoading} error={error} />
  );
}
