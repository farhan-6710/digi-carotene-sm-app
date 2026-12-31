import axios from "axios";
import { beforeEach, describe, expect, test, vi } from "vitest";

import "@/lib/axios";
import { saveSession } from "@/lib/session";
import { refreshSession } from "@/services/auth/authService";
import { createProjectShareLink, fetchIntakeForm, fetchSharedPlan, fetchSharedProject, sendIntakeForm } from "@/services/share/shareService";
import { canCreateShareLink } from "@/utils/share/shareAccess";

import { fakeBrowser, makeSession } from "../auth/fakeBrowser";

vi.mock("@/services/auth/authService", () => ({ refreshSession: vi.fn() }));

const ENDED = -10;

// Answers every request, and keeps them
function fakeServer(status, data) {
  const requests = [];
  axios.defaults.adapter = async (config) => {
    requests.push(config);
    const response = { status, data, config, headers: {} };
    if (status >= 400) throw new axios.AxiosError("Refused", "ERR", config, null, response);
    return response;
  };
  return requests;
}

beforeEach(() => fakeBrowser());

describe("opening a share link", () => {
  test("an unknown link is null, and any other failure is an error with the server's text", async () => {
    for (const open of [fetchSharedProject, fetchSharedPlan, fetchIntakeForm]) {
      fakeServer(404, { error: "This share link is invalid." });
      expect(await open("abc")).toBeNull();
      fakeServer(500, { error: "Something went wrong. Please try again." });
      await expect(open("abc")).rejects.toThrow("Something went wrong. Please try again.");
    }
  });

  test("an old login in the browser is not renewed and not sent", async () => {
    saveSession(makeSession("old", ENDED));
    refreshSession.mockRejectedValue(new Error("No connection"));
    const requests = fakeServer(200, { posts: [] });
    expect(await fetchSharedProject("abc")).toEqual({ posts: [] });
    await fetchSharedPlan("abc");
    await fetchIntakeForm("abc");
    await sendIntakeForm("abc", { name: "Asha" });
    expect(requests.map((request) => request.headers.Authorization)).toEqual([undefined, undefined, undefined, undefined]);
    expect(refreshSession).not.toHaveBeenCalled();

    // Making a link does need the login
    await expect(createProjectShareLink("p1")).rejects.toThrow("No connection");
  });

  test("a token with special characters stays one part of the address", async () => {
    const requests = fakeServer(200, {});
    await fetchSharedPlan("a/b?c");
    expect(requests[0].url).toMatch(/\/share\/plans\/a%2Fb%3Fc$/);
  });
});

test("only an admin or the manager of it sees the copy button", () => {
  expect(canCreateShareLink(true, "m1", "m2")).toBe(true);
  expect(canCreateShareLink(false, "m1", "m1")).toBe(true);
  expect(canCreateShareLink(false, "m1", "m2")).toBe(false);
  expect(canCreateShareLink(false, null, null)).toBe(false);
});
