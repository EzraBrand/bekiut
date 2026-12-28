import { QueryClient, QueryFunction } from "@tanstack/react-query";

async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    if (res.status === 413) {
      throw new Error("This request is too large. Please select a shorter passage or shorten your message.");
    }
    if (res.headers.get("content-type")?.includes("application/json")) {
      const body = await res.json().catch(() => null);
      throw new Error(typeof body?.error === "string" ? body.error : `Request failed (${res.status}). Please try again.`);
    }
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

/** Most data are static files, or come from Sefaria. Null: ask the server. */
async function storedResponse(url: string): Promise<Response | null> {
  if (/^\/api\/(bible|mishnah|yerushalmi|rambam)\//.test(url)) {
    const { storedAnswer } = await import("./stored-texts");
    const answer = await storedAnswer(url);
    return answer ? Response.json(answer) : null;
  }
  if (/^\/api\/(sefaria-fetch|scholarship|rss-feed-full|bdb\/prefix-)/.test(url)) {
    const { storedPage } = await import("./stored-pages");
    return storedPage(url);
  }
  return null;
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const res = (method === "GET" && await storedResponse(url)) || await fetch(url, {
    method,
    headers: data ? { "Content-Type": "application/json" } : {},
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const url = queryKey.join("/");
    const res = await storedResponse(url) ?? await fetch(url, {
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
