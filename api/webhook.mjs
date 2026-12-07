import { isValidTelegramToken } from "../lib/config.mjs";
import { handleTelegramUpdate } from "../lib/botCore.mjs";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(200).json({ ok: true, message: "Telegram webhook endpoint active (POST updates here)." });
  }
  const botToken = String(req.query.bot_token || req.query.token || "").trim();
  if (!isValidTelegramToken(botToken)) {
    return res.status(401).json({ ok: false, error: "Invalid bot_token" });
  }
  if (req.body && typeof req.body === "object") {
    await Promise.race([
      handleTelegramUpdate(botToken, req.body).catch((err) => {
        console.error("[VercelBot] Update error:", err?.message || err);
      }),
      new Promise((resolve) => setTimeout(resolve, 25_000)),
    ]);
  }
  if (!res.headersSent) {
    return res.status(200).json({ ok: true });
  }
}
