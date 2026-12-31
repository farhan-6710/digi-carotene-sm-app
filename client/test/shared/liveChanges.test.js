import { afterEach, beforeEach, expect, test, vi } from "vitest";

import { QUERY_KEYS } from "@/constants/shared/queryKeys";

const { socket, options } = vi.hoisted(() => {
  const handlers = {};
  return {
    options: {},
    socket: {
      active: true,
      connect: vi.fn(),
      disconnect: vi.fn(),
      on: (event, handler) => (handlers[event] = handler),
      receive: (event) => handlers[event](),
    },
  };
});
vi.mock("socket.io-client", () => ({
  io: (_address, given) => {
    Object.assign(options, given);
    return socket;
  },
}));
const freshToken = vi.fn();
vi.mock("@/lib/axios", () => ({ freshToken: () => freshToken() }));

const { queryClient } = await import("@/lib/queryClient");
const { listenForChanges } = await import("@/lib/socket");

const reload = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue();
const stops = [];
const open = () => stops.push(listenForChanges());
const close = () => stops.pop()();

beforeEach(() => {
  vi.useFakeTimers();
  vi.clearAllMocks();
  socket.active = true;
});
afterEach(() => {
  while (stops.length) close();
  vi.useRealTimers();
});

const TASKS = { queryKey: QUERY_KEYS.TASKS };
const SHOOTS = { queryKey: QUERY_KEYS.SHOOT_BOOKINGS };
const PROFILE = { queryKey: QUERY_KEYS.PROFILE };
const NOTIFICATIONS = { queryKey: QUERY_KEYS.NOTIFICATIONS };
const reloads = () => reload.mock.calls.map(([filter]) => filter);

test("the connection opens with the team portal and closes with it", () => {
  expect(options.autoConnect).toBe(false);
  open();
  expect(socket.connect).toHaveBeenCalledOnce();
  close();
  expect(socket.disconnect).toHaveBeenCalledOnce();
});

test("many changes at once load the tasks and the notifications again once", () => {
  open();
  for (let i = 0; i < 5; i += 1) socket.receive("tasks-changed");
  socket.receive("notifications-changed");
  expect(reload).not.toHaveBeenCalled();
  vi.advanceTimersByTime(500);
  expect(reloads()).toEqual([TASKS, NOTIFICATIONS]);
});

test("a changed shoot loads the Shoots page, the shoots on the Dashboard and the notifications again", () => {
  open();
  socket.receive("shoots-changed");
  vi.advanceTimersByTime(500);
  expect(reloads()).toEqual([SHOOTS, NOTIFICATIONS]);
  for (const key of [QUERY_KEYS.TEAM_SHOOTS({ show: "booked" }, 1), QUERY_KEYS.TODAYS_SHOOTS("2026-03-10")]) {
    expect(key.slice(0, SHOOTS.queryKey.length)).toEqual(SHOOTS.queryKey);
  }
});

test("leads that got an owner load only the notifications again", () => {
  open();
  socket.receive("notifications-changed");
  vi.advanceTimersByTime(500);
  expect(reloads()).toEqual([NOTIFICATIONS]);
});

test("a changed role loads the profile first, and everything else only when that is there", async () => {
  let finishProfile;
  reload.mockReturnValueOnce(new Promise((resolve) => (finishProfile = resolve)));
  open();
  socket.receive("roles-changed");
  await vi.advanceTimersByTimeAsync(1000);
  expect(reloads()).toEqual([PROFILE]);

  finishProfile();
  await vi.advanceTimersByTimeAsync(1000);
  expect(reload).toHaveBeenCalledTimes(2);
  const { predicate } = reloads()[1];
  const isLoadedAgain = (queryKey) => predicate({ queryKey });
  for (const key of [QUERY_KEYS.TASKS, QUERY_KEYS.CLIENTS, QUERY_KEYS.LEADS]) expect(isLoadedAgain(key)).toBe(true);
  expect(isLoadedAgain(QUERY_KEYS.PROFILE)).toBe(false);
  expect(isLoadedAgain(QUERY_KEYS.ASSISTANT_CHAT("a-chat"))).toBe(false); // an answer may be on its way
});

test("everything loads again once after a lost connection, and not after the first one", () => {
  open();
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reload).not.toHaveBeenCalled();
  socket.receive("disconnect");
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reloads()).toEqual([PROFILE, TASKS, SHOOTS, NOTIFICATIONS]);
});

test("everything loads again once when the first connection only worked after a failure", () => {
  open();
  socket.receive("connect_error");
  socket.receive("connect_error");
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reloads()).toEqual([PROFILE, TASKS, SHOOTS, NOTIFICATIONS]);
});

test("nothing loads after the team portal is closed", () => {
  open();
  socket.receive("tasks-changed");
  close();
  vi.advanceTimersByTime(1000);
  expect(reload).not.toHaveBeenCalled();
});

test("a refused connection is tried again while the portal is open; a lost one is left to the library", () => {
  open();
  socket.connect.mockClear();
  socket.receive("connect_error");
  vi.advanceTimersByTime(5000);
  expect(socket.connect).not.toHaveBeenCalled();

  socket.active = false;
  socket.receive("connect_error");
  vi.advanceTimersByTime(5000);
  expect(socket.connect).toHaveBeenCalledOnce();

  socket.receive("connect_error");
  close();
  vi.advanceTimersByTime(5000);
  expect(socket.connect).toHaveBeenCalledOnce();
});

test("each connection gets a fresh login token, and an empty one when it can't be renewed", async () => {
  const send = vi.fn();
  freshToken.mockResolvedValueOnce("new-token");
  options.auth(send);
  await vi.waitFor(() => expect(send).toHaveBeenCalledWith({ token: "new-token" }));
  freshToken.mockRejectedValueOnce(new Error("offline"));
  options.auth(send);
  await vi.waitFor(() => expect(send).toHaveBeenLastCalledWith({}));
});
