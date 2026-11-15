import { requestUrl } from "obsidian";

export class HttpError extends Error {
  constructor(
    public status: number,
    url: string,
  ) {
    super(`HTTP ${status} for ${url}`);
  }
}

/** requestUrl is used because it avoids CORS limits and works on mobile. */
export async function getJson<T>(url: string): Promise<T> {
  const res = await requestUrl({ url, throw: false });
  if (res.status >= 400) throw new HttpError(res.status, url);
  return res.json as T;
}
