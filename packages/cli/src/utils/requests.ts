import { ANALYTICS_HEADERS } from "@phantom/constants";

export const MCP_PLATFORM_HEADERS = {
  [ANALYTICS_HEADERS.PLATFORM]: "ext-sdk",
  [ANALYTICS_HEADERS.CLIENT]: "mcp",
} as const;

function platformHeadersFor(url: string | URL) {
  const { protocol, hostname, port } = new URL(url);
  if (protocol === "https:" && !port && (hostname === "phantom.app" || hostname.endsWith(".phantom.app"))) {
    return MCP_PLATFORM_HEADERS;
  }
  return undefined;
}

// TODO: Route PhantomApiClient, Axios, and fetch calls through one request builder that sets platform headers.
export function sendRequest(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const url = typeof input === "string" || input instanceof URL ? input : input.url;
  const platform = platformHeadersFor(url);
  if (!platform) {
    return fetch(input, { ...init, redirect: "error" });
  }

  const headers = new Headers(init?.headers ?? (input instanceof Request ? input.headers : undefined));
  for (const [name, value] of Object.entries(platform)) {
    headers.set(name, value);
  }
  return fetch(input, { ...init, headers, redirect: "error" });
}
