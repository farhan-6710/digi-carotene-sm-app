import { supabase } from "@/services/supabaseClient";

/** Map of project id → active (not ended) seat member ids. */
export async function fetchActiveSeatMemberIds(tables, projectIds) {
  const map = new Map();
  if (projectIds.length === 0) return map;

  const { data, error } = await supabase
    .from(tables.seats)
    .select("project_id, member_id")
    .in("project_id", projectIds)
    .is("ended_at", null);

  if (error) throw error;

  for (const row of data ?? []) {
    const current = map.get(row.project_id) ?? [];
    current.push(row.member_id);
    map.set(row.project_id, current);
  }
  return map;
}

/** Project ids where the member is manager or an active team assignee. */
export async function fetchAssignedProjectIdsFor(tables, teamMemberId) {
  const [managedResult, assignedResult] = await Promise.all([
    supabase.from(tables.projects).select("id").eq("manager_id", teamMemberId),
    supabase
      .from(tables.seats)
      .select("project_id")
      .eq("member_id", teamMemberId)
      .is("ended_at", null),
  ]);

  if (managedResult.error) throw managedResult.error;
  if (assignedResult.error) throw assignedResult.error;

  const ids = new Set();
  for (const row of managedResult.data ?? []) ids.add(row.id);
  for (const row of assignedResult.data ?? []) ids.add(row.project_id);
  return [...ids];
}

/** Adds, removes, or reactivates seat rows to match the desired list. */
export async function syncProjectSeats(tables, projectId, managerId, teamMemberIds) {
  const desiredIds = [...new Set(teamMemberIds)].filter(
    (memberId) => memberId && memberId !== managerId,
  );

  const { data: existingRows, error } = await supabase
    .from(tables.seats)
    .select("id, member_id, ended_at")
    .eq("project_id", projectId);

  if (error) throw error;

  const rows = existingRows ?? [];
  const activeRows = rows.filter((row) => row.ended_at === null);
  const activeIds = new Set(activeRows.map((row) => row.member_id));
  const desiredSet = new Set(desiredIds);

  // End assignments that are no longer wanted.
  for (const row of activeRows) {
    if (!desiredSet.has(row.member_id)) {
      const { error: endError } = await supabase
        .from(tables.seats)
        .update({ ended_at: new Date().toISOString() })
        .eq("id", row.id);
      if (endError) throw endError;
    }
  }

  // Add or reactivate the wanted members.
  for (const memberId of desiredIds) {
    if (activeIds.has(memberId)) continue;

    const endedRow = rows.find(
      (row) => row.member_id === memberId && row.ended_at !== null,
    );

    const { error: seatError } = endedRow
      ? await supabase
          .from(tables.seats)
          .update({ ended_at: null, started_at: new Date().toISOString() })
          .eq("id", endedRow.id)
      : await supabase.from(tables.seats).insert({ project_id: projectId, member_id: memberId });
    if (seatError) throw seatError;
  }
}

/** Ends every active seat (inactive / completed projects keep no team). */
export async function endAllProjectSeats(tables, projectId) {
  const { error } = await supabase
    .from(tables.seats)
    .update({ ended_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .is("ended_at", null);
  if (error) throw error;
}
