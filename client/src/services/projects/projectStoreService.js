import {
  endAllProjectSeats,
  fetchActiveSeatMemberIds,
  fetchAssignedProjectIdsFor,
  syncProjectSeats,
} from "@/services/projects/projectSeatsService";
import { supabase } from "@/services/supabaseClient";
import { withAdminTeamMemberIds } from "@/services/team/teamMembersService";
import { seesAllProjects } from "@/utils/shared/rbac";

const BY_NAME = { column: "project_name", ascending: true };

/** Reads and writes for one project kind. SM, dev and other projects differ only in table and columns. */
export function createProjectStore(config) {
  const { tables, select, toItem, listOrder } = config;

  /** Runs the query and adds each project's active team. */
  async function fetchList(filter, order = BY_NAME) {
    let query = supabase.from(tables.projects).select(select);
    if (filter) query = query.in(filter.column, filter.values);
    const { data, error } = await query.order(order.column, { ascending: order.ascending });
    if (error) throw error;
    const rows = data ?? [];
    const seats = await fetchActiveSeatMemberIds(tables, rows.map((row) => row.id));
    return rows.map((row) => toItem(row, seats.get(row.id) ?? []));
  }

  const fetchAll = () => fetchList(null, listOrder);
  const fetchAssignedIds = (teamMemberId) => fetchAssignedProjectIdsFor(tables, teamMemberId);

  return {
    fetchAll,
    fetchAssignedIds,
    fetchByClientId: (clientId) => fetchList({ column: "client_id", values: [clientId] }),

    async fetchById(projectId) {
      const [project] = await fetchList({ column: "id", values: [projectId] });
      return project ?? null;
    },

    /** Every project for an admin; otherwise the ones the member manages or works on. */
    async fetchScoped(teamRole, teamMemberId) {
      if (seesAllProjects(teamRole)) return fetchAll();
      const ids = teamMemberId ? await fetchAssignedIds(teamMemberId) : [];
      return ids.length > 0 ? fetchList({ column: "id", values: ids }) : [];
    },

    async create(columns, team) {
      const { data, error } = await supabase.from(tables.projects).insert(columns).select("id").single();
      if (error) throw error;
      await syncProjectSeats(tables, data.id, team.managerId, await withAdminTeamMemberIds(team.teamMemberIds ?? []));
    },

    /** `isClosed`: an inactive or completed project keeps no team. */
    async update(projectId, columns, team, isClosed) {
      // Seats first: a manager who hands the project over loses the right to change them.
      if (isClosed) {
        await endAllProjectSeats(tables, projectId);
      } else {
        const memberIds = await withAdminTeamMemberIds(team.teamMemberIds ?? []);
        await syncProjectSeats(tables, projectId, team.managerId, memberIds);
      }
      const { error } = await supabase.from(tables.projects).update(columns).eq("id", projectId);
      if (error) throw error;
    },
  };
}
