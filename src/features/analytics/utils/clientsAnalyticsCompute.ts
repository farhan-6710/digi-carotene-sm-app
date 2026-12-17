
import type { EntityPostBreakdown } from "@/features/analytics/types/types";
import type { LabeledValue } from "@/shared/types/charts";
import type { Client } from "@/features/clients-management/types/types";
import type { Post } from "@/features/posts-management/types/types";

const UNKNOWN_CLIENT = "Unknown client";

export function buildClientBreakdowns(
  posts: Post[],
  clients: Client[],
): EntityPostBreakdown[] {
  const rows = new Map<string, EntityPostBreakdown>();
  const idByName = new Map(clients.map((client) => [client.client_name, client.id]));

  for (const post of posts) {
    const name = post.client_name ?? UNKNOWN_CLIENT;
    const row = rows.get(name) ?? {
      id: idByName.get(name) ?? name,
      name,
      total: 0,
      posted: 0,
      scheduled: 0,
      notPosted: 0,
    };

    row.total += 1;
    if (post.status === "posted") row.posted += 1;
    else if (post.status === "scheduled") row.scheduled += 1;
    else row.notPosted += 1;

    rows.set(name, row);
  }

  return [...rows.values()].sort(
    (a, b) => b.total - a.total || a.name.localeCompare(b.name),
  );
}

export function buildTopClientsByPosts(
  breakdowns: EntityPostBreakdown[],
  limit = 8,
): LabeledValue[] {
  return breakdowns
    .slice(0, limit)
    .map((row) => ({ label: row.name, value: row.total }));
}
