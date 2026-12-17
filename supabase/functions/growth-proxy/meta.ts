/** Meta Graph calls for the growth proxy. The token is added here and removed from replies. */
const GRAPH_ORIGIN = "https://graph.facebook.com";

export type MetaRequest = { url: string; asPage?: boolean };
type Json = Record<string, unknown>;

/**
 * The id a Graph URL is about (`/{version}/{id}/…`), or null when it is not a Graph URL.
 * Also null when the query asks for a token or overrides the GET method.
 */
export function metaTargetId(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") return null;
  try {
    const url = new URL(rawUrl);
    if (url.origin !== GRAPH_ORIGIN) return null;
    if (url.searchParams.has("method")) return null;
    if ([...url.searchParams].flat().some((text) => text.includes("access_token"))) return null;
    return url.pathname.split("/")[2] || null;
  } catch {
    return null;
  }
}

/** Matches the token in a link, with the `&` that joins it to the other params. */
const TOKEN_PARAM = /&access_token=[^&#\s]*|access_token=[^&#\s]*&?/g;

/**
 * Removes tokens at every depth of a reply. Meta puts the token in each nested paging link,
 * not only the top one. Unused `previous` links are dropped.
 */
export function withoutToken(json: Json): Json {
  const text = JSON.stringify(json, (key, value) => {
    if (key === "access_token" || key === "previous") return undefined;
    return typeof value === "string" ? value.replace(TOKEN_PARAM, "") : value;
  });
  return JSON.parse(text) as Json;
}

function systemUserToken(): string {
  const token = Deno.env.get("META_SYSTEM_USER_TOKEN");
  if (!token) throw new Error("META_SYSTEM_USER_TOKEN is not set");
  return token;
}

async function graphFetch(url: URL, token: string): Promise<Json> {
  url.searchParams.set("access_token", token);
  const response = await fetch(url);
  return (await response.json()) as Json;
}

/** Page Insights need a Page token, exchanged from the system user token. */
async function pageToken(url: URL): Promise<{ token?: string; error?: unknown }> {
  const [, version, pageId] = url.pathname.split("/");
  const exchange = new URL(`${GRAPH_ORIGIN}/${version}/${pageId}?fields=access_token`);
  const json = await graphFetch(exchange, systemUserToken());
  if (typeof json.access_token === "string") return { token: json.access_token };
  return {
    error: json.error ?? {
      message: "Could not get a Page token. Assign the Page to the system user (ANALYZE or higher).",
    },
  };
}

export async function callMeta(request: MetaRequest): Promise<Json> {
  const url = new URL(request.url);
  let token = systemUserToken();
  if (request.asPage) {
    const page = await pageToken(url);
    if (!page.token) return { error: page.error };
    token = page.token;
  }
  return withoutToken(await graphFetch(url, token));
}
