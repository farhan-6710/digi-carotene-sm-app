import { Plus } from "lucide-react";

import { ContentRow } from "@/components/production-plans/ContentRow";
import { PlanContentsFilter } from "@/components/production-plans/PlanContentsFilter";
import { DataTableEmpty } from "@/components/shared/DataTableEmpty";
import { DataTableTitleBar } from "@/components/shared/DataTableTitleBar";
import { FadeIn } from "@/components/shared/FadeIn";
import { PagedList } from "@/components/shared/PagedList";
import { TabFadeIn } from "@/components/shared/TabFadeIn";
import { Button } from "@/components/ui/button";
import { CONTENTS_SHOW_PARAM, CONTENTS_SHOW_VALUES } from "@/constants/production-plans/approvals";
import { useUrlParam } from "@/hooks/shared/useUrlParam";
import { filterContents } from "@/utils/production-plans/contentStatus";

// The contents of a plan, for the team, the client and a guest, filtered by whose turn it is.
// onAddContent: adds a content, for the team.
// onOpen: gets the clicked content and the contents that are in the list
export function ProductionPlanContentsList({ plan, contents, access, onAddContent, onOpen }) {
  const [show, setShow] = useUrlParam(CONTENTS_SHOW_PARAM, "all", CONTENTS_SHOW_VALUES);
  const shown = filterContents(contents, show);

  return (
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
              />
            )}
          />
        )}
      </TabFadeIn>
    </FadeIn>
  );
}
