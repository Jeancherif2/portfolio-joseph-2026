const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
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

  const { name, email, purpose, org, when, message } = body;

  if (!name?.trim() || !email?.trim() || !message?.trim()) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  try {
    await resend.emails.send({
      from: "Sarenhes Booking <booking@josephsarenhes.com>",
      to: ["sarenhesprod@gmail.com"],
      replyTo: email.trim(),
      subject: `[Booking] ${escapeHtml(purpose)} — ${escapeHtml(name)}`,
      html: `
        <h2 style="font-family:sans-serif">Nouvelle demande de booking</h2>
        <table style="font-family:sans-serif;border-collapse:collapse">
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Nom</td><td>${escapeHtml(name)}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Email</td><td>${escapeHtml(email)}</td></tr>
          <tr><td style="padding:4px 12px 4px 0;font-weight:bold">Motif</td><td>${escapeHtml(purpose)}</td></tr>
          ${org?.trim() ? `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">Organisation</td><td>${escapeHtml(org)}</td></tr>` : ""}
          ${when?.trim() ? `<tr><td style="padding:4px 12px 4px 0;font-weight:bold">Quand</td><td>${escapeHtml(when)}</td></tr>` : ""}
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
