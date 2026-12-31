import inject from "light-my-request";

import { app } from "../app";

export { fakeSupabase, makeToken, ORGANISATION_ID, USER_ID } from "./fakeSupabase";

// Sends a request to the server without opening a port. `type` is the content type of a body that is not JSON, and
// `fileName` the name of a file
export function send(method, url, { body, token, type, fileName, address = "10.0.0.1" } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  if (type) headers["content-type"] = type;
  if (fileName) headers["x-file-name"] = encodeURIComponent(fileName);
  return inject(app, { method, url, payload: body, headers, remoteAddress: address });
}
