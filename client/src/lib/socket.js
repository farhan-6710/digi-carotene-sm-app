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

let openScreens = 0;
let hasMissedChanges = false;
let reloadTimer = null;
let retryTimer = null;

// Load everything about tasks that is on the screen again
function reloadTasksSoon() {
  reloadTimer ??= setTimeout(() => {
    reloadTimer = null;
    if (openScreens > 0) void queryClient.invalidateQueries({ queryKey: QUERY_KEYS.TASKS });
  }, RELOAD_DELAY_MS);
}

socket.on("tasks-changed", reloadTasksSoon);

// Changes made while there was no connection were missed, so load once when it is back
socket.on("disconnect", () => {
  hasMissedChanges = true;
});
socket.on("connect", () => {
  if (hasMissedChanges) reloadTasksSoon();
  hasMissedChanges = false;
});

// The library tries again by itself when the server can't be reached, but not when the server refused the login
socket.on("connect_error", () => {
  hasMissedChanges = true;
  if (socket.active) return;
  clearTimeout(retryTimer);
  retryTimer = setTimeout(() => {
    if (openScreens > 0) socket.connect();
  }, RETRY_DELAY_MS);
});

// For useEffect: keeps tasks up to date while a screen shows them. Returns the function that stops it.
// Several screens share the connection, and the last one closes it
export function listenForTaskChanges() {
  openScreens += 1;
  socket.connect();
  return () => {
    openScreens -= 1;
    if (openScreens > 0) return;
    socket.disconnect();
    hasMissedChanges = false;
  };
}
