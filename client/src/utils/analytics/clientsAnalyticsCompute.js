const UNKNOWN_CLIENT = "Unknown client";

export function buildClientBreakdowns(posts, clients) {
  const rows = new Map();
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

const TOP_CLIENTS = 8;

export function buildTopClientsByPosts(breakdowns) {
  return breakdowns
    .slice(0, TOP_CLIENTS)
    .map((row) => ({ label: row.name, value: row.total }));
}
