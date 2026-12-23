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
const { listenForTaskChanges } = await import("@/lib/socket");

const reload = vi.spyOn(queryClient, "invalidateQueries").mockResolvedValue();
const stops = [];
const open = () => stops.push(listenForTaskChanges());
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

test("the connection opens with the first screen and closes only with the last one", () => {
  expect(options.autoConnect).toBe(false);
  open();
  open();
  expect(socket.connect).toHaveBeenCalled();
  close();
  expect(socket.disconnect).not.toHaveBeenCalled();
  close();
  expect(socket.disconnect).toHaveBeenCalledOnce();
});

test("many changes at once load the tasks again once, also when several screens listen", () => {
  open();
  open();
  for (let i = 0; i < 5; i += 1) socket.receive("tasks-changed");
  expect(reload).not.toHaveBeenCalled();
  vi.advanceTimersByTime(500);
  expect(reload).toHaveBeenCalledExactlyOnceWith({ queryKey: QUERY_KEYS.TASKS });
});

test("tasks load again once after a lost connection, and not after the first one", () => {
  open();
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reload).not.toHaveBeenCalled();
  socket.receive("disconnect");
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reload).toHaveBeenCalledOnce();
});

test("tasks load again once when the first connection only worked after a failure", () => {
  open();
  socket.receive("connect_error");
  socket.receive("connect_error");
  socket.receive("connect");
  vi.advanceTimersByTime(1000);
  expect(reload).toHaveBeenCalledOnce();
});

test("nothing loads after the last screen is closed", () => {
  open();
  socket.receive("tasks-changed");
  close();
  vi.advanceTimersByTime(1000);
  expect(reload).not.toHaveBeenCalled();
});

test("a refused connection is tried again while a screen is open; a lost one is left to the library", () => {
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
