import { beforeAll, describe, expect, test } from "vitest";
import { makeOrganisation } from "./fillOrganisation";
import { getOne, insert, makeDatabase, runAs, tryAs } from "./testDatabase";

// Everyone stars leads only for themselves
const db = await makeDatabase();
const NOT_ALLOWED = "42501";
let a;
let b;
beforeAll(async () => {
  a = await makeOrganisation(db, "a");
  b = await makeOrganisation(db, "b");
});

const addStar = (login, lead, member) =>
  tryAs(db, login, "insert into public.dc_lead_stars (lead_id, team_member_id) values ($1, $2) on conflict do nothing", [lead.id, member.id]);

describe("the star of a lead", () => {
  test("is seen and taken away only by who set it", async () => {
    // The admin of A has a star on this lead
    const read = (login) => tryAs(db, login, "select team_member_id from public.dc_lead_stars");
    expect((await read(a.admin)).rows).toEqual([{ team_member_id: a.adminMember.id }]);
    for (const login of [a.memberLogin, a.clientLogin]) expect((await read(login)).rows).toEqual([]);
    expect((await read(b.admin)).rows).toEqual([{ team_member_id: b.adminMember.id }]);

    const remove = (login) => tryAs(db, login, "delete from public.dc_lead_stars where lead_id = $1", [a.lead.id]);
    expect((await remove(a.memberLogin)).affectedRows).toBe(0);
    expect((await remove(b.admin)).affectedRows).toBe(0);
    expect((await remove(a.admin)).affectedRows).toBe(1);
  });

  test("can't be set for someone else, on a lead of another organisation, or by a client", async () => {
    expect((await addStar(a.memberLogin, a.lead, a.member)).affectedRows).toBe(1);
    expect((await addStar(a.admin, a.lead, a.adminMember)).affectedRows).toBe(0); // is there already
    expect((await addStar(a.memberLogin, a.lead, a.adminMember)).error.code).toBe(NOT_ALLOWED);
    expect((await addStar(b.admin, a.lead, b.adminMember)).error.code).toBe(NOT_ALLOWED);
    expect((await addStar(a.clientLogin, a.lead, a.member)).error.code).toBe(NOT_ALLOWED);
  });

  test("needs a lead that the role may read", async () => {
    const before = "update public.dc_roles set permissions = '{\"leads\": {\"read\": \"own\"}}' where not is_admin";
    const star = (lead) => tryAs(db, a.memberLogin, "insert into public.dc_lead_stars (lead_id, team_member_id) values ($1, $2)", [lead.id, a.member.id], { before });
    expect((await star(a.lead)).affectedRows).toBe(1);
    await db.query("update public.dc_leads set owner_id = $1 where id = $2", [a.adminMember.id, a.wonLead.id]);
    expect((await star(a.wonLead)).error.code).toBe(NOT_ALLOWED);
  });

  test("goes with a deleted lead", async () => {
    const lead = await runAs(db, a.admin, (tx) => insert(tx, "dc_leads", { name: "Gone" }));
    await runAs(db, a.admin, (tx) => insert(tx, "dc_lead_stars", { lead_id: lead.id, team_member_id: a.adminMember.id }));
    await runAs(db, a.admin, (tx) => tx.query("delete from public.dc_leads where id = $1", [lead.id]));
    expect(await getOne(db, "select count(*)::int as n from public.dc_lead_stars where lead_id = $1", [lead.id])).toEqual({ n: 0 });
  });

  test("is on the kept lead after a merge when either had one, for each person", async () => {
    const [kept, other] = await runAs(db, a.admin, async (tx) => {
      const leads = [await insert(tx, "dc_leads", { name: "Kept" }), await insert(tx, "dc_leads", { name: "Other" })];
      for (const lead of leads) await insert(tx, "dc_lead_stars", { lead_id: lead.id, team_member_id: a.adminMember.id });
      return leads;
    });
    await runAs(db, a.memberLogin, (tx) => insert(tx, "dc_lead_stars", { lead_id: other.id, team_member_id: a.member.id }));
    await runAs(db, a.admin, (tx) => tx.query("select public.dc_crm_merge_leads($1, $2, '{}')", [kept.id, other.id]));
    const { rows } = await db.query("select team_member_id as id from public.dc_lead_stars where lead_id = $1", [kept.id]);
    expect(rows.map(({ id }) => id).sort()).toEqual([a.adminMember.id, a.member.id].sort());
  });
});
