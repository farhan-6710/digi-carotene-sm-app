import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { ContentRow } from "@/components/production-plans/ContentRow";
import { ContentSheet } from "@/components/production-plans/ContentSheet";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { GUEST_PLAN_ACCESS } from "@/utils/production-plans/planAccess";

// The contents of a shared plan. A click shows all details of one, with its script and approvals
export function SharedContents({ plan, contents }) {
  const [openIndex, setOpenIndex] = useState(null);
  const openContent = contents[openIndex];
  const openAt = (index) => (contents[index] ? () => setOpenIndex(index) : undefined);

  return (
    <FadeIn as="section" className="overflow-hidden raised-card">
      <DataTableTitleBar title="Contents" count={contents.length} description="Open one to read its script and approvals." />
      {contents.length === 0 ? (
        <DataTableEmpty picture="no-plans" message="No contents in this plan yet." />
      ) : (
        <PagedList
          as="ol"
          rows={contents}
          renderRow={(content) => {
            const index = contents.indexOf(content);
            return (
              <ContentRow
                key={content.id}
                content={content}
                plan={plan}
                number={index + 1}
                access={GUEST_PLAN_ACCESS}
                onOpen={() => setOpenIndex(index)}
              />
            );
          }}
        />
      )}
      <AnimatePresence>
        {openContent ? (
          <ContentSheet
            content={openContent}
            plan={plan}
            access={GUEST_PLAN_ACCESS}
            place={`${openIndex + 1} of ${contents.length}`}
            onPrevious={openAt(openIndex - 1)}
            onNext={openAt(openIndex + 1)}
            onClose={() => setOpenIndex(null)}
          />
        ) : null}
      </AnimatePresence>
    </FadeIn>
  );
}
