import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { describe, expect, test } from "vitest";
import { getKeyColumns, getTables } from "./catalog";
import { describeDatabase } from "./describeDatabase";
import { makeOrganisation } from "./fillOrganisation";
import { fillManyRows } from "./fillManyRows";
import { FILES, makeDatabase, runAsOwner } from "./testDatabase";
import { getReachableRows, getTries, readsAndSetWrites, tryAll } from "./compareAccess";

// The script that makes the rules of the live database fast. It is never in Git. Where it is missing, there is nothing to test
const ROOT = new URL("../../../", import.meta.url);
const SCRIPT = new URL("performance.private.sql", ROOT);
// The last files with the slow rules
const BEFORE = "7993fe8b";
// The files right after this script. Later scripts change more
const AFTER = "7051f4d9";
const readOldFile = (commit, name) =>
  execFileSync("git", ["show", `${commit}:supabase/migrations/${name}`], { cwd: ROOT, encoding: "utf8", maxBuffer: 1e7 });

const TIMEOUT_MS = 600_000;
// Every fourth login, to stay quick. After a change of the rules, try all of them with more rows: PROOF_ROWS=8 with
// PROOF_PART=1/4, 2/4, 3/4 and 4/4
const ROWS_PER_TABLE = Number(process.env.PROOF_ROWS ?? 2);
const [PART, PARTS] = (process.env.PROOF_PART ?? "1/4").split("/").map(Number);

describe.skipIf(!existsSync(SCRIPT))("the script that makes the rules fast", () => {
  test("everybody still reads, adds, changes and deletes the same, and the result is the same as the files", async () => {
    const script = readFileSync(SCRIPT, "utf8");
    const db = await makeDatabase(FILES.map((name) => readOldFile(BEFORE, name)));
    const organisation = await makeOrganisation(db, "alpha");
    const other = await makeOrganisation(db, "beta");
    const { logins } = await fillManyRows(db, organisation);
    const everyone = Object.entries({ ...logins, otherAdmin: other.admin, otherClient: other.clientLogin, guest: null })
      .filter((_, index) => index % PARTS === PART - 1);

    const tables = await getTables(db);
    const keys = Object.fromEntries(await Promise.all(tables.map(async (table) => [table, await getKeyColumns(db, table)])));
    const tries = await getTries(db, tables, keys, ROWS_PER_TABLE);
    const collect = async () => {
      const answers = {};
      for (const [name, login] of everyone) {
        for (const table of tables) {
          for (const sql of readsAndSetWrites(table, keys[table])) answers[`${name}: ${sql}`] = await getReachableRows(db, login, sql);
        }
        Object.assign(answers, await tryAll(db, name, login, tries));
      }
      return answers;
    };

    const before = await collect();
    await runAsOwner(db, script);
    const after = await collect();
    const different = Object.keys(before).filter((key) => before[key] !== after[key]);
    if (process.env.PROOF_ROWS) console.log(`${Object.keys(before).length} answers, ${different.length} different`);
    expect(different.slice(0, 10).map((key) => ({ key, before: before[key], after: after[key] }))).toEqual([]);

    // So the comparison means something: many tries are allowed, and many are refused
    const answers = Object.values(before);
    expect(answers.filter((answer) => answer === "1 row").length).toBeGreaterThan(100);
    expect(answers.filter((answer) => answer.startsWith("42501")).length).toBeGreaterThan(100);

    // A second run changes nothing
    await runAsOwner(db, script);
    expect(await describeDatabase(db)).toEqual(await describeDatabase(await makeDatabase(FILES.map((name) => readOldFile(AFTER, name)))));
    const [, expected] = script.match(/this must show (\d+)/);
    const { rows } = await db.query(script.slice(script.indexOf("-- Check:")));
    expect(rows).toEqual([{ finished_parts: Number(expected) }]);
  }, TIMEOUT_MS);
});
