import { expect, test } from "vitest";

import { can } from "@/utils/shared/rbac";

test.each(["editor", "sm_executive"])("%s works on tasks, and reads plans without changing the plan itself", (role) => {
  for (const action of ["create", "read", "update", "delete"]) expect(can(role, `tasks.${action}`)).toBe(true);
  expect(can(role, "productionPlans.read")).toBe(true);
  for (const action of ["create", "update", "delete"]) expect(can(role, `productionPlans.${action}`)).toBe(false);
});
