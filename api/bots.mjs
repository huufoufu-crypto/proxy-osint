import {
  API_BASE_URL,
  TELEGRAM_BOT_COMMANDS,
  isValidTelegramToken,
  resolveWebhookBaseUrl,
} from "../lib/config.mjs";
import { connectSingleTelegramBot, handleTelegramUpdate } from "../lib/botCore.mjs";
import { escapeAttr, escapeHtml } from "../lib/formatters.mjs";

function renderSetupHtml({ baseUrl, connectedBots = [], error = "" }) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Telegram Webhook Bot — Vercel Deployer</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; background: #020617; color: #e2e8f0; min-height: 100vh; padding: 24px 16px; display: flex; align-items: center; justify-content: center; }
    .card { width: 100%; max-width: 780px; background: #0f172a; border: 1px solid #1e293b; border-radius: 16px; padding: 28px; }
    h1 { margin: 0 0 8px; font-size: 22px; color: #f8fafc; }
    p { margin: 0 0 18px; color: #94a3b8; font-size: 14px; line-height: 1.5; }
    .ok-box { background: rgba(16,185,129,.1); border: 1px solid rgba(16,185,129,.35); border-radius: 12px; padding: 16px; margin-bottom: 20px; }
    .err-box { background: rgba(244,63,94,.12); border: 1px solid rgba(244,63,94,.35); border-radius: 12px; padding: 14px; margin-bottom: 18px; color: #fecdd3; font-size: 13px; }
    .row { display: flex; gap: 10px; flex-wrap: wrap; margin-bottom: 16px; }
    input { flex: 1; min-width: 240px; padding: 12px 14px; border-radius: 10px; border: 1px solid #334155; background: #020617; color: #f8fafc; font-family: ui-monospace, monospace; font-size: 13px; }
    button, .btn { padding: 12px 18px; border-radius: 10px; border: 0; background: #4f46e5; color: #fff; font-weight: 600; font-size: 14px; cursor: pointer; text-decoration: none; display: inline-flex; align-items: center; gap: 8px; }
    code { font-family: ui-monospace, monospace; background: #1e293b; padding: 2px 6px; border-radius: 6px; font-size: 12px; color: #a5b4fc; word-break: break-all; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(175px, 1fr)); gap: 8px; margin-top: 14px; }
    .cmd { background: #020617; border: 1px solid #1e293b; border-radius: 8px; padding: 8px 10px; font-size: 12px; }
    .cmd b { color: #818cf8; font-family: ui-monospace, monospace; }
  </style>
</head>
<body>
  <main class="card">
    <h1>⚡ Vercel Telegram Webhook Bot</h1>
    <p>Hit <code>${escapeHtml(baseUrl)}/bots?bot_token=TOKEN</code> to connect one or multiple bots (max_connections=100, ${TELEGRAM_BOT_COMMANDS.length} slash commands). Backend API: <code>${escapeHtml(API_BASE_URL)}</code></p>
    ${error ? `<div class="err-box"><b>Setup Error:</b> ${escapeHtml(error)}</div>` : ""}
    ${connectedBots
      .map(
        (b) => `<div class="ok-box">
      <div style="font-weight:700; color:#34d399; margin-bottom:6px;">✅ Connected: @${escapeHtml(b.username)} (${escapeHtml(b.firstName)})</div>
      <div style="font-size:13px; margin-bottom:10px;">Token: <code>${escapeHtml(b.maskedToken)}</code> · Webhook: <code>${escapeHtml(b.webhookUrl)}</code></div>
      <a class="btn" href="https://t.me/${escapeAttr(b.username)}" target="_blank" rel="noopener noreferrer">Open @${escapeHtml(b.username)} ↗</a>
    </div>`
      )
      .join("")}
    <form method="GET" action="/bots" class="row">
      <input type="text" name="bot_token" placeholder="BotFather token(s), comma-separated..." required />
      <button type="submit">Connect Webhook(s)</button>
    </form>
    <div style="font-size:12px; color:#94a3b8; font-weight:600; text-transform:uppercase;">Commands (${TELEGRAM_BOT_COMMANDS.length})</div>
    <div class="grid">
      ${TELEGRAM_BOT_COMMANDS.map((c) => `<div class="cmd"><b>/${escapeHtml(c.command)}</b><br/><span style="color:#94a3b8;">${escapeHtml(c.description)}</span></div>`).join("")}
    </div>
  </main>
</body>
</html>`;
}

export default async function handler(req, res) {
  if (req.method === "POST") {
    const botToken = String(req.query.bot_token || req.query.token || "").trim();
    if (!isValidTelegramToken(botToken)) {
      return res.status(401).json({ ok: false, error: "Invalid bot_token" });
    }
    if (req.body && typeof req.body === "object") {
      await handleTelegramUpdate(botToken, req.body).catch((e) => console.error("Webhook error:", e));
    }
    return res.status(200).json({ ok: true });
  }

  const baseUrl = resolveWebhookBaseUrl(req);
  const rawParam = String(req.query.bot_token || req.query.bot_tokens || req.query.token || "").trim();
  const wantsJson =
    req.query.format === "json" ||
    (req.headers.accept && req.headers.accept.includes("application/json") && !req.headers.accept.includes("text/html"));

  if (!rawParam) {
    if (wantsJson) {
      return res.status(200).json({
        success: true,
        runtime: "vercel-serverless",
        apiBaseUrl: API_BASE_URL,
        usage: `${baseUrl}/bots?bot_token=YOUR_TELEGRAM_BOT_TOKEN`,
        commands: TELEGRAM_BOT_COMMANDS.map((c) => `/${c.command}`),
      });
    }
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(200).send(renderSetupHtml({ baseUrl }));
  }

  const tokens = Array.from(new Set(rawParam.split(/[\s,;]+/).map((t) => t.trim()).filter(Boolean))).slice(0, 20);
  const results = await Promise.all(tokens.map((tok) => connectSingleTelegramBot(tok, baseUrl)));
  const connected = results.filter((r) => r.ok);
  const failed = results.filter((r) => !r.ok);

  if (connected.length === 0 && failed.length > 0) {
    if (wantsJson) return res.status(failed[0].statusCode || 400).json({ success: false, error: failed[0].error });
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    return res.status(failed[0].statusCode || 400).send(renderSetupHtml({ baseUrl, error: failed[0].error }));
  }

  if (wantsJson) {
    return res.status(200).json({
      success: true,
      connectedCount: connected.length,
      failedCount: failed.length,
      bots: connected,
      errors: failed.map((f) => f.error),
    });
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(
    renderSetupHtml({
      baseUrl,
      connectedBots: connected,
      error: failed.length ? failed.map((f) => f.error).join("; ") : "",
    })
  );
}
