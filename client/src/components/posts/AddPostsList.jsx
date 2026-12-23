import { Plus, Trash2 } from "lucide-react";

import { formatPostScheduleLabel } from "@/utils/posts/postScheduleUtils";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

// The posts that will be added, one per day. A click opens one in the form
export function AddPostsList({
  drafts,
  activeId,
  disabled = false,
  onSelect,
  onAdd,
  onRemove,
}) {
  return (
    <div className="flex h-full min-h-0 flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Posts
        </p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="rounded-full"
          onClick={onAdd}
          disabled={disabled}
        >
          <Plus className="size-3.5" aria-hidden="true" />
          Add post
        </Button>
      </div>

      <div className="min-h-0 flex-1 space-y-1.5 overflow-y-auto">
        {drafts.map((draft, index) => {
          const { year, month, day, time } = draft.form.toBePostedOn;
          const title = draft.form.postTitle.trim() || "Untitled post";
          const isActive = draft.id === activeId;

          return (
            <div
              key={draft.id}
              className={cn(
                "flex items-stretch gap-1 rounded-xl border transition",
                isActive
                  ? "border-primary bg-primary/10"
                  : "border-border bg-card hover:bg-muted/40",
              )}
            >
              <button
                type="button"
                onClick={() => onSelect(draft.id)}
                disabled={disabled}
                className="min-w-0 flex-1 px-3 py-2.5 text-left"
              >
                <span className="block truncate text-sm font-medium text-foreground">
                  {title}
                </span>
                <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                  {formatPostScheduleLabel(year, month, day, time || "—")}
                </span>
              </button>

              {drafts.length > 1 ? (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="m-1 size-8 shrink-0 rounded-lg text-muted-foreground"
                  onClick={() => onRemove(draft)}
                  disabled={disabled}
                  aria-label={`Remove post ${index + 1}`}
                >
                  <Trash2 className="size-3.5" aria-hidden="true" />
                </Button>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}
