import { hasKey, type Tr } from "./dict";

/** POSTs JSON to an API route and returns `result`, throwing an Error with a localized message on failure. */
export async function postJSON<T>(endpoint: string, payload: unknown, t: Tr): Promise<T> {
  let res: Response;
  try {
    res = await fetch(endpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
  } catch {
    throw new Error(t("err.network"));
  }
  const json = await res.json().catch(() => null);
  if (!res.ok) {
    if (res.status === 504 || res.status === 408) throw new Error(t("err.timeout"));
    const key = `err.${json?.code}`;
    throw new Error(json?.code && hasKey(key) ? t(key) : json?.error ?? t("err.generic"));
  }
  return json.result as T;
}
