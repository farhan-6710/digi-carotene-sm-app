import { useState } from "react";
import { BellRing, CircleCheck } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NeedsYouRow } from "@/components/dashboard/NeedsYouRow";
import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { PostApprovalRow } from "@/components/notifications/PostApprovalRow";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { NEEDS_YOU_LIMIT } from "@/constants/dashboard/dashboard";
import { countByArea } from "@/utils/dashboard/needsYou";

// One row with the button that solves it: approve, change the status, or open the page where it is done.
// A row for many things of one kind opens the list of exactly those
function renderRow(row) {
  if (row.request) return <PostApprovalRow key={row.id} request={row.request} />;
  return (
    <NeedsYouRow key={`${row.kind}-${row.id}`} {...row}>
      {row.post ? <PostStatusMenu post={row.post} /> : null}
    </NeedsYouRow>
  );
}

// Everything that waits for the person looking, the most urgent first. Who does different kinds of work can look at one
// kind at a time
export function NeedsYou({ rows, parts }) {
  const [chosenArea, setChosenArea] = useState("all");
  const areas = countByArea(rows);
  // The last thing of an area is done: show all again
  const area = areas.some(({ id }) => id === chosenArea) ? chosenArea : "all";
  const shownRows = area === "all" ? rows : rows.filter((row) => row.area === area);

  return (
    <DashboardCard
      icon={BellRing}
      title="What needs you"
      parts={parts}
      rows={shownRows}
      limit={NEEDS_YOU_LIMIT}
      renderRow={renderRow}
      empty={
        <div>
          <CircleCheck className="mx-auto mb-2 size-8 text-brand" aria-hidden="true" />
          <p className="font-semibold text-foreground">Nothing waits for you</p>
          <p>You are up to date. Have a good day!</p>
        </div>
      }
    >
      {areas.length > 1 ? (
        <div className="px-4 pb-1 sm:px-5">
          <ViewSwitch
            label="Kind of work"
            size="sm"
            items={[{ id: "all", label: "All" }, ...areas]}
            value={area}
            onChange={setChosenArea}
          />
        </div>
      ) : null}
    </DashboardCard>
  );
}
