import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Star } from "lucide-react";

import { Button } from "@/components/ui/button";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { cn } from "@/lib/utils";
import { updateLeadStar } from "@/services/leads/leadsService";
import { showToast } from "@/utils/shared/showToast";
import { stopRowClick } from "@/utils/shared/stopRowClick";

// The star of a lead, which only the person who sets it sees. In a table row a click does not open the row
export function LeadStarButton({ lead, variant, size }) {
  const queryClient = useQueryClient();

  // Save the star using the leads API. It stays pending until the leads are loaded again, so the star never jumps back
  const starMutation = useMutation({
    mutationFn: (isStarred) => updateLeadStar(lead.id, isStarred),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEYS.LEADS }),
    onError: (error) => showToast("error", error.message),
  });
  const isStarred = starMutation.isPending ? starMutation.variables : lead.stars.length > 0;

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      aria-label={`Star ${lead.name}`}
      title={isStarred ? "Remove star" : "Add star"}
      aria-pressed={isStarred}
      onClick={(event) => {
        stopRowClick(event);
        // Not disabled while it saves, because that would take the keyboard focus away
        if (!starMutation.isPending) starMutation.mutate(!isStarred);
      }}
    >
      <Star className={cn(isStarred ? "fill-primary text-primary" : "text-muted-foreground")} aria-hidden="true" />
    </Button>
  );
}
