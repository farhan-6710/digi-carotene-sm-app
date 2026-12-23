import { CircleCheck } from "lucide-react";
import { Link } from "react-router";

import { PostApprovalRow } from "@/components/notifications/PostApprovalRow";
import { NeedsYouRow } from "@/components/dashboard/NeedsYouRow";
import { PostStatusMenu } from "@/components/dashboard/PostStatusMenu";
import { DashboardCard } from "@/components/dashboard/DashboardCard";
import { Button } from "@/components/ui/button";

// One row with the button that solves it: approve, change the status, or open the page where it is done.
// A row for many things of one kind opens the list of exactly those
function renderRow(row) {
  if (row.request) return <PostApprovalRow key={row.id} request={row.request} />;
  return (
    <NeedsYouRow key={`${row.kind}-${row.id}`} {...row}>
      {row.post ? (
        <PostStatusMenu post={row.post} />
      ) : (
        <Button asChild variant="outline" size="sm">
          <Link to={row.to} aria-label={`${row.action}: ${row.title}`}>
            {row.action}
          </Link>
        </Button>
      )}
    </NeedsYouRow>
  );
}

// The first card of the Dashboard: everything that waits for the person looking, the most urgent first
export function NeedsYou({ rows, parts }) {
  return (
    <DashboardCard
      title="What needs you"
      parts={parts}
      rows={rows}
      renderRow={renderRow}
      empty={
        <div className="flex items-center gap-3 px-4 py-6 sm:px-5">
          <CircleCheck className="size-8 shrink-0 text-brand" aria-hidden="true" />
          <div>
            <p className="font-semibold">Nothing waits for you</p>
            <p className="text-muted-foreground">You are up to date. Have a good day!</p>
          </div>
        </div>
      }
    />
  );
}
