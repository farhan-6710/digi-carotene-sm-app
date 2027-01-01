import { Plus } from "lucide-react";

import { PlanContentRow } from "@/components/production-plans/PlanContentRow";
import { PlanContentsFilter } from "@/components/production-plans/PlanContentsFilter";
import { EmptyState } from "@/components/shared/EmptyState";
import { Frame, FramePanel } from "@/components/reui/frame";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { FadeIn } from "@/components/shared/FadeIn";
import { SortableList } from "@/components/shared/SortableList";
import { FadeInOnChange } from "@/components/shared/FadeInOnChange";
import { Button } from "@/components/ui/button";
import { CONTENTS_SHOW_PARAM, CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { useSaveOrder } from "@/hooks/shared/useSaveOrder";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { updatePlanContentOrder } from "@/services/production-plans/planContentsService";
import { filterContents } from "@/utils/production-plans/planContentStatus";

// The contents of a plan, for the team, the client and a guest, filtered by whose turn it is.
// Who may edit the contents can drag them into another order.
// onAddContent: adds a content, for the team.
// onOpen: gets the clicked content and the contents that are in the list
export function PlanContentsList({ plan, contents, access, onAddContent, onOpen }) {
  const [show, setShow] = useUrlParam(CONTENTS_SHOW_PARAM, "all", CONTENTS_SHOW_VALUES);
  const { sortedItems, isSavingOrder, saveOrder } = useSaveOrder({
    items: contents,
    saveIds: (ids) => updatePlanContentOrder({ plan_id: plan.id, ids }),
    queryKey: QUERY_KEYS.PRODUCTION_PLAN(plan.id),
  });
  const shown = filterContents(sortedItems, show);

  return (
    <FadeIn as="section">
      <Frame>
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
        <FramePanel className="p-0">
          <PlanContentsFilter contents={contents} access={access} show={show} onShowChange={setShow} />
          <FadeInOnChange tab={show}>
            {shown.length === 0 ? (
              <EmptyState
                picture={contents.length ? "nothing-found" : "no-plans"}
                message={contents.length ? "No contents here now." : "No contents in this plan yet."}
                action={contents.length || !onAddContent ? undefined : { label: "Add content", onClick: onAddContent }}
              />
            ) : (
              <SortableList
                as="ol"
                items={shown}
                getLabel={(content) => content.item_name}
                // With a filter, the neighbours in the whole list are not on the screen
                canSort={access.canEditContents && show === "all"}
                disabled={isSavingOrder}
                onSort={saveOrder}
                rowClassName="px-card py-2.5 transition-colors hover:bg-accent/50"
                renderRow={(content) => (
                  <PlanContentRow
                    content={content}
                    plan={plan}
                    number={sortedItems.indexOf(content) + 1}
                    access={access}
                    onOpen={() => onOpen(content, shown)}
                  />
                )}
              />
            )}
          </FadeInOnChange>
        </FramePanel>
      </Frame>
    </FadeIn>
  );
}
