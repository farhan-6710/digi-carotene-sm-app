import { useState } from "react";
import { AnimatePresence } from "framer-motion";

import { ContentFormSheet } from "@/components/production-plans/ContentFormSheet";
import { ContentRow } from "@/components/production-plans/ContentRow";
import { ContentSheet } from "@/components/production-plans/ContentSheet";
import { MoveToPostsBar } from "@/components/production-plans/MoveToPostsBar";
import { MoveToPostsDialog } from "@/components/production-plans/MoveToPostsDialog";
import { PlanContentsTitleBar } from "@/components/production-plans/PlanContentsTitleBar";
import { PlanWaitingCards } from "@/components/production-plans/PlanWaitingCards";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { CONTENTS_SHOW_PARAM, CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { useContentSelection } from "@/hooks/production-plans/useContentSelection";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { canMoveToPosts, filterContents } from "@/utils/production-plans/contentStatus";

// The contents of a plan, for the team, the client and a guest: whose turn it is, then the list.
// access: from utils/production-plans/planAccess. hasMove: may move finished contents to Posts.
// onAddContent: adds a content, for the team
export function ProductionPlanContentsList({ plan, contents, access, hasMove = false, onAddContent }) {
  const [show, setShow] = useUrlParam(CONTENTS_SHOW_PARAM, "all", CONTENTS_SHOW_VALUES);
  const [isEditing, setIsEditing] = useState(false);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const selection = useContentSelection(contents);

  // The open content, and the ids that were in the list then: a content that is approved stays open
  const [opened, setOpened] = useState(null);
  const openedContent = opened ? contents.find((content) => content.id === opened.id) : null;
  const place = opened ? opened.ids.indexOf(opened.id) : -1;
  const openAt = (index) => (opened?.ids[index] ? () => setOpened({ ...opened, id: opened.ids[index] }) : undefined);

  const shown = filterContents(contents, show);
  const movableCount = hasMove ? contents.filter(canMoveToPosts).length : 0;

  return (
    <>
      <PlanWaitingCards contents={contents} access={access} show={show} />

      <FadeIn as="section" className="overflow-hidden raised-card">
        <PlanContentsTitleBar
          count={show === "all" ? contents.length : `${shown.length} of ${contents.length}`}
          isFiltered={show !== "all"}
          onShowAll={() => setShow("all")}
          onAddContent={contents.length > 0 ? onAddContent : undefined}
        />
        {movableCount > 0 ? (
          <MoveToPostsBar
            count={movableCount}
            selectedCount={selection.selectedIds.length}
            isAllSelected={selection.selectedIds.length === movableCount}
            onToggleAll={selection.toggleSelectAllEligible}
            onMove={() => setIsMoveOpen(true)}
          />
        ) : null}
        <TabFadeIn tab={show}>
          {shown.length === 0 ? (
            <DataTableEmpty
              picture={contents.length ? "nothing-found" : "no-plans"}
              message={contents.length ? "No contents here now." : "No contents in this plan yet."}
              action={contents.length || !onAddContent ? undefined : { label: "Add content", onClick: onAddContent }}
            />
          ) : (
            <PagedList
              as="ol"
              rows={shown}
              resetKey={show}
              renderRow={(content) => (
                <ContentRow
                  key={content.id}
                  content={content}
                  plan={plan}
                  number={contents.indexOf(content) + 1}
                  access={access}
                  onOpen={() => setOpened({ id: content.id, ids: shown.map(({ id }) => id) })}
                  isSelected={selection.selectedIds.includes(content.id)}
                  onToggleSelect={
                    hasMove && canMoveToPosts(content) ? () => selection.toggleContentSelected(content.id) : undefined
                  }
                />
              )}
            />
          )}
        </TabFadeIn>
      </FadeIn>

      <AnimatePresence>
        {openedContent && !isEditing ? (
          <ContentSheet
            key="ContentSheet"
            content={openedContent}
            plan={plan}
            access={access}
            place={`${place + 1} of ${opened.ids.length}`}
            onPrevious={openAt(place - 1)}
            onNext={openAt(place + 1)}
            onEdit={() => setIsEditing(true)}
            onClose={() => setOpened(null)}
          />
        ) : null}
        {openedContent && isEditing ? (
          <ContentFormSheet key="ContentFormSheet" plan={plan} content={openedContent} onClose={() => setIsEditing(false)} />
        ) : null}
        {isMoveOpen ? (
          <MoveToPostsDialog
            key="MoveToPostsDialog"
            clientId={plan.client_id}
            contentIds={selection.selectedIds}
            onClose={() => setIsMoveOpen(false)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
