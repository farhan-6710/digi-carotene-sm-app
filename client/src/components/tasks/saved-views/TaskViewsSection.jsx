import { Trash2 } from "lucide-react";

import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";

// One part of the saved views: a title and its views. onDelete: when these views may be deleted
export function TaskViewsSection({ title, views, onOpen, onDelete, children }) {
  return (
    <section className="space-y-2">
      <h3 className="text-xs font-semibold text-muted-foreground">{title}</h3>
      {children}
      <PagedList
        className="-mx-3"
        rows={views}
        renderRow={(view) => (
          <li key={view.id} className="flex items-center">
            <button
              type="button"
              className="min-w-0 flex-1 cursor-pointer rounded-md wrap-anywhere md:truncate px-3 py-2.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-primary"
              onClick={() => onOpen(view)}
            >
              {view.name}
              {view.shared && title === "Yours" ? <span className="text-muted-foreground"> · shared</span> : null}
            </button>
            {onDelete ? (
              <Button type="button" variant="ghost" size="icon-sm" className="touch-area relative" aria-label={`Delete the view ${view.name}`} onClick={() => onDelete(view)}>
                <Trash2 aria-hidden="true" />
              </Button>
            ) : null}
          </li>
        )}
      />
    </section>
  );
}
