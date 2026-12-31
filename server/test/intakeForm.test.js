import { beforeEach, expect, test, vi } from "vitest";

import { fakeSupabase, makeToken, send } from "./testApp";

const FORM = "/rest/v1/rpc/dc_intake_form";
const ORGANISATION = { organisation_name: "Sunrise Media", email: "hello@sunrise.in", logo_url: null };
const VISITOR = { name: " Asha ", phone: "98765 43210", email: " Asha@Example.com ", company: "", message: " Hello ", topic: "" };
// Another address for each test, because the limit counts them together
const post = (body, address) => send("POST", "/share/forms/abc", { body, address });

beforeEach(() => vi.spyOn(console, "error").mockImplementation(() => {}));

test("a guest opens the form and sees only the organisation", async () => {
  const calls = fakeSupabase({ [FORM]: [200, ORGANISATION] });
  expect((await send("GET", "/share/forms/abc")).json()).toEqual({ organisation: ORGANISATION });
  expect(calls).toEqual([expect.objectContaining({ body: { p_token: "abc" } })]);
});

test("what is sent is cleaned, without anything the form does not have, and the answer says nothing about leads", async () => {
  const calls = fakeSupabase({ [FORM]: [200, ORGANISATION] });
  const answer = await post({ ...VISITOR, owner_id: "someone", stage: "won" }, "10.1.0.1");
  expect([answer.statusCode, answer.json()]).toEqual([201, { success: true }]);
  expect(calls[0].body).toEqual({
    p_token: "abc",
    p_answers: { name: "Asha", phone: "+91 98765 43210", email: "asha@example.com", company: null, message: "Hello", topic: null },
  });
});

test("the hidden field is passed on, so the database can leave out a bot", async () => {
  const calls = fakeSupabase({ [FORM]: [200, ORGANISATION] });
  expect((await post({ ...VISITOR, topic: "Buy" }, "10.1.0.2")).statusCode).toBe(201);
  expect(calls[0].body.p_answers.topic).toBe("Buy");
});

test("values that are not valid are refused before asking the database", async () => {
  const calls = fakeSupabase();
  const problems = [
    [{ name: " " }, "Enter your name."],
    [{ name: 5 }, "Enter your name."],
    [{ phone: "", email: "" }, "Add a phone number or an email."],
    [{ phone: "12345" }, "Enter a valid phone number."],
    [{ email: "asha@example" }, "Enter a valid email address."],
  ];
  for (const [change, error] of problems) {
    const answer = await post({ ...VISITOR, ...change }, "10.1.0.3");
    expect([answer.statusCode, answer.json()]).toEqual([400, { error }]);
  }
  expect(calls).toHaveLength(0);
});

test("a form that is not there is the same 404 when it is opened and sent", async () => {
  fakeSupabase({ [FORM]: [200, null] });
  const answers = [await send("GET", "/share/forms/abc"), await post(VISITOR, "10.1.0.4")];
  for (const answer of answers) {
    expect([answer.statusCode, answer.json()]).toEqual([404, { error: "This form is not available any more." }]);
  }
});

test("10 tries per address in 15 minutes, and nobody else is held up", async () => {
  fakeSupabase({ [FORM]: [200, ORGANISATION] });
  for (let index = 0; index < 10; index += 1) expect((await post(VISITOR, "10.1.0.5")).statusCode).toBe(201);
  expect((await post(VISITOR, "10.1.0.5")).statusCode).toBe(429);
  expect((await post(VISITOR, "10.1.0.6")).statusCode).toBe(201);
  expect((await send("GET", "/share/forms/abc", { address: "10.1.0.5" })).statusCode).toBe(200);
});

test("a new link is made by the server, for who may change the CRM settings", async () => {
  const token = await makeToken();
  const SETTINGS = "/rest/v1/dc_crm_settings";
  const calls = fakeSupabase({ [SETTINGS]: [200, [{ form_token: "new" }]] });
  const answer = await send("POST", "/crm-settings/form-link", { token, body: { form_token: "abc" } });
  expect(answer.json()).toEqual({ form_token: "new" });
  expect(calls.find(({ method }) => method === "PATCH").body).toEqual({ form_token: expect.stringMatching(/^[0-9a-f-]{36}$/) });

  fakeSupabase({ [SETTINGS]: [200, []] });
  expect((await send("POST", "/crm-settings/form-link", { token })).statusCode).toBe(404);
  expect((await send("POST", "/crm-settings/form-link")).statusCode).toBe(401);
});
