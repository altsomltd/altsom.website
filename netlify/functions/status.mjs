import { getStore } from "@netlify/blobs";
export default async (req) => {
  const store = getStore({ name: "orders", consistency: "strong" });
  let body = {};
  if (req.method === "POST") body = await req.json().catch(() => ({}));
  const no = String(body.no || new URL(req.url).searchParams.get("no") || "").trim().toUpperCase();
  if (!/^ASL-\d{3,}$/.test(no)) return Response.json({ state: "none" });
  const order = await store.get(no, { type: "json" });
  if (req.method === "POST") {
    const key = process.env.ADMIN_KEY;
    if (!key || req.headers.get("x-admin-key") !== key) return new Response("Forbidden", { status: 403 });
    if (!order) return Response.json({ state: "none" }, { status: 404 });
    await store.setJSON(no, { state: "approved" });
    return Response.json({ state: "approved" });
  }
  return Response.json({ state: order ? order.state : "none" });
};
export const config = { path: "/api/status" };
