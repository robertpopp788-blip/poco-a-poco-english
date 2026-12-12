// Usage: node review/mark.js '[{"id":12,"verdict":"approved: dad is a common word for father"}, {"id":13,"verdict":"rejected: horse is caballo"}]'
// Verdict must start with "approved" or "rejected". The text after ":" is shown to her in the app.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const key = fs.readFileSync(path.join(root, ".private/service_key"), "utf8").trim();
const URL = "https://yuwfuqptcydpizgvwoux.supabase.co/rest/v1/protests";
const list = JSON.parse(process.argv[2] || "[]");
(async () => {
  for (const { id, verdict } of list) {
    if (!/^(approved|rejected)/.test(verdict)) throw new Error("bad verdict for " + id);
    const r = await fetch(URL + "?id=eq." + id, { method: "PATCH", headers: { apikey: key, Authorization: "Bearer " + key, "Content-Type": "application/json", Prefer: "return=minimal" }, body: JSON.stringify({ reviewed: true, verdict }) });
    if (!r.ok) throw new Error(id + ": " + r.status + " " + (await r.text()));
  }
  console.log("marked", list.length);
})().catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
