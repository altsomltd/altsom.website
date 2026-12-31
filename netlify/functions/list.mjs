import { getStore } from "@netlify/blobs";

export default async (req) => {
  const key = process.env.ADMIN_KEY;
  if (!key || req.headers.get("x-admin-key") !== key) return new Response("Forbidden", { status: 403 });
  const orders = getStore({ name: "orders", consistency: "strong" });
  const details = getStore({ name: "details", consistency: "strong" });
  const [a, b] = await Promise.all([orders.list({ prefix: "ASL-" }), details.list({ prefix: "ASL-" })]);
  const num = (k) => Number(k.replace(/\D/g, ""));
  const keys = [...new Set([...a.blobs, ...b.blobs].map((x) => x.key))].sort((x, y) => num(y) - num(x)).slice(0, 200);
  const rows = await Promise.all(keys.map(async (no) => {
    const [o, d] = await Promise.all([orders.get(no, { type: "json" }), details.get(no, { type: "json" })]);
    return { no, state: o ? o.state : null, reason: o && o.reason, ...(d || {}) };
  }));
  return Response.json({ rows }, { headers: { "Cache-Control": "no-store" } });
};
export const config = { path: "/api/list", rateLimit: { windowSize: 60, windowLimit: 20, aggregateBy: ["ip", "domain"] } };
