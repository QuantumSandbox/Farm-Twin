import { openDB, IDBPDatabase } from "idb";
import { FarmState, FarmHistory } from "../engine/twin";
import { Recommendation } from "../engine/advisory";
import { FeedbackEntry } from "../engine/trust";

interface SyncItem {
  id: string;
  kind: "sensor" | "feedback";
  payload: unknown;
  at: string;
  flushed: boolean;
}

interface Schema {
  twin: { key: string; value: FarmState };
  history: { key: string; value: FarmHistory };
  recs: { key: string; value: Recommendation[] };
  feedback: { key: string; value: FeedbackEntry[] };
  trust: { key: string; value: number };
  sync: { key: string; value: SyncItem };
  meta: { key: string; value: unknown };
}

let dbp: Promise<IDBPDatabase<Schema>> | null = null;

function db() {
  if (!dbp) {
    dbp = openDB<Schema>("farmtwin", 1, {
      upgrade(d) {
        d.createObjectStore("twin");
        d.createObjectStore("history");
        d.createObjectStore("recs");
        d.createObjectStore("feedback");
        d.createObjectStore("trust");
        d.createObjectStore("sync", { keyPath: "id" });
        d.createObjectStore("meta");
      },
    });
  }
  return dbp;
}

export async function loadState(): Promise<{
  twin?: FarmState;
  history?: FarmHistory;
  recs?: Recommendation[];
  feedback?: FeedbackEntry[];
  trust?: number;
}> {
  const d = await db();
  const [twin, history, recs, feedback, trust] = await Promise.all([
    d.get("twin", "current"),
    d.get("history", "current"),
    d.get("recs", "current"),
    d.get("feedback", "current"),
    d.get("trust", "current"),
  ]);
  return { twin, history, recs, feedback, trust };
}

export async function saveTwin(s: FarmState, h: FarmHistory) {
  const d = await db();
  await d.put("twin", s, "current");
  await d.put("history", h, "current");
}

export async function saveRecs(r: Recommendation[]) {
  const d = await db();
  await d.put("recs", r, "current");
}

export async function saveFeedback(f: FeedbackEntry[]) {
  const d = await db();
  await d.put("feedback", f, "current");
}

export async function saveTrust(t: number) {
  const d = await db();
  await d.put("trust", t, "current");
}

export async function queueSync(item: Omit<SyncItem, "id" | "flushed">) {
  const d = await db();
  await d.put("sync", {
    ...item,
    id: `S${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    flushed: false,
  });
}

export async function pendingSyncCount(): Promise<number> {
  const d = await db();
  const all = await d.getAll("sync");
  return all.filter((x) => !x.flushed).length;
}

export async function flushSync(): Promise<number> {
  const d = await db();
  const all = await d.getAll("sync");
  const pending = all.filter((x) => !x.flushed);
  for (const x of pending) {
    x.flushed = true;
    await d.put("sync", x);
  }
  return pending.length;
}
