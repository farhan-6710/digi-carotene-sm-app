import { beforeEach, describe, expect, test } from "vitest";
import { makeOrganisation } from "./fillOrganisation";
import { insert, makeDatabase, runAs, signUp, tryAs } from "./testDatabase";

const db = await makeDatabase();
let number = 0;
let a;
let b;
beforeEach(async () => {
  number += 1;
  a = await makeOrganisation(db, `a${number}`);
  b = await makeOrganisation(db, `b${number}`);
  await db.query("delete from public.dc_notifications");
});

const run = (login, sql, values) => runAs(db, login, (tx) => tx.query(sql, values));
const add = (login, table, row) => runAs(db, login, (tx) => insert(tx, table, row));
const addContent = (values) => add(a.admin, "dc_production_plan_items", { production_plan_id: a.plan.id, item_name: "Hook", ...values });
const setApproval = (login, id, approval) => run(login, "update public.dc_production_plan_items set client_approval = $2 where id = $1", [id, approval]);
const comment = (values) => add(a.admin, "dc_task_comments", { task_id: a.task.id, author_team_member_id: a.adminMember.id, body: "Hi", ...values });
// What a login reads: the type and the count of each
const read = async (login) => (await run(login, "select type, count from public.dc_notifications order by created_at, id")).rows;
// The types that were written for the client of A, also those they may not read
const getWritten = async () =>
  (await db.query("select type from public.dc_notifications where recipient_client_id = $1 order by created_at", [a.client.id])).rows.map(({ type }) => type);

describe("content that needs the approval of the client", () => {
  test("is one notification for the plan, with how many contents wait", async () => {
    await setApproval(a.clientLogin, a.item.id, "approved");
    await run(a.admin, `insert into public.dc_production_plan_items (production_plan_id, item_name) values ($1, 'A'), ($1, 'B')`, [a.plan.id]);
    expect(await read(a.clientLogin)).toEqual([{ type: "approval_needed", count: 2 }]);
    await addContent();
    expect(await read(a.clientLogin)).toEqual([{ type: "approval_needed", count: 3 }]);
  });

  test("is a new notification after the last one was read", async () => {
    await addContent();
    await run(a.clientLogin, "update public.dc_notifications set read_at = now()");
    await addContent();
    expect(await read(a.clientLogin)).toHaveLength(2);
  });

  test("tells when the team asks again, and not what the client does or what waits already", async () => {
    await setApproval(a.clientLogin, a.item.id, "rejected");
    await setApproval(a.clientLogin, a.item.id, "pending");
    await setApproval(a.admin, a.item.id, "pending");
    await addContent({ client_approval: "approved" });
    expect(await getWritten()).toEqual([]);
    await setApproval(a.clientLogin, a.item.id, "rejected");
    await setApproval(a.admin, a.item.id, "pending");
    expect(await getWritten()).toEqual(["approval_needed"]);
  });
});

describe("a shoot", () => {
  const change = (login, set) => run(login, `update public.dc_shoot_bookings set ${set} where id = $1`, [a.shoot.id]);

  test("that the team moves, completes or cancels is told, its notes are not", async () => {
    await change(a.admin, "notes = 'Bring lights'");
    await change(a.admin, "start_time = '11:00'");
    await change(a.admin, "status = 'completed'");
    expect(await getWritten()).toEqual(["shoot_moved", "shoot_completed"]);
    await run(b.admin, "update public.dc_shoot_bookings set status = 'cancelled'");
    expect(await read(b.clientLogin)).toEqual([{ type: "shoot_cancelled", count: 1 }]);
  });

  test("that is completed is not told to the team", async () => {
    await change(a.admin, "status = 'completed'");
    expect(await read(a.memberLogin)).toEqual([]);
  });

  test("that the client cancels is told only to the team", async () => {
    await change(a.clientLogin, "status = 'cancelled'");
    expect(await getWritten()).toEqual([]);
    expect(await read(a.memberLogin)).toEqual([{ type: "shoot_cancelled", count: 1 }]);
  });
});

describe("a comment", () => {
  test("of the team on a visible task is told, until it is deleted", async () => {
    const { id } = await comment();
    expect(await read(a.clientLogin)).toEqual([{ type: "comment", count: 1 }]);
    await run(a.admin, "update public.dc_task_comments set deleted_at = now() where id = $1", [id]);
    expect(await getWritten()).toEqual([]);
  });

  test("of the client, on a hidden task or on a subtask is not told", async () => {
    await add(a.clientLogin, "dc_task_comments", { task_id: a.task.id, author_client_id: a.client.id, body: "Hi" });
    await comment({ task_id: a.devTask.id });
    const { rows } = await db.query("select id, client_visible from public.dc_tasks where parent_id = $1", [a.task.id]);
    expect(rows[0].client_visible).toBe(true);
    await comment({ task_id: rows[0].id });
    expect(await getWritten()).toEqual([]);
  });
});

describe("the notifications of a client", () => {
  const addAll = async () => {
    await addContent();
    await run(a.admin, "update public.dc_shoot_bookings set start_time = '11:00' where id = $1", [a.shoot.id]);
    await comment();
  };

  test("are read by nobody else: the team, another client, another organisation", async () => {
    const email = `second${number}@test.test`;
    await add(a.admin, "dc_clients", { client_name: "Second", email });
    const secondClient = await signUp(db, email);
    await addAll();
    expect(await read(a.clientLogin)).toHaveLength(3);
    for (const login of [secondClient, b.admin, b.clientLogin]) expect(await read(login)).toEqual([]);
    for (const login of [a.admin, a.memberLogin]) {
      expect((await run(login, "select 1 from public.dc_notifications where recipient_client_id is not null")).rows).toEqual([]);
    }
  });

  test("are hidden when the client can't open the task, plan or shoot any more", async () => {
    await addAll();
    const { id } = await add(a.admin, "dc_clients", { client_name: "Other" });
    await run(a.admin, "update public.dc_tasks set client_visible = false where id = $1", [a.task.id]);
    expect((await read(a.clientLogin)).map(({ type }) => type)).not.toContain("comment");
    await run(a.admin, "update public.dc_production_plans set client_id = $2 where id = $1", [a.plan.id, id]);
    expect((await read(a.clientLogin)).map(({ type }) => type)).toEqual(["shoot_moved"]);
    await db.query("update public.dc_shoot_bookings set client_id = $2 where id = $1", [a.shoot.id, id]);
    expect(await read(a.clientLogin)).toEqual([]);
  });

  test("are marked as read only by that client, who changes nothing else", async () => {
    await addAll();
    const MARK = "update public.dc_notifications set read_at = now() where recipient_client_id is not null";
    for (const login of [a.admin, a.memberLogin, b.admin, b.clientLogin]) expect((await tryAs(db, login, MARK)).affectedRows).toBe(0);
    expect((await tryAs(db, a.clientLogin, MARK)).affectedRows).toBe(3);

    for (const [sql, values] of [
      ["update public.dc_notifications set text = 'x'"],
      ["update public.dc_notifications set recipient_client_id = $1", [b.client.id]],
      ["delete from public.dc_notifications"],
      ["insert into public.dc_notifications (recipient_client_id, type, task_id) values ($1, 'comment', $2)", [a.client.id, a.task.id]],
    ]) expect((await tryAs(db, a.clientLogin, sql, values)).error.code, sql).toBe("42501");
  });

  test("marking all as read touches none of the team, and the other way round", async () => {
    await addAll();
    await comment({ mentioned_team_member_ids: [a.member.id] });
    const MARK_ALL = "update public.dc_notifications set read_at = now() where read_at is null";
    const count = async (login) => (await run(login, "select 1 from public.dc_notifications where read_at is null")).rows.length;
    const ofClient = await count(a.clientLogin);
    await run(a.memberLogin, MARK_ALL);
    expect([await count(a.memberLogin), await count(a.clientLogin)]).toEqual([0, ofClient]);
    await comment({ mentioned_team_member_ids: [a.member.id] });
    await run(a.clientLogin, MARK_ALL);
    expect([await count(a.memberLogin), await count(a.clientLogin)]).toEqual([1, 0]);
  });
});

test("a notification is for one team member or one client, never both or nobody", async () => {
  const write = (member, client) =>
    db.query("insert into public.dc_notifications (recipient_id, recipient_client_id, type, task_id) values ($1, $2, 'comment', $3)", [member, client, a.task.id]);
  await expect(write(a.member.id, a.client.id)).rejects.toThrow("dc_notifications_check1");
  await expect(write(null, null)).rejects.toThrow("dc_notifications_check1");
});
