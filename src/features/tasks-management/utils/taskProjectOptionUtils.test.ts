import { describe, expect, test } from "bun:test";

import { buildTaskProjectOptions } from "@/features/tasks-management/utils/taskProjectOptionUtils";

const acme = { id: "c1", client_name: "Acme" };

describe("buildTaskProjectOptions", () => {
  test("lists active projects of each kind in SM, dev, other order", () => {
    const options = buildTaskProjectOptions({
      sm: [{ id: "s1", project_name: "Social", is_active: true, client_id: "c1", clients: acme }],
      dev: [{ id: "d1", project_name: "Site", is_active: true, client_id: "c1", clients: acme }],
      other: [{ id: "o1", project_name: "Print", is_active: true, client_id: null, clients: null }],
    });
    expect(options.map((option) => option.label)).toEqual(["Social (Acme)", "Site (Acme)", "Print"]);
    expect(options[1]).toMatchObject({ group: "Development projects", clientId: "c1" });
    expect(options[2].clientId).toBeNull();
  });

  test("skips inactive projects", () => {
    const options = buildTaskProjectOptions({
      sm: [{ id: "s1", project_name: "Old", is_active: false, client_id: "c1" }],
      dev: [],
      other: [],
    });
    expect(options).toEqual([]);
  });
});
