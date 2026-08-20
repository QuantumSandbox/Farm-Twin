import { create } from "zustand";
import { FarmState, FarmHistory, SensorPoint } from "../engine/twin";
import { applyScenario, makeBaseState, tickState } from "../engine/scenarios";
import { generateRecommendations, Recommendation } from "../engine/advisory";
import { FeedbackEntry, updateTrust, acceptanceRate } from "../engine/trust";
import { postAdvisory } from "./api";
import * as db from "./db";

interface FarmStore {
  twin: FarmState;
  history: FarmHistory;
  recs: Recommendation[];
  feedback: FeedbackEntry[];
  trust: number;
  scenario: string;
  liveSim: boolean;
  online: boolean;
  lastSynced: string;
  pending: number;

  init: () => Promise<void>;
  loadScenario: (key: string) => void;
  setCrop: (id: string) => void;
  setLiveSim: (v: boolean) => void;
  tick: () => void;
  pushFeedback: (rec: Recommendation, followed: boolean, reason?: string) => void;
  setOnline: (v: boolean) => void;
  refreshSync: () => Promise<void>;
  refreshBackend: () => Promise<void>;
}

const EMPTY_HISTORY: FarmHistory = { moisture: [], ndvi: [], tempMax: [] };

function pushPoint(arr: SensorPoint[], v: number): SensorPoint[] {
  const next = [...arr, { t: new Date().toISOString(), value: v }];
  return next.slice(-40);
}

function recomputeRecs(twin: FarmState, trust: number): Recommendation[] {
  return generateRecommendations(twin, { trust });
}

export const useFarmStore = create<FarmStore>((set, get) => ({
  twin: makeBaseState(),
  history: EMPTY_HISTORY,
  recs: [],
  feedback: [],
  trust: 0.8,
  scenario: "default",
  liveSim: true,
  online: navigator.onLine,
  lastSynced: new Date().toISOString(),
  pending: 0,

  init: async () => {
    const saved = await db.loadState();
    if (saved.twin) {
      const trust = saved.trust ?? 0.8;
      const recs = saved.recs ?? recomputeRecs(saved.twin, trust);
      set({
        twin: saved.twin,
        history: saved.history ?? EMPTY_HISTORY,
        recs,
        feedback: saved.feedback ?? [],
        trust,
        online: navigator.onLine,
        lastSynced: saved.twin.updatedAt,
      });
    } else {
      const twin = makeBaseState();
      set({
        twin,
        recs: recomputeRecs(twin, 0.8),
        trust: 0.8,
        lastSynced: twin.updatedAt,
      });
    }
    await get().refreshSync();
    get().refreshBackend();
    window.addEventListener("online", () => {
      set({ online: true });
      get().refreshSync();
      get().refreshBackend();
    });
    window.addEventListener("offline", () => set({ online: false }));
  },

  loadScenario: (key) => {
    const twin = applyScenario(key as any);
    const { trust, history } = get();
    const recs = recomputeRecs(twin, trust);
    const h: FarmHistory = {
      moisture: pushPoint(history.moisture, twin.soil.moisture),
      ndvi: pushPoint(history.ndvi, twin.satellite.ndvi),
      tempMax: pushPoint(history.tempMax, twin.weather.tempMax),
    };
    set({ twin, recs, scenario: key, history: h, lastSynced: twin.updatedAt });
    db.saveTwin(twin, h);
    db.saveRecs(recs);
    db.queueSync({ kind: "sensor", payload: twin, at: new Date().toISOString() });
    get().refreshSync();
    get().refreshBackend();
  },

  setLiveSim: (v) => set({ liveSim: v }),

  setCrop: (id) => {
    const { twin, trust, history } = get();
    const nt = { ...twin, crop: id };
    const recs = recomputeRecs(nt, trust);
    set({ twin: nt, recs, lastSynced: nt.updatedAt });
    db.saveTwin(nt, history);
    db.saveRecs(recs);
    db.queueSync({ kind: "sensor", payload: nt, at: new Date().toISOString() });
    get().refreshBackend();
  },

  tick: () => {
    const { twin, history, trust } = get();
    const nt = tickState(twin);
    const recs = recomputeRecs(nt, trust);
    const h: FarmHistory = {
      moisture: pushPoint(history.moisture, nt.soil.moisture),
      ndvi: pushPoint(history.ndvi, nt.satellite.ndvi),
      tempMax: pushPoint(history.tempMax, nt.weather.tempMax),
    };
    set({ twin: nt, recs, history: h, lastSynced: nt.updatedAt });
    db.saveTwin(nt, h);
    db.saveRecs(recs);
    db.queueSync({ kind: "sensor", payload: nt, at: new Date().toISOString() });
    get().refreshSync();
    get().refreshBackend();
  },

  pushFeedback: (rec, followed, reason) => {
    const { feedback, trust } = get();
    const entry: FeedbackEntry = {
      recId: rec.id,
      recType: rec.type,
      followed,
      reason,
      at: new Date().toISOString(),
    };
    const nf = [...feedback, entry];
    const nt = updateTrust(trust, [entry]);
    const { twin } = get();
    const recs = recomputeRecs(twin, nt); // trust feeds back into confidence
    set({ feedback: nf, trust: nt, recs });
    db.saveFeedback(nf);
    db.saveTrust(nt);
    db.saveRecs(recs);
    db.queueSync({ kind: "feedback", payload: entry, at: new Date().toISOString() });
    get().refreshSync();
    get().refreshBackend();
  },

  setOnline: (v) => set({ online: v }),

  refreshSync: async () => {
    const pending = await db.pendingSyncCount();
    if (get().online && pending > 0) {
      const flushed = await db.flushSync();
      set({ pending: 0, lastSynced: new Date().toISOString() });
      // keep `pending` reflecting queue size; after flush it's 0
      void flushed;
    } else {
      set({ pending });
    }
  },

  refreshBackend: async () => {
    const { twin, trust, online } = get();
    if (!online) return;
    const recs = await postAdvisory(twin, trust);
    if (recs) {
      set({ recs });
      db.saveRecs(recs);
    }
  },
}));

export { acceptanceRate };
