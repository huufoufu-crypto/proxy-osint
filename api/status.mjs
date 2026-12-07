import { API_BASE_URL, TELEGRAM_BOT_COMMANDS, isValidTelegramToken, maskBotToken } from "../lib/config.mjs";

export default async function handler(_req, res) {
  const configuredTokens = (process.env.TELEGRAM_BOT_TOKENS || process.env.TELEGRAM_BOT_TOKEN || "")
    .split(/[\s,;]+/)
    .map((t) => t.trim())
    .filter((t) => isValidTelegramToken(t));

  let backendOk = false;
  try {
    const r = await fetch(`${API_BASE_URL}/health`, { signal: AbortSignal.timeout(4000) });
    backendOk = r.ok;
  } catch {
    backendOk = false;
  }

  return res.status(200).json({
    success: true,
    runtime: "vercel-serverless",
    apiBaseUrl: API_BASE_URL,
    backendReachable: backendOk,
    configuredEnvBots: configuredTokens.map(maskBotToken),
    commandsCount: TELEGRAM_BOT_COMMANDS.length,
  });
}
