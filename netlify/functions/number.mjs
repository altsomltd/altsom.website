import { getStore } from "@netlify/blobs";
export default async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  const store = getStore({ name: "orders", consistency: "strong" });
  let n = Number(await store.get("last")) || 0;
  for (let tries = 0; tries < 50; tries++) {
    n++;
    const no = "ASL-" + String(n).padStart(3, "0");
    const { modified } = await store.setJSON(no, { state: "review" }, { onlyIfNew: true });
    if (modified) { await store.set("last", String(n)); return Response.json({ no }); }
  }
  return new Response("Busy", { status: 503 });
};
export const config = { path: "/api/number" };
