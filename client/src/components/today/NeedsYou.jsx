import { CircleCheck } from "lucide-react";
import { Link } from "react-router";

import { PostApprovalRow } from "@/components/notifications/PostApprovalRow";
import { NeedsYouRow } from "@/components/today/NeedsYouRow";
import { PostStatusMenu } from "@/components/today/PostStatusMenu";
import { TodayCard } from "@/components/today/TodayCard";
import { Button } from "@/components/ui/button";
import { NEEDS_YOU_LIMIT } from "@/constants/today/today";

// One row with the button that solves it: approve, change the status, or open the page where it is done
function renderRow(row) {
  if (row.kind === "approval") return <PostApprovalRow key={row.id} request={row.request} />;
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

// The first card of Today: everything that waits for the person looking, the most urgent first
export function NeedsYou({ rows, parts }) {
  return (
    <TodayCard
      title="What needs you"
      badge={
        rows.length > 0 ? (
          <span className="rounded-md bg-attention-soft px-2 py-0.5 font-semibold text-attention-text">{rows.length}</span>
        ) : null
      }
      parts={parts}
      rows={rows}
      limit={NEEDS_YOU_LIMIT}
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
