import { createServer } from "node:http";
import { generateRecommendations } from "../src/engine/advisory.ts";
import { updateTrust } from "../src/engine/trust.ts";
import { SCENARIOS, applyScenario } from "../src/engine/scenarios.ts";
import type { FarmState } from "../src/engine/twin.ts";
import { FeedbackEntry } from "../src/engine/trust.ts";

const PORT = Number(process.env.PORT || 8012);
const ALLOWED = [
  "http://localhost:3012",
  "http://127.0.0.1:3012",
  "http://localhost:5173",
];

function json(res: any, status: number, body: unknown) {
  const data = JSON.stringify(body);
  res.writeHead(status, {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(data);
}

function readBody(req: any): Promise<any> {
  return new Promise((resolve) => {
    let buf = "";
    req.on("data", (c: any) => (buf += c));
    req.on("end", () => {
      try {
        resolve(buf ? JSON.parse(buf) : {});
      } catch {
        resolve({});
      }
    });
  });
}

const server = createServer(async (req, res) => {
  const url = (req.url || "").split("?")[0];

  if (req.method === "OPTIONS") {
    res.writeHead(204, {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return res.end();
  }

  if (url === "/health") return json(res, 200, { ok: true, service: "farmtwin-backend" });

  if (url === "/api/scenarios" && req.method === "GET") {
    return json(res, 200, {
      scenarios: SCENARIOS.map((s) => ({
        key: s.key,
        label: s.label,
        description: s.description,
      })),
    });
  }

  if (url === "/api/advisory" && req.method === "POST") {
    const body = await readBody(req);
    const twin = body.twin as FarmState;
    const trust = typeof body.trust === "number" ? body.trust : 0.8;
    if (!twin) return json(res, 400, { error: "twin required" });
    const recommendations = generateRecommendations(twin, { trust });
    return json(res, 200, { recommendations, trust });
  }

  if (url === "/api/scenario" && req.method === "POST") {
    const body = await readBody(req);
    const twin = applyScenario(body.key || "default");
    const trust = typeof body.trust === "number" ? body.trust : 0.8;
    const recommendations = generateRecommendations(twin, { trust });
    return json(res, 200, { twin, recommendations, trust });
  }

  if (url === "/api/feedback" && req.method === "POST") {
    const body = await readBody(req);
    const entries = (body.entries || []) as FeedbackEntry[];
    const current = typeof body.trust === "number" ? body.trust : 0.8;
    const trust = updateTrust(current, entries);
    return json(res, 200, { trust });
  }

  return json(res, 404, { error: "not found" });
});

server.listen(PORT, () => {
  console.log(`[farmtwin-backend] listening on http://localhost:${PORT}`);
});
