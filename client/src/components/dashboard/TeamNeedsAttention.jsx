import { TeamNeedsAttentionList } from "@/components/dashboard/TeamNeedsAttentionList";

export function TeamNeedsAttention({
  items,
  isLoading,
  error,
}) {
  return (
    <TeamNeedsAttentionList items={items} isLoading={isLoading} error={error} />
  );
}
