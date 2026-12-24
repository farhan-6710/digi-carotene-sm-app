import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { ContentFormSheet } from "@/components/production-plans/ContentFormSheet";
import { ContentSheet } from "@/components/production-plans/ContentSheet";

// The sheet with all details of the open content, or its form while it is edited.
// opened: { id, ids } or null. ids: the contents that "Previous" and "Next" go through
export function OpenContent({ plan, contents, access, opened, onOpenedChange }) {
  const [isEditing, setIsEditing] = useState(false);
  const content = opened ? contents.find(({ id }) => id === opened.id) : null;
  const place = opened ? opened.ids.indexOf(opened.id) : -1;
  const openAt = (index) => (opened?.ids[index] ? () => onOpenedChange({ ...opened, id: opened.ids[index] }) : undefined);

  return (
    <AnimatePresence>
      {content && !isEditing ? (
        <ContentSheet
          key="ContentSheet"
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
        <ContentFormSheet key="ContentFormSheet" plan={plan} content={content} onClose={() => setIsEditing(false)} />
      ) : null}
    </AnimatePresence>
  );
}
