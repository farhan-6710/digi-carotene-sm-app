import { useId } from "react";
import { Trash2 } from "lucide-react";

import { FadeIn } from "@/components/shared/FadeIn";
import { SlidingTabIndicator } from "@/components/shared/SlidingTabIndicator";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";

// The posts on the Add posts page that will be saved together. A click opens one in the form
export function PostDraftsList({ drafts, activeId, disabled, onSelect, onRemove }) {
  const indicatorId = useId();

  return (
    <FadeIn as="aside" className="self-start raised-card p-3 lg:sticky lg:top-6">
      <h2 className="px-1 pb-2 section-title">{drafts.length} posts to save</h2>
      <ul className="space-y-1">
        {drafts.map((draft, index) => {
          const { year, month, day, time } = draft.form.toBePostedOn;
          const isActive = draft.id === activeId;
          return (
            <li key={draft.id} className={cn("relative isolate flex items-center rounded-md", !isActive && "hover:bg-muted")}>
              {isActive ? <SlidingTabIndicator id={indicatorId} className="bg-secondary" /> : null}
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(draft.id)}
                disabled={disabled}
                className="min-w-0 flex-1 cursor-pointer rounded-md px-3 py-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                <span className="block wrap-anywhere font-medium max-sm:line-clamp-2 sm:truncate">{draft.form.postTitle.trim() || "Post without a title"}</span>
                <span className="block text-xs text-muted-foreground">
                  {formatPostScheduleLabel(year, month, day, time || "no time")}
                </span>
              </button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                className="mr-1 text-muted-foreground"
                onClick={() => onRemove(draft)}
                disabled={disabled}
                aria-label={`Remove post ${index + 1}`}
              >
                <Trash2 aria-hidden="true" />
              </Button>
            </li>
          );
        })}
      </ul>
    </FadeIn>
  );
}
