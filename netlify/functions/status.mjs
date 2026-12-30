import { getStore } from "@netlify/blobs";
const STATES = ["review", "submitted", "ready", "done", "rejected"];
const REASONS = ["docs", "mismatch", "refused", "contact"];
export default async (req) => {
  const store = getStore({ name: "orders", consistency: "strong" });
  let body = {};
  if (req.method === "POST") body = (await req.json().catch(() => null)) || {};
  const no = String(body.no || new URL(req.url).searchParams.get("no") || "").trim().toUpperCase();
  if (!/^ASL-\d{3,}$/.test(no)) return Response.json({ state: "none" });
  const order = await store.get(no, { type: "json" });
  if (req.method === "POST") {
    const key = process.env.ADMIN_KEY;
    if (!key || req.headers.get("x-admin-key") !== key) return new Response("Forbidden", { status: 403 });
    if (!order) return Response.json({ state: "none" }, { status: 404 });
    const state = body.state || "done";
    if (!STATES.includes(state)) return new Response("Bad state", { status: 400 });
    const next = { state };
    if (state === "rejected") next.reason = REASONS.includes(body.reason) ? body.reason : "contact";
    await store.setJSON(no, next);
    return Response.json(next);
  }
  if (!order) return Response.json({ state: "none" });
  return Response.json({ state: order.state, reason: order.reason });
};
export const config = { path: "/api/status" };
