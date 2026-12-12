// Prints protests that haven't been reviewed yet, as JSON. Uses the private server key in .private/service_key.
const fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const key = fs.readFileSync(path.join(root, ".private/service_key"), "utf8").trim();
const URL = "https://yuwfuqptcydpizgvwoux.supabase.co/rest/v1/protests";
fetch(URL + "?select=id,created_at,kind,item,to_es,prompt,expected,answer,auto_ok&reviewed=is.false&order=id", { headers: { apikey: key, Authorization: "Bearer " + key } })
  .then(async (r) => { if (!r.ok) throw new Error(r.status + " " + (await r.text())); console.log(JSON.stringify(await r.json(), null, 1)); })
  .catch((e) => { console.error("FAILED:", e.message); process.exit(1); });
