import { describe, expect, test } from "bun:test";

import { friendlyErrorText } from "@/shared/utils/friendlyErrorText";

describe("friendlyErrorText", () => {
  test("rewords database and network errors", () => {
    expect(friendlyErrorText('new row violates row-level security policy for table "tasks"')).toBe(
      "You don't have permission to do that.",
    );
    expect(friendlyErrorText('duplicate key value violates unique constraint "clients_email_key"')).toBe(
      "This already exists.",
    );
    expect(friendlyErrorText("TypeError: Failed to fetch")).toBe(
      "Could not reach the server. Check your connection and try again.",
    );
  });

  test("keeps the app's own readable messages", () => {
    expect(friendlyErrorText("Enter a reason for moving an overdue task.")).toBe(
      "Enter a reason for moving an overdue task.",
    );
  });
});
