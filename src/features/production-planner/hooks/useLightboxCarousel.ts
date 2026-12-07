import useEmblaCarousel from "embla-carousel-react";
import { useCallback, useEffect, useState } from "react";

import { CONTENT_CARD_INTERACTIVE_SELECTOR } from "@/features/production-planner/constants/productionPlannerDirectory";

/** Typing, clicking or dragging inside form controls must not move the carousel. */
function isFormFieldTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  return Boolean(target.closest(`${CONTENT_CARD_INTERACTIVE_SELECTOR}, select, [contenteditable='true']`));
}

/** Embla carousel that follows the opened item and supports arrow keys. */
export function useLightboxCarousel(isOpen: boolean, activeIndex: number | null) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: true,
    align: "center",
    containScroll: false,
    watchDrag: (_api, event) => !isFormFieldTarget(event.target),
  });

  const scrollPrev = useCallback(() => emblaApi?.scrollPrev(), [emblaApi]);
  const scrollNext = useCallback(() => emblaApi?.scrollNext(), [emblaApi]);

  useEffect(() => {
    if (!isOpen || activeIndex === null || !emblaApi) return;
    emblaApi.scrollTo(activeIndex, true);
  }, [activeIndex, emblaApi, isOpen]);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (isFormFieldTarget(event.target)) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      if (event.key === "ArrowLeft") scrollPrev();
      else scrollNext();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, scrollNext, scrollPrev]);

  return { emblaRef, selectedIndex, scrollPrev, scrollNext };
}
