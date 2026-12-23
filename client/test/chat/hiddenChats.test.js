import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { getShownChats, hideChat, readHiddenChats } from "@/utils/chat/hiddenChats";

const KEY = "digi-carotene.chat.inboxDismissals:me";
const NOTHING = { projects: [], tasks: [], mentions: [] };
let saved;

beforeEach(() => {
  saved = {};
  vi.stubGlobal("localStorage", {
    getItem: (key) => saved[key] ?? null,
    setItem: (key, value) => {
      saved[key] = value;
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("getShownChats", () => {
  const chats = { projects: [{ id: "p1" }, { id: "p2" }], tasks: [], mentions: [{ id: "p1" }] };

  test("leaves out the hidden rows of that tab only", () => {
    const hidden = { ...NOTHING, projects: ["p1"] };
    expect(getShownChats(chats, hidden, "projects")).toEqual([{ id: "p2" }]);
    expect(getShownChats(chats, hidden, "mentions")).toEqual([{ id: "p1" }]);
  });

  test("is empty for an empty tab, and before the chats are loaded", () => {
    expect(getShownChats(chats, NOTHING, "tasks")).toEqual([]);
    expect(getShownChats(undefined, NOTHING, "mentions")).toEqual([]);
  });
});

describe("hidden chats", () => {
  test("are saved for each person under the same key and shape as before", () => {
    hideChat("me", "tasks", "t1");
    expect(hideChat("me", "mentions", "m1")).toEqual({ projects: [], tasks: ["t1"], mentions: ["m1"] });
    expect(JSON.parse(saved[KEY])).toEqual({ projects: [], tasks: ["t1"], mentions: ["m1"] });
    expect(readHiddenChats("someone-else")).toEqual(NOTHING);
  });

  test("hold a row once when it is hidden twice", () => {
    hideChat("me", "tasks", "t1");
    expect(hideChat("me", "tasks", "t1").tasks).toEqual(["t1"]);
  });

  test("are empty when the saved text is broken", () => {
    for (const text of ["{oops", "null", '"text"', '{"projects":5,"tasks":null}']) {
      saved[KEY] = text;
      expect(readHiddenChats("me")).toEqual(NOTHING);
    }
  });

  test("still hide a row when the browser blocks its storage", () => {
    const blocked = () => {
      throw new Error("blocked");
    };
    vi.stubGlobal("localStorage", { getItem: blocked, setItem: blocked });
    expect(hideChat("me", "projects", "p1")).toEqual({ ...NOTHING, projects: ["p1"] });
  });
});
