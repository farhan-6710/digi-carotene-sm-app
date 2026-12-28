import inject from "light-my-request";

import { app } from "../app";

export { fakeSupabase, makeToken, ORGANISATION_ID, ORGANISATION_NAME, USER_ID } from "./fakeSupabase";

// Sends a request to the server without opening a port. `type` is the content type of a body that is not JSON
export function send(method, url, { body, token, type, address = "10.0.0.1" } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  if (type) headers["content-type"] = type;
  return inject(app, { method, url, payload: body, headers, remoteAddress: address });
}
