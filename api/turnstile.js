// Exposes the public Cloudflare Turnstile site key to the booking form.
// The site key is not a secret; the secret key stays server-side in /api/send.
module.exports = function handler(req, res) {
  res.setHeader("Cache-Control", "public, max-age=300");
  res.status(200).json({ siteKey: process.env.TURNSTILE_SITE_KEY || "" });
};
