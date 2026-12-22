import { TeamNeedsAttentionList } from "@/features/team-dashboard/components/TeamNeedsAttentionList";

export function TeamNeedsAttention({
  items,
  isLoading,
  error,
}) {
  return (
    <TeamNeedsAttentionList items={items} isLoading={isLoading} error={error} />
  );
}
