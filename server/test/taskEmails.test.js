import { randomUUID } from "node:crypto";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { emailError, fakeEmail } from "./fakeEmail";
import { memberWith, memberWithout } from "./roles";
import { fakeSupabase, makeToken, send } from "./testApp";

vi.mock("nodemailer", () => ({ default: { createTransport: vi.fn() } }));

const id = (end) => `6f1c1d5e-0000-4000-8000-0000000000${end}`;
const [ME, ASHA, BINA, TASK, TASK_2, TASK_3, PARENT, PROJECT] =
  ["a1", "a2", "a3", "b1", "b2", "b3", "c2", "d1"].map(id);
const TASKS = "/rest/v1/dc_tasks";
const ASSIGNEES = "/rest/v1/dc_task_assignees";
const COMMENTS = "/rest/v1/dc_task_comments";
const BULK = "/rest/v1/rpc/dc_task_bulk";
const TEAM = [[ME, "me"], [ASHA, "asha"], [BINA, "bina"]].map(([memberId, name]) => ({
  ...memberWith(memberId, "Manager"),
  email: `${name}@example.com`,
}));
const on = (...ids) => ids.map((team_member_id) => ({ team_member_id }));
const task = (values) => ({
  id: TASK, key: "DC-12", title: "Banner", status: "todo", parent_id: null, reviewer_id: null, task_assignees: [], ...values,
});
const FORM = {
  title: "Banner", priority: "high", due_at: "2026-12-20T13:30:00.000Z", due_has_time: false, sm_project_id: PROJECT,
};

// The fake database, where a look up of team members finds only those that were asked for
function fakeDatabase(answers) {
  const calls = fakeSupabase({
    "/rest/v1/dc_profiles": [200, { team_member_id: ME, team_member: { id: ME, member_name: "Ravi" }, client: null }],
    [`GET ${ASSIGNEES}`]: [200, []],
    "GET /rest/v1/dc_task_followers": [200, []],
    ...answers,
  });
  const answer = globalThis.fetch;
  vi.stubGlobal("fetch", async (input, options) => {
    const res = await answer(input, options);
    if (!String(input).includes("/dc_team_members")) return res;
    const ids = new URL(input).searchParams.get("id");
    return Response.json(TEAM.filter((member) => ids.includes(member.id)));
  });
  return calls;
}

let token;
let emails;
const request = async (method, address, body) => (await send(method, address, { token, body })).statusCode;
const pause = () => new Promise((resolve) => setTimeout(resolve, 50));

// Wait for the emails, as "who: subject" and the page the button opens, and see that no other one follows
async function expectEmails(expected) {
  const found = () =>
    emails.map(({ to, subject, html }) => [
      `${to[0].address.split("@")[0]}: ${subject}`,
      html.match(/href="http:\/\/localhost:5173\/team-portal\/tasks([^"]*)"/)?.[1],
    ]);
  await vi.waitFor(() => expect(found()).toEqual(expected));
  await pause();
  expect(found()).toEqual(expected);
}

beforeEach(async () => {
  token = await makeToken();
  emails = fakeEmail();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("someone who is put on a task gets an email", () => {
  test("for a new task, but not the person who made it", async () => {
    fakeDatabase({ [`POST ${TASKS}`]: [201, task()], [`GET ${TASKS}`]: [200, [task()]] });
    expect(await request("POST", "/tasks", { ...FORM, assignee_ids: [ME, ASHA, BINA] })).toBe(201);
    await expectEmails([
      ['asha: Ravi put you on the task "Banner"', `/${TASK}`],
      ['bina: Ravi put you on the task "Banner"', `/${TASK}`],
    ]);
  });

  test("for a new subtask, with a button to the subtask", async () => {
    const subtask = task({ id: TASK_2, title: "Draft", parent_id: TASK });
    fakeDatabase({
      [`POST ${TASKS}`]: [201, subtask],
      [`GET ${TASKS}?select=id&`]: [200, [{ id: TASK }]],
      [`GET ${TASKS}`]: [200, [subtask]],
    });
    expect(await request("POST", `/tasks/${TASK}/subtasks`, { ...FORM, assignee_ids: [ASHA] })).toBe(201);
    await expectEmails([['asha: Ravi put you on the task "Draft"', `/${TASK}/subtasks/${TASK_2}`]]);
  });

  test("after a change only when they were not on it before", async () => {
    fakeDatabase({ [`GET ${ASSIGNEES}`]: [200, on(ASHA)], [`GET ${TASKS}`]: [200, [task()]] });
    expect(await request("PUT", `/tasks/${TASK}`, { assignee_ids: [ASHA, BINA] })).toBe(200);
    await expectEmails([['bina: Ravi put you on the task "Banner"', `/${TASK}`]]);
  });

  test("not when the task is done or cancelled, or when the save was refused", async () => {
    for (const status of ["done", "cancelled"]) {
      const calls = fakeDatabase({ [`GET ${TASKS}`]: [200, [task({ status })]] });
      expect(await request("PUT", `/tasks/${TASK}`, { assignee_ids: [ASHA] })).toBe(200);
      await vi.waitFor(() => expect(calls.some((call) => call.method === "GET" && call.path.startsWith(TASKS))).toBe(true));
    }
    fakeDatabase({ [`PATCH ${TASKS}`]: [200, []], [`GET ${TASKS}`]: [200, [task()]] });
    expect(await request("PUT", `/tasks/${TASK}`, { title: "New", version: 1, assignee_ids: [ASHA] })).toBe(409);
    await expectEmails([]);
  });

  test("not when the people before the change can't be read, but the change is saved", async () => {
    const calls = fakeDatabase({ [`PATCH ${TASKS}`]: [200, [{ id: TASK }]], [`GET ${TASKS}`]: [200, [task()]] });
    const answer = globalThis.fetch;
    let isFirst = true;
    vi.stubGlobal("fetch", (input, options) => {
      if (!isFirst || !String(input).includes(ASSIGNEES)) return answer(input, options);
      isFirst = false;
      return Promise.resolve(Response.json({ code: "XX000", message: "broken" }, { status: 500 }));
    });
    expect(await request("PUT", `/tasks/${TASK}`, { title: "New", assignee_ids: [ASHA] })).toBe(200);
    expect(calls.find((call) => call.method === "PATCH").body).toEqual({ title: "New" });
    await expectEmails([]);
  });

  test("once for a copy, also when they are on several of its subtasks", async () => {
    const copy = task({ id: TASK_2, title: "Copy of Banner" });
    fakeDatabase({
      [`POST ${TASKS}`]: [201, copy],
      [`GET ${TASKS}?select=id%2Ctitle%2Cdescription`]: [200, [{ ...task(FORM), task_assignees: on(ASHA), task_followers: [] }]],
      [`GET ${TASKS}`]: [200, [copy]],
    });
    const answer = globalThis.fetch;
    const subtasks = [on(ASHA, BINA), on(BINA)].map((task_assignees) => ({ ...task(FORM), task_assignees, task_followers: [] }));
    vi.stubGlobal("fetch", (input, options) =>
      String(input).includes("parent_id=eq.") ? Promise.resolve(Response.json(subtasks)) : answer(input, options),
    );
    expect(await request("POST", `/tasks/${TASK}/copy`)).toBe(201);
    await expectEmails([
      ['asha: Ravi put you on the task "Copy of Banner"', `/${TASK_2}`],
      ['bina: Ravi put you on the task "Copy of Banner"', `/${TASK_2}`],
    ]);
  });
});

test("someone whose role can't open tasks gets no email", async () => {
  const team = [{ ...memberWithout(ASHA, "tasks"), email: "asha@example.com" }, TEAM[2]];
  fakeDatabase({ [`POST ${TASKS}`]: [201, task()], [`GET ${TASKS}`]: [200, [task()]] });
  const answer = globalThis.fetch;
  vi.stubGlobal("fetch", (input, options) =>
    String(input).includes("/dc_team_members") ? Promise.resolve(Response.json(team)) : answer(input, options),
  );
  await request("POST", "/tasks", { ...FORM, assignee_ids: [ASHA, BINA] });
  await expectEmails([['bina: Ravi put you on the task "Banner"', `/${TASK}`]]);
});

describe("a review", () => {
  const status = (action) => request("PUT", `/tasks/${TASK}/status`, { action, note: "Secret reason" });

  test("that is asked for emails the reviewer", async () => {
    fakeDatabase({ [`GET ${TASKS}`]: [200, [task({ status: "in_review", reviewer_id: ASHA, task_assignees: on(BINA) })]] });
    expect(await status("send_for_review")).toBe(200);
    await expectEmails([['asha: Ravi asks you to review the task "Banner"', `/${TASK}`]]);
  });

  test("that asks for changes emails the people on the task, without the reason", async () => {
    fakeDatabase({ [`GET ${TASKS}`]: [200, [task({ status: "in_progress", reviewer_id: ME, task_assignees: on(ME, ASHA, BINA) })]] });
    expect(await status("request_changes")).toBe(200);
    await expectEmails([
      ['asha: Ravi asked for changes in the task "Banner"', `/${TASK}`],
      ['bina: Ravi asked for changes in the task "Banner"', `/${TASK}`],
    ]);
    expect(emails[0].html).not.toContain("Secret");
  });

  test("another status, or one that the database refused, emails nobody", async () => {
    fakeDatabase({ [`GET ${TASKS}`]: [200, [task({ status: "in_review", reviewer_id: ASHA, task_assignees: on(BINA) })]] });
    expect(await status("start")).toBe(200);
    fakeDatabase({ "/rest/v1/rpc": [400, { code: "P0001", message: "Not allowed.", details: null }] });
    expect(await status("send_for_review")).toBe(400);
    await expectEmails([]);
  });
});

describe("a change of many tasks sends one email per person", () => {
  const ids = [TASK, TASK_2, TASK_3];
  const change = (action, values) => request("PUT", "/tasks/bulk", { ids, action, values });
  const saved = (previous) => ids.map((task_id, index) => ({ task_id, ok: true, error: null, previous: previous?.[index] ?? null }));
  // The database answers only the tasks that were asked for
  const fakeBulk = (results, tasks) => {
    const calls = fakeDatabase({ [BULK]: [200, results] });
    const answer = globalThis.fetch;
    vi.stubGlobal("fetch", async (input, options) => {
      const res = await answer(input, options);
      const asked = new URL(input).searchParams.get("id");
      return String(input).includes(`${TASKS}?`) ? Response.json(tasks.filter((row) => asked.includes(row.id))) : res;
    });
    return calls;
  };

  test("who is put on them, not counting closed tasks, those that failed and those they were on", async () => {
    const tasks = ids.map((taskId) => task({ id: taskId, title: `Task ${taskId.slice(-1)}` }));
    const values = { team_member_id: ASHA, mode: "add" };
    fakeBulk(saved(ids.map(() => ({ team_member_ids: [BINA] }))), tasks);
    expect(await change("assignee", values)).toBe(200);
    await expectEmails([["asha: Ravi put you on 3 tasks", ""]]);

    emails.length = 0;
    const [first, second] = saved([{ team_member_ids: [] }, { team_member_ids: [ASHA] }]);
    fakeBulk([first, second, { task_id: TASK_3, ok: false, error: "Not allowed.", previous: null }], tasks);
    await change("assignee", values);
    await expectEmails([['asha: Ravi put you on the task "Task 1"', `/${TASK}`]]);

    emails.length = 0;
    fakeBulk(saved(ids.map(() => ({ team_member_ids: [] }))), [...tasks.slice(0, 2), task({ id: TASK_3, status: "done" })]);
    await change("assignee", values);
    await expectEmails([["asha: Ravi put you on 2 tasks", ""]]);
  });

  test("the reviewers of tasks that go to review", async () => {
    const inReview = (taskId, reviewer_id) => task({ id: taskId, status: "in_review", reviewer_id });
    fakeBulk(saved(), [inReview(TASK, ASHA), inReview(TASK_2, BINA), inReview(TASK_3, ASHA)]);
    expect(await change("status", { action: "send_for_review" })).toBe(200);
    await expectEmails([
      ["asha: Ravi asks you to review 2 tasks", ""],
      ['bina: Ravi asks you to review the task "Banner"', `/${TASK_2}`],
    ]);
  });

  test("a new reviewer, only for the tasks that are in review now", async () => {
    const tasks = [task({ status: "in_review", reviewer_id: ASHA }), task({ id: TASK_2, reviewer_id: ASHA }),
      task({ id: TASK_3, status: "in_review", reviewer_id: ASHA })];
    fakeBulk(saved([{ reviewer_id: BINA }, { reviewer_id: null }, { reviewer_id: ASHA }]), tasks);
    expect(await change("reviewer", { reviewer_id: ASHA })).toBe(200);
    await expectEmails([['asha: Ravi asks you to review the task "Banner"', `/${TASK}`]]);
  });

  test("the people on tasks that need changes", async () => {
    const tasks = [task({ task_assignees: on(ASHA, BINA) }), task({ id: TASK_2, task_assignees: on(ASHA) }),
      task({ id: TASK_3, task_assignees: on(ME) })];
    fakeBulk(saved(), tasks);
    expect(await change("status", { action: "request_changes", note: "Secret reason" })).toBe(200);
    await expectEmails([
      ["asha: Ravi asked for changes in 2 tasks", ""],
      ['bina: Ravi asked for changes in the task "Banner"', `/${TASK}`],
    ]);
  });

  test("and an undo emails nobody", async () => {
    fakeBulk(saved(), ids.map((taskId) => task({ id: taskId, status: "in_review", reviewer_id: ASHA })));
    const before = { reviewer_id: ASHA, team_member_ids: [ASHA] };
    expect(await change("restore", Object.fromEntries(ids.map((taskId) => [taskId, before])))).toBe(200);
    await expectEmails([]);
  });
});

describe("a comment", () => {
  const COMMENTS_PATH = `/${TASK}#comments`;
  // Each test has another comment, because the server remembers who was told about one
  let commentId;
  beforeEach(() => {
    commentId = randomUUID();
  });
  const write = (body) => request("POST", `/tasks/${TASK}/comments`, { body: "Secret text", ...body });
  const change = (body) => request("PUT", `/task-comments/${commentId}`, { body: "Secret text", ...body });
  const database = (comment) => ({
    [`GET ${TASKS}`]: [200, task()],
    [`POST ${COMMENTS}`]: [201, { id: commentId }],
    [`GET ${COMMENTS}`]: [200, [comment]],
    [`PATCH ${COMMENTS}`]: [200, [{ id: commentId }]],
  });

  test("emails who it mentions, without the title of the task or the text", async () => {
    const calls = fakeDatabase(database());
    expect(await write({ mentioned_team_member_ids: [ME, ASHA] })).toBe(201);
    await expectEmails([["asha: Ravi mentioned you in a comment on DC-12", COMMENTS_PATH]]);
    expect(emails[0].html).not.toMatch(/Banner|Secret/);
    expect(calls.filter((call) => call.path.startsWith(TASKS)).at(-1).path).not.toContain("title");
  });

  test("that is a reply emails the author of the comment above it, also without the text", async () => {
    fakeDatabase(database({ id: PARENT, author_team_member_id: BINA }));
    expect(await write({ parent_comment_id: PARENT, mentioned_team_member_ids: [ASHA] })).toBe(201);
    await expectEmails([
      ["asha: Ravi mentioned you in a comment on DC-12", COMMENTS_PATH],
      ["bina: Ravi replied to your comment on DC-12", COMMENTS_PATH],
    ]);
    expect(emails[1].html).not.toMatch(/Banner|Secret/);
  });

  test("that is a reply and mentions that author emails them once", async () => {
    fakeDatabase(database({ id: PARENT, author_team_member_id: BINA }));
    await write({ parent_comment_id: PARENT, mentioned_team_member_ids: [BINA] });
    await expectEmails([["bina: Ravi mentioned you in a comment on DC-12", COMMENTS_PATH]]);
  });

  test("that is a reply to oneself or to a client emails nobody", async () => {
    for (const author_team_member_id of [ME, null]) {
      fakeDatabase(database({ id: PARENT, author_team_member_id }));
      expect(await write({ parent_comment_id: PARENT })).toBe(201);
    }
    await expectEmails([]);
  });

  test("that is changed emails only the people who are new in it, and not its author", async () => {
    const before = { task_id: TASK, author_team_member_id: ME, mentioned_team_member_ids: [ASHA] };
    fakeDatabase(database(before));
    expect(await change({ mentioned_team_member_ids: [ASHA, BINA] })).toBe(200);
    await expectEmails([["bina: Ravi mentioned you in a comment on DC-12", COMMENTS_PATH]]);

    emails.length = 0;
    commentId = randomUUID();
    fakeDatabase(database({ ...before, author_team_member_id: BINA }));
    expect(await change({ mentioned_team_member_ids: [ASHA, BINA] })).toBe(200);
    expect(await change({})).toBe(200);
    await expectEmails([]);
  });

  test("tells nobody twice, also when a name is taken out and added again", async () => {
    fakeDatabase(database({ id: PARENT, author_team_member_id: BINA }));
    await write({ parent_comment_id: PARENT, mentioned_team_member_ids: [ASHA] });
    await vi.waitFor(() => expect(emails).toHaveLength(2));
    fakeDatabase(database({ task_id: TASK, author_team_member_id: ME, mentioned_team_member_ids: [] }));
    expect(await change({ mentioned_team_member_ids: [ASHA, BINA] })).toBe(200);
    await pause();
    expect(emails).toHaveLength(2);
  });

  test("is changed also when who it mentioned before can't be read, without an email", async () => {
    fakeDatabase({ ...database(), [`GET ${COMMENTS}`]: [500, { code: "XX000", message: "broken" }] });
    expect(await change({ mentioned_team_member_ids: [ASHA] })).toBe(200);
    await expectEmails([]);
  });
});

test("an email that fails does not fail the save", async () => {
  emails = fakeEmail(() => {
    throw emailError("ETIMEDOUT");
  });
  fakeDatabase({ [`POST ${TASKS}`]: [201, task()], [`GET ${TASKS}`]: [200, [task()]] });
  expect(await request("POST", "/tasks", { ...FORM, assignee_ids: [ASHA] })).toBe(201);
  await vi.waitFor(() => expect(emails).toHaveLength(1));

  // Also when the tasks for the email can't be loaded
  fakeDatabase({ [`POST ${TASKS}`]: [201, task()], [`GET ${TASKS}`]: [500, { code: "XX000", message: "broken" }] });
  expect(await request("POST", "/tasks", { ...FORM, assignee_ids: [ASHA] })).toBe(201);
  await vi.waitFor(() => expect(console.error).toHaveBeenCalledWith("An email alert failed: broken"));
});
