import { FarmState } from "../engine/twin";
import { Recommendation } from "../engine/advisory";

const BASE =
  (import.meta.env.VITE_API_BASE as string | undefined)?.replace(/\/$/, "") ||
  "http://localhost:8012";

export async function postAdvisory(
  twin: FarmState,
  trust: number
): Promise<Recommendation[] | null> {
  try {
    const r = await fetch(`${BASE}/api/advisory`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ twin, trust }),
    });
    if (!r.ok) return null;
    const data = (await r.json()) as { recommendations: Recommendation[] };
    return data.recommendations ?? null;
  } catch {
    return null;
  }
}
