import { X } from "lucide-react";
import { useCallback } from "react";

import { LightboxArrows } from "@/components/production-plans/LightboxArrows";
import { ProductionPlanContentCard } from "@/components/production-plans/ProductionPlanContentCard";
import { useLightboxCarousel } from "@/hooks/production-plans/useLightboxCarousel";
import { useProductionPlanLightbox } from "@/hooks/production-plans/useProductionPlanLightbox";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";

// Content cards at full screen, one at a time, with arrows between them
export function ProductionPlanContentLightbox() {
  const { items, activeIndex, isOpen, close, actions } = useProductionPlanLightbox();
  const { emblaRef, selectedIndex, scrollPrev, scrollNext } = useLightboxCarousel(isOpen, activeIndex);

  const handleDelete = useCallback(
    async (id) => {
      await actions.onDelete(id);
      // If this was the last item, provider closes via items effect.
      if (items.length <= 1) {
        close();
      }
    },
    [actions, close, items.length],
  );

  if (items.length === 0) return null;

  return (
    <Dialog
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) close();
      }}
    >
      <DialogContent
        showCloseButton={false}
        className="flex h-[90vh] w-[90vw] max-w-none! flex-col gap-0 overflow-hidden border-0 bg-background p-0 shadow-none sm:max-w-none!"
      >
        <DialogTitle className="sr-only">Content preview</DialogTitle>
        <DialogDescription className="sr-only">
          Preview and edit production plan content. Use left and right arrows to
          navigate when not editing a field.
        </DialogDescription>

        <div className="relative flex min-h-0 flex-1 flex-col">
          <div className="mb-3 flex shrink-0 items-center justify-between gap-3 px-3 pt-3">
            <p className="text-xs font-medium text-muted-foreground">
              {selectedIndex + 1} / {items.length}
            </p>
            <Button
              type="button"
              variant="secondary"
              size="icon"
              className="size-8 rounded-full shadow-sm"
              onClick={close}
              aria-label="Close preview"
            >
              <X className="size-4" />
            </Button>
          </div>

          <div className="min-h-0 flex-1 overflow-hidden" ref={emblaRef}>
            <div className="flex h-full touch-pan-y">
              {items.map((content, index) => (
                <div
                  key={content.id}
                  className="min-h-0 min-w-0 shrink-0 grow-0 basis-full px-3 pb-3"
                >
                  <div className="h-full overflow-y-auto rounded-2xl bg-background">
                    <ProductionPlanContentCard {...actions} content={content} index={index} onDelete={handleDelete} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {items.length > 1 ? <LightboxArrows onPrevious={scrollPrev} onNext={scrollNext} /> : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}
