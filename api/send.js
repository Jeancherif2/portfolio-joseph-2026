const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

const LIMITS = { name: 120, email: 200, purpose: 60, org: 200, when: 200, message: 5000 };

function clean(value, max) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

// Validates the Cloudflare Turnstile token with Cloudflare's siteverify endpoint.
async function verifyTurnstile(token, ip) {
  const params = new URLSearchParams({
    secret: process.env.TURNSTILE_SECRET_KEY,
    response: token,
  });
  if (ip) params.append("remoteip", ip);

  const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
    method: "POST",
    body: params,
  });
  const result = await r.json();
  if (!result.success) {
    console.warn("Turnstile rejected:", result["error-codes"]);
  }
  return result.success === true;
}

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  let body;
  try {
    body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: "Invalid JSON" });
  }

  body = body && typeof body === "object" ? body : {};

  const name = clean(body.name, LIMITS.name);
  const email = clean(body.email, LIMITS.email);
  const purpose = clean(body.purpose, LIMITS.purpose);
  const org = clean(body.org, LIMITS.org);
  const when = clean(body.when, LIMITS.when);
  const message = clean(body.message, LIMITS.message);
  const turnstileToken = clean(body.turnstileToken, 4096);

  if (!name || !email || !message) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return res.status(400).json({ error: "Invalid email" });
  }

  // ── Anti-bot check (fails closed: no email is sent without a valid token) ──
  if (!process.env.TURNSTILE_SECRET_KEY) {
    console.error("TURNSTILE_SECRET_KEY is not configured");
    return res.status(500).json({ error: "Captcha not configured" });
  }

  if (!turnstileToken) {
    return res.status(400).json({ error: "Captcha required" });
  }

  try {
    const ip = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
    if (!(await verifyTurnstile(turnstileToken, ip))) {
      return res.status(403).json({ error: "Captcha failed" });
    }
  } catch (err) {
    console.error("Turnstile error:", err);
    return res.status(502).json({ error: "Captcha verification unavailable" });
  }

  try {
    await resend.emails.send({
      from: "Sarenhes Booking <booking@josephsarenhes.com>",
      to: ["sarenhesprod@gmail.com"],
      replyTo: email,
      subject: `[Booking] ${escapeHtml(purpose)} — ${escapeHtml(name)}`,
      html: `
        <h2 style="font-family:sans-serif">Nouvelle demande de booking</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Nom</td><td>${escapeHtml(name)}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Email</td><td>${escapeHtml(email)}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Motif</td><td>${escapeHtml(purpose)}</td></tr>
          ${org ? `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">Organisation</td><td>${escapeHtml(org)}</td></tr>` : ""}
          ${when ? `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">Quand</td><td>${escapeHtml(when)}</td></tr>` : ""}
        </table>
        <p style="font-family:sans-serif;font-weight:bold;margin-top:16px">Message</p>
        <blockquote style="font-family:sans-serif;border-left:3px solid #d97331;margin:0;padding:8px 16px">
          ${escapeHtml(message).replace(/\n/g, "<br>")}
        </blockquote>
      `,
    });

    res.status(200).json({ ok: true });
  } catch (err) {
    console.error("Resend error:", err);
    res.status(500).json({ error: "Failed to send email" });
  }
};
