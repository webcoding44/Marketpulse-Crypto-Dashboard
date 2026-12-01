import "server-only";

export class CoinGeckoApiError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
    this.name = "CoinGeckoApiError";
  }
}

export async function coingeckoRequestWithMetadata<T>(path: string, params?: URLSearchParams, revalidate = 60): Promise<{ data: T; fetchedAt: string }> {
  const baseUrl = process.env.COINGECKO_API_BASE_URL?.replace(/\/$/, "");
  const apiKey = process.env.COINGECKO_DEMO_API_KEY;
  if (!baseUrl || !apiKey) throw new CoinGeckoApiError(503, "CoinGecko is not configured on the server.");

  let response: Response;
  try {
    response = await fetch(`${baseUrl}${path}${params?.size ? `?${params}` : ""}`, {
      headers: { accept: "application/json", "x-cg-demo-api-key": apiKey },
      next: { revalidate },
      signal: AbortSignal.timeout(12_000),
    });
  } catch {
    throw new CoinGeckoApiError(503, "CoinGecko could not be reached. Please retry shortly.");
  }
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) {
      throw new CoinGeckoApiError(response.status, "CoinGecko rejected the request or this endpoint is unavailable for the configured plan.");
    }
    if (response.status === 429) throw new CoinGeckoApiError(429, "CoinGecko rate limit reached. Please retry shortly.");
    throw new CoinGeckoApiError(response.status >= 500 ? 502 : response.status, "CoinGecko could not provide data right now.");
  }
  try {
    const data = await response.json() as T;
    const responseDate = response.headers.get("date");
    const parsedDate = responseDate ? Date.parse(responseDate) : NaN;
    return { data, fetchedAt: Number.isFinite(parsedDate) ? new Date(parsedDate).toISOString() : new Date().toISOString() };
  } catch {
    throw new CoinGeckoApiError(502, "CoinGecko returned an invalid response.");
  }
}

export async function coingeckoRequest<T>(path: string, params?: URLSearchParams, revalidate = 60): Promise<T> {
  return (await coingeckoRequestWithMetadata<T>(path, params, revalidate)).data;
}
