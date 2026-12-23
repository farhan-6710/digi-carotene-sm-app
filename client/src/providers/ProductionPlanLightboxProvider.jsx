import { useCallback, useMemo, useState } from "react";

import { ProductionPlanContentLightbox } from "@/components/production-plans/ProductionPlanContentLightbox";
import {
  ProductionPlanLightboxContext,
} from "@/providers/productionPlanLightboxContext";

// The large preview of the images and videos of a plan. The content cards open it
export function ProductionPlanLightboxProvider({
  items,
  actions,
  children,
}) {
  const [activeIndex, setActiveIndex] = useState(null);

  const openAt = useCallback(
    (contentId) => {
      const index = items.findIndex((item) => item.id === contentId);
      if (index < 0) return;
      setActiveIndex(index);
    },
    [items],
  );

  const close = useCallback(() => {
    setActiveIndex(null);
  }, []);

  const safeActiveIndex = useMemo(() => {
    if (activeIndex === null || items.length === 0) return null;
    return Math.min(activeIndex, items.length - 1);
  }, [activeIndex, items.length]);

  const value = useMemo(
    () => ({
      items,
      activeIndex: safeActiveIndex,
      isOpen: safeActiveIndex !== null,
      openAt,
      close,
      actions,
    }),
    [actions, close, items, openAt, safeActiveIndex],
  );

  return (
    <ProductionPlanLightboxContext.Provider value={value}>
      {children}
      <ProductionPlanContentLightbox />
    </ProductionPlanLightboxContext.Provider>
  );
}
