import { useState } from "react";

import { OpenedPlanContent } from "@/components/production-plans/OpenedPlanContent";
import { ProductionPlanHero } from "@/components/production-plans/ProductionPlanHero";
import { PlanContentsList } from "@/components/production-plans/PlanContentsList";
import { ErrorBanner } from "@/components/shared/ErrorBanner";
import { DetailColumns } from "@/components/shared/DetailColumns";
import { DetailsCard } from "@/components/shared/DetailsCard";
import { PersonName } from "@/components/shared/PersonName";
import { formatPlanDeliverables } from "@/utils/production-plans/productionPlanForm";

// The quiet facts of a production plan, for the team, the client and a guest: who is on it and how much is planned,
// then its description. The day of the shoot stands in the top card
function ProductionPlanDetailsCard({ plan }) {
  const manager = plan.manager?.member_name;
  const incharge = plan.shoot_incharge?.member_name;
  const details = [
    { label: "Manager", value: manager ? <PersonName name={manager} /> : null },
    { label: "Shoot incharge", value: incharge ? <PersonName name={incharge} /> : null },
    { label: "Deliverables", value: formatPlanDeliverables(plan) },
  ].filter(({ value }) => value);

  return <DetailsCard details={details} text={plan.plan_description} />;
}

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
