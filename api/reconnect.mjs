import { isValidTelegramToken, resolveWebhookBaseUrl } from "../lib/config.mjs";
import { connectSingleTelegramBot } from "../lib/botCore.mjs";

export default async function handler(req, res) {
  const baseUrl = resolveWebhookBaseUrl(req);
  const rawParam = String(
    req.query.bot_token ||
      req.query.bot_tokens ||
      req.body?.bot_token ||
      req.body?.bot_tokens ||
      process.env.TELEGRAM_BOT_TOKENS ||
      process.env.TELEGRAM_BOT_TOKEN ||
      ""
  ).trim();

  const tokens = Array.from(new Set(rawParam.split(/[\s,;]+/).map((t) => t.trim()).filter((t) => isValidTelegramToken(t)))).slice(0, 20);
  if (!tokens.length) {
    return res.status(200).json({
      success: true,
      reconnectedCount: 0,
      message: "Pass ?bot_token=TOKEN1,TOKEN2 or set TELEGRAM_BOT_TOKENS env var.",
    });
  }

  const results = await Promise.all(tokens.map((tok) => connectSingleTelegramBot(tok, baseUrl)));
  const okBots = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);
  return res.status(200).json({
    success: okBots.length > 0 || failed.length === 0,
    reconnectedCount: okBots.length,
    failedCount: failed.length,
    bots: okBots,
    errors: failed.map((f) => f.error),
  });
}
