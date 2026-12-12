// Supabase Edge Function: sends the daily reminder notifications.
// Called by a database cron job every 5 minutes, and by the app's "send a test" button.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);
webpush.setVapidDetails(
  "https://robertpopp788-blip.github.io/poco-a-poco-english/",
  Deno.env.get("VAPID_PUBLIC")!,
  Deno.env.get("VAPID_PRIVATE")!,
);

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const reply = (o: unknown, status = 200) =>
  new Response(JSON.stringify(o), { status, headers: { ...cors, "Content-Type": "application/json" } });

type Row = { endpoint: string; user_id: string; sub: any; times: string[]; tz: string; last_sent: string | null };

function localNow(tz: string) {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-CA", {
      timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
    }).formatToParts(new Date()).map((x) => [x.type, x.value]),
  );
  return { date: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}

async function send(row: Row, title: string, body: string) {
  try {
    await webpush.sendNotification(row.sub, JSON.stringify({ title, body }), { TTL: 3600 });
    return true;
  } catch (e: any) {
    if (e?.statusCode === 404 || e?.statusCode === 410) await db.from("push_subs").delete().eq("endpoint", row.endpoint);
    else console.error("push failed", e?.statusCode, e?.body || e?.message);
    return false;
  }
}

// True when all four of today's mini-sessions are done, so we don't nag.
async function finishedToday(userId: string, date: string) {
  const { data } = await db.from("progress").select("json").eq("user_id", userId).maybeSingle();
  try {
    const day = JSON.parse(data!.json).days[date] || {};
    return ["vocab", "grammar", "reading", "speaking"].every((k) => day[k]);
  } catch {
    return false;
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });

  // Scheduled run
  if (req.headers.get("x-cron-secret") === Deno.env.get("CRON_SECRET")) {
    const { data, error } = await db.from("push_subs").select("*");
    if (error) return reply({ error: error.message }, 500);
    let sent = 0;
    for (const row of data as Row[]) {
      let now;
      try { now = localNow(row.tz); } catch { continue; }
      const due = row.times.find((t) => {
        const [h, m] = t.split(":").map(Number);
        const late = now.min - (h * 60 + m);
        return late >= 0 && late < 10;
      });
      if (!due) continue;
      const stamp = `${now.date} ${due}`;
      if (row.last_sent === stamp) continue;
      await db.from("push_subs").update({ last_sent: stamp }).eq("endpoint", row.endpoint);
      if (await finishedToday(row.user_id, now.date)) continue;
      if (await send(row, "Poco a Poco 🌱", "2 minutes of English? · ¿2 minutos de inglés?")) sent++;
    }
    return reply({ checked: data!.length, sent });
  }

  // Test button: a signed-in person can only notify their own devices
  const jwt = (req.headers.get("Authorization") || "").replace("Bearer ", "");
  const { data: auth } = await db.auth.getUser(jwt);
  if (!auth?.user) return reply({ error: "not signed in" }, 401);
  const { data } = await db.from("push_subs").select("*").eq("user_id", auth.user.id);
  let sent = 0;
  for (const row of (data || []) as Row[]) {
    if (await send(row, "Poco a Poco 🌱", "Notifications work! · ¡Funcionan!")) sent++;
  }
  return reply({ sent });
});
