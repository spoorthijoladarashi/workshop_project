import type { ApiResponse } from "../../shared/types";

const apiOrigin = (import.meta.env.VITE_API_URL ?? "").replace(/\/+$/, "");

export async function postJson<TBody>(
  path: string,
  body: TBody
): Promise<{ ok: boolean; result: ApiResponse }> {
  const response = await fetch(`${apiOrigin}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = (await response.json()) as ApiResponse;
  return { ok: response.ok, result };
}
