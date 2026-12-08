import { useState } from "react";

import { LeadTimelineSystemRow } from "@/features/crm/components/LeadTimelineSystemRow";
import type { LeadTimelineSystemRunProps } from "@/features/crm/types/timelineComponents";

/** Back-to-back system changes: the latest one shows, the rest open on demand. */
export function LeadTimelineSystemRun({ entries, memberName }: LeadTimelineSystemRunProps) {
  const [expanded, setExpanded] = useState(false);
  const hidden = entries.length - 1;
  const shown = expanded ? entries : entries.slice(0, 1);

  return (
    <>
      {shown.map((entry) => (
        <LeadTimelineSystemRow key={entry.id} entry={entry} authorName={entry.authorId ? memberName(entry.authorId) : null} />
      ))}
      {hidden > 0 ? (
        <li className="pl-11">
          <button
            type="button"
            onClick={() => setExpanded((open) => !open)}
            className="text-xs font-medium text-primary hover:underline"
          >
            {expanded ? "Show less" : `Show ${hidden} earlier ${hidden === 1 ? "change" : "changes"}`}
          </button>
        </li>
      ) : null}
    </>
  );
}
