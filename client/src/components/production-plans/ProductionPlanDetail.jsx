import { useState } from "react";

import { OpenedPlanContent } from "@/components/production-plans/OpenedPlanContent";
import { ProductionPlanHero } from "@/components/production-plans/ProductionPlanHero";
import { PlanContentsList } from "@/components/production-plans/PlanContentsList";
import { ProductionPlanDetailsCard } from "@/components/production-plans/ProductionPlanDetailsCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { DetailColumns } from "@/components/shared/DetailColumns";

// The page of a production plan, for the team, the client and a guest: the top card, the contents and the details.
// access: from utils/production-plans/productionPlanAccess. eyebrow: the small line above the name. actions: Edit, Share and More.
// error, onRetry: the data did not load again. onAddContent: adds a content, for the team
export function ProductionPlanDetail({ plan, contents, access, back, eyebrow, actions, onAddContent, error, onRetry }) {
  // The open content, and the ids that were in the list then: a content that is approved stays open
  const [opened, setOpened] = useState(null);
  const open = (content, rows) => setOpened({ id: content.id, ids: rows.map(({ id }) => id) });

  return (
    <>
      <ProductionPlanHero
        plan={plan}
        contents={contents}
        access={access}
        back={back}
        eyebrow={eyebrow}
        actions={actions}
        onAddContent={onAddContent}
        onOpenContents={(rows) => open(rows[0], rows)}
      />
      {error ? <ErrorBanner message={error} onRetry={onRetry} /> : null}
      <DetailColumns side={<ProductionPlanDetailsCard plan={plan} />}>
        <PlanContentsList
          plan={plan}
          contents={contents}
          access={access}
          onAddContent={onAddContent}
          onOpen={open}
        />
      </DetailColumns>
      <OpenedPlanContent plan={plan} contents={contents} access={access} opened={opened} onOpenedChange={setOpened} />
    </>
  );
}
