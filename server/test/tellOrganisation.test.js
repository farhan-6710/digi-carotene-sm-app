import { readdirSync, readFileSync } from "node:fs";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { io } from "../lib/socket";
import { createUserClient } from "../lib/supabase";
import { tellOrganisation } from "../lib/tellOrganisation";
import { fakeSupabase, ORGANISATION_ID } from "./fakeSupabase";

const CURRENT = "/rest/v1/rpc/dc_current_organisation_id";
const OTHER_ORGANISATION = "6f1c1d5e-0000-4000-8000-0000000000f1";
const locals = () => ({ supabase: createUserClient("token") });

// Connects someone without a network. Returns the messages that reach them
function connect(socketId, organisationId) {
  const messages = [];
  const { adapter, sockets } = io.sockets;
  adapter.addAll(socketId, new Set([socketId, organisationId]));
  sockets.set(socketId, { id: socketId, client: { writeToEngine: (packet) => messages.push(packet.join()) }, notifyOutgoingListeners() {} });
  return messages;
}

let logged;
beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  vi.restoreAllMocks();
  for (const socketId of ["own", "other"]) {
    io.sockets.adapter.delAll(socketId);
    io.sockets.sockets.delete(socketId);
  }
});

test("a message reaches the own organisation and no other", async () => {
  const own = connect("own", ORGANISATION_ID);
  const other = connect("other", OTHER_ORGANISATION);
  fakeSupabase();
  await tellOrganisation(locals(), "tasks-changed");
  expect(own).toEqual(['2["tasks-changed"]']);
  expect(other).toEqual([]);
});

test("someone without an organisation tells nobody", async () => {
  const own = connect("own", ORGANISATION_ID);
  fakeSupabase({ [CURRENT]: [200, null] });
  await tellOrganisation(locals(), "tasks-changed");
  expect(own).toEqual([]);
});

test("an organisation that was read before is used, also when the person has none any more", async () => {
  const own = connect("own", ORGANISATION_ID);
  fakeSupabase({ [CURRENT]: [200, null] });
  await tellOrganisation({ ...locals(), organisationId: ORGANISATION_ID }, "tasks-changed");
  expect(own).toHaveLength(1);
});

test("a failure is logged and never thrown", async () => {
  fakeSupabase({ [CURRENT]: [400, { code: "XX000", message: "broken", details: null }] });
  await tellOrganisation(locals(), "tasks-changed");
  expect(logged).toHaveBeenCalledWith("A live message was not sent: broken");
});

test("no controller sends a live message to everyone", () => {
  const folder = new URL("../controllers/", import.meta.url);
  for (const file of readdirSync(folder).filter((name) => name.endsWith(".js"))) {
    const code = readFileSync(new URL(file, folder), "utf8");
    expect(code, `${file} must use tellOrganisation`).not.toMatch(/\bio\s*\.|lib\/socket/);
  }
});
