import { describe, expect, test } from "vitest";

import { getClientNeedsYouRows } from "@/utils/client-portal/clientNeedsYou";
import { groupClientPlans } from "@/utils/client-portal/clientPlans";

const NOW = new Date(2026, 11, 22, 12);
const content = (client_approval, more) => ({ client_approval, shoot_completed: false, moved_to_post_id: null, ...more });
const plan = (id, shoot_date, contents) => ({ id, plan_name: id, shoot_date, contents });
const task = (id, eta_date) => ({ id, title: id, eta_date, status: "waiting_on_client", waiting_note: "Photos", assignees: [] });
const rowsOf = (plans, tasks = []) => getClientNeedsYouRows({ plans, tasks, clientId: "c1" }, NOW);

describe("what needs the client", () => {
  test("is empty when every content is answered, shot or already a post", () => {
    const contents = [content("approved"), content("rejected"), content("pending", { shoot_completed: true }), content("pending", { moved_to_post_id: "p" })];
    expect(rowsOf([plan("done", "2026-12-24", contents)])).toEqual([]);
  });

  test("has a row for each plan with its number of contents, the next shoot first, then the tasks", () => {
    const rows = rowsOf(
      [plan("later", "2026-12-30", [content("pending"), content("pending")]), plan("sooner", "2026-12-23", [content("pending")])],
      [task("logo", "2026-12-25")],
    );
    expect(rows.map(({ title }) => title)).toEqual(["Approve 1 content", "Approve 2 contents", "logo"]);
    expect(rows[0].since).toBe("Shoot tomorrow");
    expect(rows[2].detail).toBe("Photos");
  });

  test("becomes one row with a number for more than three plans, the same number as the list shows", () => {
    const plans = [1, 2, 3, 4].map((day) => plan(`plan ${day}`, `2026-12-2${day + 4}`, [content("pending")]));
    const rows = rowsOf([...plans, plan("no date", null, [])]);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ title: "4 plans to approve", count: groupClientPlans(plans).approve.length });
  });

  test("works for a plan without a shoot date and a task without a due date", () => {
    const rows = rowsOf([plan("no date", null, [content("pending")])], [task("logo", null)]);
    expect(rows.map(({ since }) => since)).toEqual(["", ""]);
  });
});
