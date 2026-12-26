import { expect, test } from "vitest";

import { COMPANY_EMAIL_DOMAINS } from "@/constants/team/adminSecurity";
import { isFlaggedAdmin } from "@/utils/team/adminSecurityUtils";

const admin = { id: "r1", name: "Admin", is_admin: true };
const editor = { id: "r2", name: "Editor", is_admin: false };

test("only an admin without a company email is named", () => {
  expect(isFlaggedAdmin({ email: "asha@example.com", role: admin })).toBe(true);
  expect(isFlaggedAdmin({ email: `asha@${COMPANY_EMAIL_DOMAINS[0]}`, role: admin })).toBe(false);
  expect(isFlaggedAdmin({ email: "asha@example.com", role: editor })).toBe(false);
  expect(isFlaggedAdmin({ email: "asha@example.com", role: null })).toBe(false);
});
