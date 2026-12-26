import { useState } from "react";

import { OpenContent } from "@/components/production-plans/OpenContent";
import { PlanHero } from "@/components/production-plans/PlanHero";
import { ProductionPlanContentsList } from "@/components/production-plans/ProductionPlanContentsList";
import { ProductionPlanDetailsCard } from "@/components/production-plans/ProductionPlanDetailsCard";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { RecordColumns } from "@/components/shared/RecordColumns";

// The page of a production plan, for the team, the client and a guest: the top card, the contents and the details.
// access: from utils/production-plans/planAccess. eyebrow: the small line above the name. actions: Edit, Share and More.
// error, onRetry: the data did not load again. onAddContent: adds a content, for the team
export function PlanView({ plan, contents, access, back, eyebrow, actions, onAddContent, error, onRetry }) {
  // The open content, and the ids that were in the list then: a content that is approved stays open
  const [opened, setOpened] = useState(null);
  const open = (content, rows) => setOpened({ id: content.id, ids: rows.map(({ id }) => id) });

  return (
    <>
      <PlanHero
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
      <RecordColumns side={<ProductionPlanDetailsCard plan={plan} />}>
        <ProductionPlanContentsList
          plan={plan}
          contents={contents}
          access={access}
          onAddContent={onAddContent}
          onOpen={open}
        />
      </RecordColumns>
      <OpenContent plan={plan} contents={contents} access={access} opened={opened} onOpenedChange={setOpened} />
    </>
  );
}
