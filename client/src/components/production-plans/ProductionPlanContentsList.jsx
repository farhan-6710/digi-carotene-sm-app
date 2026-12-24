import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

import { ContentRow } from "@/components/production-plans/ContentRow";
import { MoveToPostsBar } from "@/components/production-plans/MoveToPostsBar";
import { MoveToPostsDialog } from "@/components/production-plans/MoveToPostsDialog";
import { PlanContentsFilter } from "@/components/production-plans/PlanContentsFilter";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { Button } from "@/components/ui/button";
import { CONTENTS_SHOW_PARAM, CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { useContentSelection } from "@/hooks/production-plans/useContentSelection";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { canMoveToPosts, filterContents } from "@/utils/production-plans/contentStatus";

// The contents of a plan, for the team, the client and a guest, filtered by whose turn it is.
// hasMove: may move finished contents to Posts. onAddContent: adds a content, for the team.
// onOpen: gets the clicked content and the contents that are in the list
export function ProductionPlanContentsList({ plan, contents, access, hasMove = false, onAddContent, onOpen }) {
  const [show, setShow] = useUrlParam(CONTENTS_SHOW_PARAM, "all", CONTENTS_SHOW_VALUES);
  const [isMoveOpen, setIsMoveOpen] = useState(false);
  const selection = useContentSelection(contents);

  const shown = filterContents(contents, show);
  const movableCount = hasMove ? contents.filter(canMoveToPosts).length : 0;

  return (
    <>
      <FadeIn as="section" className="overflow-hidden raised-card">
        <DataTableTitleBar
          title="Contents"
          count={contents.length}
          actions={
            onAddContent && contents.length > 0 ? (
              <Button type="button" variant="outline" size="sm" onClick={onAddContent}>
                <Plus aria-hidden="true" />
                Add content
              </Button>
            ) : null
          }
        />
        <PlanContentsFilter contents={contents} access={access} show={show} onShowChange={setShow} />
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
                  onOpen={() => onOpen(content, shown)}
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
        {isMoveOpen ? (
          <MoveToPostsDialog
            clientId={plan.client_id}
            contentIds={selection.selectedIds}
            onClose={() => setIsMoveOpen(false)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}
