// netlify/functions/redeem-reward.js
//
// Issues and burns a reward claim. The clock lives here, not in the browser,
// so changing a phone's time does nothing.
//
// action "status" - what is this customer's current claim? Called on load.
// action "redeem" - burn it now. Returns the window staff will see counting
//                   down. Calling it twice returns the same already-used
//                   claim rather than issuing a second reward.

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_SERVICE_KEY = process.env.SUPABASE_SERVICE_KEY;

// Seconds staff have to see the live screen. Override with
// REDEEM_WINDOW_SECONDS in Netlify if 60 proves too tight at a busy counter.
const WINDOW_S = parseInt(process.env.REDEEM_WINDOW_SECONDS || "60", 10);

const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json",
};

const sb = {
  apikey: SUPABASE_SERVICE_KEY,
  Authorization: `Bearer ${SUPABASE_SERVICE_KEY}`,
  "Content-Type": "application/json",
};

// No I, O, 0 or 1 - they get misread across a counter.
function makeCode() {
  const cs = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += cs[Math.floor(Math.random() * cs.length)];
  return s.slice(0, 3) + "-" + s.slice(3);
}

const shape = (row) => {
  if (!row) return { state: "none" };
  const now = Date.now();
  const exp = row.expires_at ? new Date(row.expires_at).getTime() : 0;
  if (!row.redeemed_at) return { state: "ready", code: row.code, id: row.id };
  if (exp > now) {
    return {
      state: "live",
      code: row.code,
      id: row.id,
      secondsLeft: Math.max(0, Math.round((exp - now) / 1000)),
      windowSeconds: WINDOW_S,
    };
  }
  return { state: "used", code: row.code, id: row.id, redeemedAt: row.redeemed_at };
};

exports.handler = async (event) => {
  if (event.httpMethod === "OPTIONS") return { statusCode: 200, headers, body: "" };
  if (event.httpMethod !== "POST")
    return { statusCode: 405, headers, body: JSON.stringify({ error: "Method not allowed" }) };

  let body;
  try { body = JSON.parse(event.body); }
  catch { return { statusCode: 400, headers, body: JSON.stringify({ error: "Invalid JSON" }) }; }

  const slug = (body.slug || "").trim();
  const email = (body.email || "").trim().toLowerCase();
  const action = body.action === "redeem" ? "redeem" : "status";
  const reward = body.reward || null;

  if (!slug || !email)
    return { statusCode: 400, headers, body: JSON.stringify({ error: "slug and email required" }) };

  const base = `${SUPABASE_URL}/rest/v1/reward_claims`;
  const q = `business_slug=eq.${encodeURIComponent(slug)}&email=eq.${encodeURIComponent(email)}`;

  try {
    // Newest claim for this customer at this business.
    const r = await fetch(`${base}?${q}&order=created_at.desc&limit=1`, { headers: sb });
    if (!r.ok) throw new Error(`lookup ${r.status}: ${await r.text()}`);
    const rows = await r.json();
    let row = rows[0] || null;

    if (action === "status") {
      return { statusCode: 200, headers, body: JSON.stringify(shape(row)) };
    }

    // --- redeem ---
    const now = Date.now();
    const live = row && row.redeemed_at &&
                 row.expires_at && new Date(row.expires_at).getTime() > now;
    // Double-tap inside the window shows the same screen, not a new reward.
    if (live) return { statusCode: 200, headers, body: JSON.stringify(shape(row)) };

    // Already spent and the window is over - never issue a second one here.
    // A fresh claim is created only after the customer earns the goal again,
    // which the app signals with allowNew.
    if (row && row.redeemed_at && !body.allowNew) {
      return { statusCode: 200, headers, body: JSON.stringify(shape(row)) };
    }

    const expires = new Date(now + WINDOW_S * 1000).toISOString();

    if (row && !row.redeemed_at) {
      // An unburned claim exists: burn that one.
      const up = await fetch(`${base}?id=eq.${row.id}`, {
        method: "PATCH",
        headers: { ...sb, Prefer: "return=representation" },
        body: JSON.stringify({ redeemed_at: new Date(now).toISOString(), expires_at: expires }),
      });
      if (!up.ok) throw new Error(`burn ${up.status}: ${await up.text()}`);
      row = (await up.json())[0];
    } else {
      // First claim, or a new one after a fresh goal.
      const ins = await fetch(base, {
        method: "POST",
        headers: { ...sb, Prefer: "return=representation" },
        body: JSON.stringify({
          business_slug: slug,
          email,
          reward,
          code: makeCode(),
          redeemed_at: new Date(now).toISOString(),
          expires_at: expires,
        }),
      });
      if (!ins.ok) throw new Error(`insert ${ins.status}: ${await ins.text()}`);
      row = (await ins.json())[0];
    }

    return { statusCode: 200, headers, body: JSON.stringify(shape(row)) };
  } catch (e) {
    console.error("redeem-reward:", e.message);
    return { statusCode: 500, headers, body: JSON.stringify({ error: e.message }) };
  }
};
