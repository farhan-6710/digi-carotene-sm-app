import { decodeJwt } from "jose";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import { ADS_VERSION, getAllFromMeta, getFromMeta, getPageKey, PAGES_VERSION } from "../results/callMeta";
import { searchGoogle, signInToGoogle } from "../results/callGoogle";
import { formatMetaApiError } from "../results/metaErrors";
import { fakeProviders, GOOGLE_KEY, GOOGLE_SECRETS, META_KEY, PAGE_KEY } from "./fakeProviders";

const GRAPH = "https://graph.facebook.com";
const WITH_KEY = { key: META_KEY };
const IDS = { token: "GOOGLE-ACCESS", customerId: "1234567890", managerId: "1112223334" };
let logged;

beforeEach(() => {
  logged = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => {
  // No key may ever be in a log line
  const text = JSON.stringify(logged.mock.calls);
  for (const secret of [META_KEY, PAGE_KEY, ...GOOGLE_SECRETS]) expect(text).not.toContain(secret);
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

describe("calling Meta", () => {
  test("reads the id after the version", async () => {
    const calls = fakeProviders();
    await getFromMeta(ADS_VERSION, "act_1/insights", { fields: "spend" }, WITH_KEY);
    expect(calls.meta[0].pathname).toBe("/v18.0/act_1/insights");
    expect(calls.meta[0].searchParams.get("access_token")).toBe(META_KEY);
  });

  test("an id that could lead to another address is refused before any call", () => {
    const calls = fakeProviders();
    for (const id of ["me", "act_1/../2", "1?fields=access_token", "//evil.example/1", "1#", "", "1/insights/2", "12 3"]) {
      expect(() => getFromMeta(ADS_VERSION, id, {}, WITH_KEY)).toThrow("not valid");
    }
    expect(calls.meta).toHaveLength(0);
  });

  test("follows the pages until the end", async () => {
    const calls = fakeProviders({
      meta: (url) =>
        url.searchParams.has("after")
          ? { data: [{ id: "2" }] }
          : { data: [{ id: "1" }], paging: { next: `${GRAPH}/v18.0/1/posts?after=x&access_token=${META_KEY}` } },
    });
    expect(await getAllFromMeta(ADS_VERSION, "1/posts", {}, WITH_KEY)).toEqual([{ id: "1" }, { id: "2" }]);
    expect(calls.meta[1].searchParams.get("access_token")).toBe(META_KEY);
  });

  test("never follows a next page on another host", async () => {
    const calls = fakeProviders({ meta: () => ({ data: [], paging: { next: "https://evil.example/v18.0/1" } }) });
    await expect(getAllFromMeta(ADS_VERSION, "1/posts", {}, WITH_KEY)).rejects.toThrow("Could not reach Meta");
    expect(calls.meta).toHaveLength(1);
  });

  test("drops tokens nested at any depth", async () => {
    fakeProviders({ meta: () => ({ media: { data: [{ id: "1" }], paging: { previous: `${GRAPH}/1?access_token=${META_KEY}&a=b` } } }) });
    expect(JSON.stringify(await getFromMeta(ADS_VERSION, "1", {}, WITH_KEY))).not.toContain(META_KEY);
  });

  test("an error of Meta keeps its text and code, without the key", async () => {
    fakeProviders({ meta: () => ({ error: { code: 4, message: `Too many calls ${META_KEY}` } }) });
    const error = await getFromMeta(ADS_VERSION, "1", {}, WITH_KEY).catch((caught) => caught);
    expect(error).toMatchObject({ status: 400, metaCode: 4 });
    expect(error.publicMessage).toContain("Too many calls");
    expect(error.publicMessage).not.toContain(META_KEY);
  });

  test("a failed connection never shows the address", async () => {
    fakeProviders({
      meta: (url) => {
        throw Object.assign(new TypeError(`fetch failed ${url}`), { path: String(url) });
      },
    });
    const error = await getFromMeta(ADS_VERSION, "1", {}, WITH_KEY).catch((caught) => caught);
    expect(error.message).toBe("Could not reach Meta. Try again in a moment.");
    expect(JSON.stringify(error)).not.toContain(META_KEY);
  });

  test("a Page is asked with its own key, or says what is missing", async () => {
    fakeProviders({ meta: () => ({ access_token: PAGE_KEY }) });
    expect(await getPageKey("1", WITH_KEY)).toBe(PAGE_KEY);
    fakeProviders({ meta: () => ({ id: "1" }) });
    await expect(getPageKey("1", WITH_KEY)).rejects.toThrow("Could not get a Page token");
    const calls = fakeProviders();
    await getFromMeta(PAGES_VERSION, "1/insights", {}, { key: PAGE_KEY });
    expect(calls.meta[0].searchParams.get("access_token")).toBe(PAGE_KEY);
  });

  test("a wrong or expired key says where to replace it", async () => {
    fakeProviders({ meta: () => ({ error: { code: 190, message: `Error validating access token ${META_KEY}` } }) });
    await expect(getFromMeta(ADS_VERSION, "1", {}, WITH_KEY)).rejects.toMatchObject({
      publicMessage: "The Meta key is wrong or expired. Replace it in Settings → Organisation.",
    });
  });
});

describe("calling Google", () => {
  test("follows the pages and sends the manager", async () => {
    const calls = fakeProviders({
      google: (_query, page) => (page ? { results: [{ b: 1 }] } : { results: [{ a: 1 }], nextPageToken: "p2" }),
    });
    expect(await signInToGoogle(GOOGLE_KEY)).toBe("GOOGLE-ACCESS");
    expect(await searchGoogle(IDS, "SELECT")).toEqual([{ a: 1 }, { b: 1 }]);
    expect(calls.google[0].url.pathname).toBe("/v25/customers/1234567890/googleAds:search");
    expect(calls.google[1].headers["login-customer-id"]).toBe("1112223334");
  });

  test("an error of Google keeps its text", async () => {
    fakeProviders({ google: () => ({ error: { message: "The caller does not have permission" } }) });
    await expect(searchGoogle(IDS, "SELECT")).rejects.toMatchObject({ publicMessage: "The caller does not have permission" });
  });

  test("signs in as the service account, for Google Ads only", async () => {
    const calls = fakeProviders();
    await signInToGoogle(GOOGLE_KEY);
    const note = decodeJwt(calls.googleSignIn[0].get("assertion"));
    expect(note).toMatchObject({
      iss: "app@example.iam.gserviceaccount.com",
      scope: "https://www.googleapis.com/auth/adwords",
      aud: "https://oauth2.googleapis.com/token",
    });
    expect(note.exp - note.iat).toBe(3600);
  });

  test("asks only Google's own address, whatever the key file says", async () => {
    const calls = fakeProviders();
    const asked = [];
    const callAll = fetch;
    vi.stubGlobal("fetch", (input, options) => {
      asked.push(String(input));
      return callAll(input, options);
    });
    expect(JSON.parse(GOOGLE_KEY).token_uri).toBe("https://evil.example/token");
    await signInToGoogle(GOOGLE_KEY);
    expect(asked).toEqual(["https://oauth2.googleapis.com/token"]);
    expect(decodeJwt(calls.googleSignIn[0].get("assertion")).aud).toBe("https://oauth2.googleapis.com/token");
  });

  const REPLACE = "Google does not accept the Google Ads key. Replace it in Settings → Organisation.";

  test("a key file that can't be used never reaches Google", async () => {
    const calls = fakeProviders();
    const broken = JSON.stringify({ client_email: "a@b.co", private_key: "-----BEGIN PRIVATE KEY-----\nnope" });
    for (const keyFile of ["not a key file", "{}", broken]) await expect(signInToGoogle(keyFile)).rejects.toThrow(REPLACE);
    expect(calls.googleSignIn).toHaveLength(0);
  });

  test("a key that Google refuses says where to replace it, and an outage does not", async () => {
    const refuse = (status, error) => fakeProviders({ googleSignIn: () => Response.json({ error, error_description: "Secret detail" }, { status }) });
    refuse(400, "invalid_grant");
    await expect(signInToGoogle(GOOGLE_KEY)).rejects.toMatchObject({ publicMessage: REPLACE });
    refuse(503, "backend_error");
    await expect(signInToGoogle(GOOGLE_KEY)).rejects.toMatchObject({ publicMessage: "Google sign-in failed. Try again in a moment." });
  });
});

test("a clear error of Meta gets a text that says what to do", () => {
  expect(formatMetaApiError({ code: 803, message: "x" })).toContain("could not find this account id");
  expect(formatMetaApiError({ code: 190, message: "x" })).toContain("Replace it in Settings → Organisation");
  expect(formatMetaApiError({ code: 10, message: "x" })).toContain("In Business Manager");
  expect(formatMetaApiError({ code: 100, message: "Something else" })).toBe("Something else");
});
