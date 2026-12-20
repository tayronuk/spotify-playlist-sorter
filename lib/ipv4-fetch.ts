import dns from "node:dns";
import { lookup as dnsLookup } from "node:dns";
import { Agent, fetch as undiciFetch } from "undici";

// Node may prefer IPv6 (AAAA) first; Spotify token/userinfo calls can hang on bad IPv6 routes.
dns.setDefaultResultOrder("ipv4first");

const spotifyAgent = new Agent({
  connect: {
    family: 4,
    lookup: (hostname, _options, callback) => {
      dnsLookup(hostname, { family: 4, all: false }, (error, address, family) => {
        if (error) {
          callback(error, "", 0);
          return;
        }
        callback(null, address, family);
      });
    },
    timeout: 30_000,
  },
  headersTimeout: 30_000,
  bodyTimeout: 30_000,
  keepAliveTimeout: 10_000,
  keepAliveMaxTimeout: 60_000,
});

type FetchInput = string | URL | Request;

/**
 * Fetch wrapper that forces IPv4 DNS resolution and uses longer undici timeouts.
 * Used for Spotify OAuth token exchange and API calls from the server.
 */
export async function ipv4Fetch(
  input: FetchInput,
  init?: RequestInit
): Promise<Response> {
  return undiciFetch(
    input as Parameters<typeof undiciFetch>[0],
    {
      ...(init ?? {}),
      dispatcher: spotifyAgent,
    } as Parameters<typeof undiciFetch>[1]
  ) as unknown as Promise<Response>;
}
