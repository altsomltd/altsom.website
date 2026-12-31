import { getStore } from "@netlify/blobs";

// يشتغل تلقائياً من Netlify بعد كل طلب يوصل من النموذج، وما ينفتح من برا
export default {
  async formSubmitted(event) {
    const d = event.data || {};
    const no = String(d.reference || "").trim().toUpperCase();
    if (!/^ASL-T?\d{3,}$/.test(no)) return;
    const orders = getStore({ name: "orders", consistency: "strong" });
    if (!no.startsWith("ASL-T") && !(await orders.get(no))) return;
    const cut = (v, n = 120) => String(v || "").slice(0, n);
    const details = getStore({ name: "details", consistency: "strong" });
    await details.setJSON(no, {
      name: cut(d.full_name),
      service: cut(d.service),
      phone: cut(d.whatsapp, 30),
      link: cut(d.admin_link, 8000),
      at: new Date().toISOString()
    }, { onlyIfNew: true });
  }
};
