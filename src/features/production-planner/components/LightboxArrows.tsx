import { ChevronLeft, ChevronRight } from "lucide-react";

import type { LightboxArrowsProps } from "@/features/production-planner/types/contentActions";
import { Button } from "@/shared/ui/button";

export function LightboxArrows({ onPrevious, onNext }: LightboxArrowsProps) {
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute top-1/2 left-0 z-10 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-md sm:left-2 sm:translate-x-0"
        onClick={onPrevious}
        aria-label="Previous content"
      >
        <ChevronLeft className="size-5" />
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute top-1/2 right-0 z-10 size-10 translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-md sm:right-2 sm:translate-x-0"
        onClick={onNext}
        aria-label="Next content"
      >
        <ChevronRight className="size-5" />
      </Button>
    </>
  );
}
