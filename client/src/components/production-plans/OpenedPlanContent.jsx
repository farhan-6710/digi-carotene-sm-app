import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { PlanContentFormSheet } from "@/components/production-plans/PlanContentFormSheet";
import { PlanContentSheet } from "@/components/production-plans/PlanContentSheet";

// The sheet with all details of the open content, or its form while it is edited.
// opened: { id, ids } or null. ids: the contents that "Previous" and "Next" go through
export function OpenedPlanContent({ plan, contents, access, opened, onOpenedChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const content = opened ? contents.find(({ id }) => id === opened.id) : null;
  const place = opened ? opened.ids.indexOf(opened.id) : -1;
  const openAt = (index) => (opened?.ids[index] ? () => onOpenedChange({ ...opened, id: opened.ids[index] }) : undefined);

  return (
    <AnimatePresence>
      {content && !isEditing ? (
        <PlanContentSheet
          key="PlanContentSheet"
          content={content}
          plan={plan}
          access={access}
          place={`${place + 1} of ${opened.ids.length}`}
          onPrevious={openAt(place - 1)}
          onNext={openAt(place + 1)}
          onEdit={() => setIsEditing(true)}
          onClose={() => onOpenedChange(null)}
        />
      ) : null}
      {content && isEditing ? (
        <PlanContentFormSheet key="PlanContentFormSheet" plan={plan} content={content} onClose={() => setIsEditing(false)} />
      ) : null}
    </AnimatePresence>
  );
}
