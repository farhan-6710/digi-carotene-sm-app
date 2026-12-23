import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";

// The previous and next buttons of the full-screen content view
export function LightboxArrows({ onPrevious, onNext }) {
  return (
    <>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute top-1/2 left-0 z-10 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-floating sm:left-2 sm:translate-x-0"
        onClick={onPrevious}
        aria-label="Previous content"
      >
        <ChevronLeft className="size-5" />
      </Button>
      <Button
        type="button"
        variant="secondary"
        size="icon"
        className="absolute top-1/2 right-0 z-10 size-10 translate-x-1/2 -translate-y-1/2 rounded-full bg-background shadow-floating sm:right-2 sm:translate-x-0"
        onClick={onNext}
        aria-label="Next content"
      >
        <ChevronRight className="size-5" />
      </Button>
    </>
  );
}
