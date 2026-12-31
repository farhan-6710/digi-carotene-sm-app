import { io } from "socket.io-client";

import { BASE } from "@/constants/apiBase";
import { QUERY_KEYS } from "@/constants/shared/queryKeys";
import { freshToken } from "@/lib/axios";
import { queryClient } from "@/lib/queryClient";

// Many changes at once, such as a bulk edit, cause one reload
const RELOAD_DELAY_MS = 500;
const RETRY_DELAY_MS = 5000;

// The live connection to our server. It gets the login token each time it connects. When it can't connect the app
// works as usual, only without live updates
const socket = io(BASE, {
  autoConnect: false,
  auth: (send) => {
    freshToken().then(
      (token) => send({ token }),
      () => send({}),
    );
  },
});

// What each message loads again
const PROFILE = { queryKey: QUERY_KEYS.PROFILE };
const TASKS = { queryKey: QUERY_KEYS.TASKS };
const SHOOTS = { queryKey: QUERY_KEYS.SHOOT_BOOKINGS };
const NOTIFICATIONS = { queryKey: QUERY_KEYS.NOTIFICATIONS };
// Without the profile, which was loaded just before, and the chats with Pulse, which only this browser has
const EVERYTHING_ELSE = {
  predicate: ({ queryKey: [area] }) => area !== QUERY_KEYS.PROFILE[0] && area !== QUERY_KEYS.ASSISTANT_CHAT()[0],
};

const waitingReloads = new Set();
let hasMissedChanges = false;
let reloadTimer = null;
let retryTimer = null;

// Load these again, as far as they are on the screen
function reloadSoon(...reloads) {
  reloads.forEach((reload) => waitingReloads.add(reload));
  reloadTimer ??= setTimeout(() => {
    reloadTimer = null;
    for (const reload of waitingReloads) void queryClient.invalidateQueries(reload);
    waitingReloads.clear();
  }, RELOAD_DELAY_MS);
}

// A change of a task, comment or shoot can also bring someone a notification
socket.on("tasks-changed", () => reloadSoon(TASKS, NOTIFICATIONS));
socket.on("shoots-changed", () => reloadSoon(SHOOTS, NOTIFICATIONS));
socket.on("notifications-changed", () => reloadSoon(NOTIFICATIONS));

// A role changed, or someone got another one. The profile comes first: it closes what the role no longer opens, so
// that a closed page asks for nothing. Then the rest, because a role also decides which rows someone sees
socket.on("roles-changed", async () => {
  await queryClient.invalidateQueries(PROFILE);
  reloadSoon(EVERYTHING_ELSE);
});

// Changes made while there was no connection were missed, so load once when it is back
socket.on("disconnect", () => {
  hasMissedChanges = true;
});
socket.on("connect", () => {
  if (hasMissedChanges) reloadSoon(PROFILE, TASKS, SHOOTS, NOTIFICATIONS);
  hasMissedChanges = false;
});

// The library tries again by itself when the server can't be reached, but not when the server refused the login
socket.on("connect_error", () => {
  hasMissedChanges = true;
  if (socket.active) return;
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => socket.connect(), RETRY_DELAY_MS);
});

// For useEffect in the frame of the team portal: opens the connection. Returns the function that closes it
export function listenForChanges() {
  socket.connect();
  return () => {
    socket.disconnect();
    clearTimeout(retryTimer);
    clearTimeout(reloadTimer);
    reloadTimer = null;
    waitingReloads.clear();
    hasMissedChanges = false;
  };
}
