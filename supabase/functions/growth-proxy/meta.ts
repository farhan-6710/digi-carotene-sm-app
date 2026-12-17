/** Meta Graph calls for the growth proxy. The token is added here and removed from replies. */
const GRAPH_ORIGIN = "https://graph.facebook.com";

export type MetaRequest = { url: string; asPage?: boolean };
type Json = Record<string, unknown>;

/** The id a Graph URL is about (`/{version}/{id}/…`), or null when it is not a Graph URL. */
export function metaTargetId(rawUrl: unknown): string | null {
  if (typeof rawUrl !== "string") return null;
  try {
    const url = new URL(rawUrl);
    if (url.origin !== GRAPH_ORIGIN) return null;
    return url.pathname.split("/")[2] || null;
  } catch {
    return null;
  }
}

/** Removes the token from a reply: a Page token field and the token inside paging links. */
export function withoutToken(json: Json): Json {
  const paging = json.paging as { next?: string } | undefined;
  const next = paging?.next ? new URL(paging.next) : null;
  next?.searchParams.delete("access_token");
  return {
    ...json,
    access_token: undefined,
    paging: paging ? { ...paging, next: next?.toString(), previous: undefined } : undefined,
  };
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
