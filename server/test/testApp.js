import inject from "light-my-request";

import { app } from "../app";

export { fakeSupabase, makeToken, ORGANISATION_ID, USER_ID } from "./fakeSupabase";

// Sends a request to the server without opening a port. `type` is the content type of a body that is not JSON,
// `fileName` the name of a file, `cloudflare` the visitor's address as Cloudflare names it, and `forwarded` the
// addresses that proxies add
export function send(method, url, { body, token, type, fileName, address = "10.0.0.1", cloudflare, forwarded } = {}) {
  const headers = token ? { authorization: `Bearer ${token}` } : {};
  if (type) headers["content-type"] = type;
  if (fileName) headers["x-file-name"] = encodeURIComponent(fileName);
  if (cloudflare) headers["cf-connecting-ip"] = cloudflare;
  if (forwarded) headers["x-forwarded-for"] = forwarded;
  return inject(app, { method, url, payload: body, headers, remoteAddress: address });
}
