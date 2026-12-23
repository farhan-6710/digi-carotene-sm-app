import { useState } from "react";

import { ContentFormSheet } from "@/components/production-plans/ContentFormSheet";
import { ContentRow } from "@/components/production-plans/ContentRow";
import { ContentSheet } from "@/components/production-plans/ContentSheet";
import { MoveToPostsBar } from "@/components/production-plans/MoveToPostsBar";
import { MoveToPostsDialog } from "@/components/production-plans/MoveToPostsDialog";
import { PlanWaitingCards } from "@/components/production-plans/PlanWaitingCards";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { Button } from "@/components/ui/button";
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
        <DataTableTitleBar
          title="Contents"
          count={show === "all" ? contents.length : `${shown.length} of ${contents.length}`}
          actions={
            <>
              {show === "all" ? null : (
                <Button type="button" variant="outline" size="sm" onClick={() => setShow("all")}>
                  Show all
                </Button>
              )}
              {/* On a computer it stands at the top of the page. An empty plan has its own button below.
                  Without an icon, so that it fits beside the title of the card */}
              {onAddContent && show === "all" && contents.length > 0 ? (
                <Button type="button" variant="accent" size="sm" onClick={onAddContent} className="sm:hidden">
                  Add content
                </Button>
              ) : null}
            </>
          }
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
      </FadeIn>

      {openedContent && !isEditing ? (
        <ContentSheet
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
        <ContentFormSheet plan={plan} content={openedContent} onClose={() => setIsEditing(false)} />
      ) : null}
      {isMoveOpen ? (
        <MoveToPostsDialog
          clientId={plan.client_id}
          contentIds={selection.selectedIds}
          onClose={() => setIsMoveOpen(false)}
        />
      ) : null}
    </>
  );
}
