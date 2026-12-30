import { useState } from "react";
import { BellRing } from "lucide-react";

import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { NeedsAttentionRow } from "@/components/dashboard/NeedsAttentionRow";
import { PostStatusMenu } from "@/components/posts/PostStatusMenu";
import { PostApprovalRow } from "@/components/posts/PostApprovalRow";
import { ViewSwitch } from "@/components/shared/ViewSwitch";
import { countByArea } from "@/utils/dashboard/needsAttention";

// One row with the button that solves it: approve, change the status, or open the page where it is done.
// A row for many things of one kind opens the list of exactly those
function renderRow(row) {
  if (row.request) return <PostApprovalRow key={row.id} request={row.request} />;
  return (
    <NeedsAttentionRow key={`${row.kind}-${row.id}`} {...row}>
      {row.post ? <PostStatusMenu post={row.post} /> : null}
    </NeedsAttentionRow>
  );
}

// Everything that waits for the person looking, the most urgent first. Who does different kinds of work can look at one
// kind at a time
export function NeedsAttention({ rows, parts }) {
  const [chosenArea, setChosenArea] = useState("all");
  const areas = countByArea(rows);
  // The last thing of an area is done: show all again
  const area = areas.some(({ id }) => id === chosenArea) ? chosenArea : "all";
  const shownRows = area === "all" ? rows : rows.filter((row) => row.area === area);

  return (
    <DashboardCard
      icon={BellRing}
      title="Needs attention"
      parts={parts}
      rows={shownRows}
      resetKey={area}
      renderRow={renderRow}
      emptyPicture="all-caught-up"
      empty={
        <div>
          <p className="font-semibold text-foreground">Nothing waits for you</p>
          <p>You are up to date. Have a good day!</p>
        </div>
      }
    >
      {areas.length > 1 ? (
        <div className="px-4 pb-1 sm:px-5">
          <ViewSwitch
            label="Work type"
            items={[{ id: "all", label: "All" }, ...areas]}
            value={area}
            onChange={setChosenArea}
          />
        </div>
      ) : null}
    </DashboardCard>
  );
}
