/** A static file of the Cloudflare build, texts/<name>.json. Null: there is none. */
export async function readStoredFile<T>(name: string, signal?: AbortSignal): Promise<T | null> {
  const response = await fetch(`/texts/${name}.json`, { signal });
  // A server without these files can answer with the app's HTML page.
  if (!response.ok || !response.headers.get("Content-Type")?.includes("json")) return null;
  return response.json();
}
