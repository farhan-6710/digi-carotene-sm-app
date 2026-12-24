import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, send } from "./testApp";

const THIS_COMPUTER = "127.0.0.1";
const LOGIN = { body: { name: "Manager" }, address: THIS_COMPUTER };

beforeEach(() => {
  vi.stubEnv("APP_ENV", "development");
  vi.stubEnv("TEST_ACCOUNTS", "\nAdmin | admin@example.com | one@1\nManager | manager@example.com | two@2\n");
});
afterEach(() => vi.unstubAllEnvs());

test("the list has only names, never an email or password", async () => {
  const answer = await send("GET", "/auth/test-accounts", { address: THIS_COMPUTER });
  expect(answer.json()).toEqual([{ name: "Admin" }, { name: "Manager" }]);
});

test("signs in with the email and password of the chosen account", async () => {
  const user = { id: "1", email: "manager@example.com" };
  const calls = fakeSupabase({
    "/auth/v1/token": [200, { access_token: "a", refresh_token: "b", expires_in: 3600, user }],
  });
  const answer = await send("POST", "/auth/test-login", LOGIN);
  expect(answer.json()).toMatchObject({ access_token: "a", refresh_token: "b" });
  expect(calls[0].body).toEqual({ email: "manager@example.com", password: "two@2" });
});

test("an account that is not in the list is refused", async () => {
  const calls = fakeSupabase();
  const answer = await send("POST", "/auth/test-login", { ...LOGIN, body: { name: "Someone" } });
  expect(answer.statusCode).toBe(404);
  expect(calls).toHaveLength(0);
});

test.each([undefined, "", "production"])("does not exist when APP_ENV is %s, as on the live server", async (value) => {
  vi.stubEnv("APP_ENV", value);
  const calls = fakeSupabase();
  expect((await send("GET", "/auth/test-accounts", { address: THIS_COMPUTER })).statusCode).toBe(404);
  expect((await send("POST", "/auth/test-login", LOGIN)).statusCode).toBe(404);
  expect(calls).toHaveLength(0);
});

test("does not exist for another computer on the same network", async () => {
  const calls = fakeSupabase();
  const answer = await send("POST", "/auth/test-login", { ...LOGIN, address: "192.168.1.20" });
  expect(answer.statusCode).toBe(404);
  expect(calls).toHaveLength(0);
});
