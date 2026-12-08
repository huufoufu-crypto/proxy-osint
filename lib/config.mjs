export const API_BASE_URL = (process.env.API_BASE_URL || "https://numinfo.ai.studio").trim().replace(/\/+$/, "");
export const API_KEY = (process.env.API_KEY || "D@M0").trim();
export const BOT_TOKEN_REGEX = /^\d{5,15}:[A-Za-z0-9_-]{20,}$/;

export const TG_EFFECT_CONFETTI = "5046509860389126442";
export const TG_EFFECT_FIRE = "5104841245755180586";
export const TG_EFFECT_THUMBS_UP = "5107584321108051014";

export const TELEGRAM_BOT_COMMANDS = [
  { command: "start", description: "Launch bot & interactive tools menu" },
  { command: "directory", description: "Auto-detect Phone, Aadhaar, Email + Telecom OSINT" },
  { command: "num", description: "Mobile directory dossier + carrier & E.164" },
  { command: "recon", description: "Domain, IP, SSL, Shodan CVEs & MAC recon" },
  { command: "osint", description: "Email breaches, username, Telegram & Discord" },
  { command: "rc", description: "Vehicle RC (VahanX + PolicyBazaar) & Global VIN" },
  { command: "vehforced", description: "Direct PolicyBazaar RC scrape (no VahanX)" },
  { command: "gst", description: "GSTIN 3-site CAPTCHA-free merge" },
  { command: "voter", description: "ECI Voter ID EPIC lookup with CAPTCHA" },
  { command: "insta", description: "Instagram public profile & posts" },
  { command: "snap", description: "Snapchat profile, Spotlight & Lenses" },
  { command: "bank", description: "Bank IFSC branch & Card BIN OSINT" },
  { command: "pin", description: "India Post PIN code lookup" },
  { command: "web", description: "Webpage unshortener, article text & SEO" },
  { command: "dev", description: "GitHub + README & npm/PyPI/Crates" },
  { command: "market", description: "FX currency, crypto & stock quotes" },
  { command: "lang", description: "Dictionary, phonetics & translator" },
  { command: "weather", description: "Live weather & 7-day forecast" },
  { command: "news", description: "Full inline news stories & summaries" },
  { command: "yt", description: "YouTube transcripts, chapters & videos" },
  { command: "ytdl", description: "YouTube video & audio stream downloader" },
  { command: "instadl", description: "Instagram Reel, Post & Carousel downloader" },
  { command: "pinterest", description: "Pinterest image finder search & pin downloader" },
  { command: "tiktok", description: "TikTok HD no-watermark video & audio downloader" },
  { command: "videodl", description: "All-type multi-platform video & media downloader" },
  { command: "wiki", description: "Wikipedia full encyclopedia extract" },
  { command: "play", description: "Google Play Store app search & details" },
  { command: "shodan", description: "Shodan InternetDB open ports & CVEs for IP" },
  { command: "mac", description: "IEEE MAC address OUI hardware vendor lookup" },
  { command: "tg", description: "Telegram public channel bio & recent posts" },
  { command: "discord", description: "Discord server invite member & boost stats" },
  { command: "pass", description: "Password leak check via HIBP k-anonymity" },
  { command: "merge", description: "Concurrent multi-source merge" },
  { command: "help", description: "Show all commands & usage" },
];

export function isValidTelegramToken(token) {
  return BOT_TOKEN_REGEX.test(String(token || "").trim());
}

export function maskBotToken(token) {
  const clean = String(token || "").trim();
  if (clean.length <= 14) return "***";
  return `${clean.slice(0, 8)}...${clean.slice(-4)}`;
}

export function resolveWebhookBaseUrl(req) {
  const envUrl = (process.env.WEBHOOK_BASE_URL || "").trim().replace(/\/+$/, "");
  if (envUrl) return envUrl;
  const proto = String(req.headers["x-forwarded-proto"] || "https").split(",")[0].trim() || "https";
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "").split(",")[0].trim();
  if (!host) return "";
  const isLocal = host.includes("localhost") || host.includes("127.0.0.1");
  return `${isLocal ? proto : "https"}://${host}`;
}

export async function callBackendUserApi(type, term, extraParams = {}) {
  // ✅ NAYI API INTEGRATION for Number Info
  if (type === "num" || type === "numinfo" || type === "mobile_number") {
    const url = `https://astha-9vd8.onrender.com/tapi-ef958e01ef43207c2f1d05dedaa85d43?Astha=${term}`;
    const t0 = Date.now();
    try {
      const res = await fetch(url, { headers: { Accept: "application/json" }, signal: AbortSignal.timeout(25000) });
      const json = await res.json();
      if (json.status === "success" && json.data) {
        // Response ko bot ke format mein convert kar rahe hain
        return {
          success: true,
          results: [json.data], // formatters isko array expect karta hai
          executionTimeMs: Date.now() - t0
        };
      }
      return { success: false, error: "Naya number API data nahi de payi." };
    } catch (e) {
      return { success: false, error: e.message };
    }
  }

  // Baaki APIs ke liye purana numinfo system
  let path = "/api/user";
  if (type === "instainfo" || type === "instagram") path = "/api/instainfo";
  else if (type === "adhar" || type === "aadhar" || type === "aadharinfo") path = "/api/aadharinfo";
  else if (type === "pincode" || type === "pin") path = "/api/pincode";
  else if (type === "bank" || type === "ifsc") path = "/api/bank";
  else if (type === "rc" || type === "vehicle" || type === "vehforced") path = "/api/rc";
  else if (type === "gst") path = "/api/gst";
  else if (type === "recon") path = "/api/recon";
  else if (type === "osint") path = "/api/osint";
  else if (type === "snapchat") path = "/api/snapchat_info";
  else if (type === "weather") path = "/api/weather";
  else if (type === "wiki") path = "/api/wiki";
  else if (type === "news") path = "/api/news";
  else if (type === "github") path = "/api/dev";
  else if (type === "youtube") path = "/api/youtube";
  else if (type === "ytdl") path = "/api/ytdl";
  else if (type === "instadl") path = "/api/instadl";
  else if (type === "pinterest") path = "/api/pinterest";
  else if (type === "tiktok") path = "/api/tiktok";
  else if (type === "videodl") path = "/api/videodl";
  else if (type === "playstore") path = "/api/playstore";
  else if (type === "lang" || type === "dict" || type === "translate") path = "/api/lang";
  else if (type === "market" || type === "crypto" || type === "currency") path = "/api/market";
  
  const url = new URL(API_BASE_URL + path);
  url.searchParams.set("q", term);
  if (API_KEY) url.searchParams.set("key", API_KEY);
  
  for (const [k, v] of Object.entries(extraParams)) {
    if (v !== undefined && v !== null && String(v) !== "") url.searchParams.set(k, String(v));
  }

  const t0 = Date.now();
  try {
    const res = await fetch(url.toString(), { method: "GET", headers: { Accept: "application/json" }, signal: AbortSignal.timeout(25_000) });
    const text = await res.text();
    let json = {};
    try { json = JSON.parse(text); } catch {
      return { ok: false, success: false, status: res.status, executionTimeMs: Date.now() - t0, error: `API returned non-JSON response (HTTP ${res.status})` };
    }
    return { ...json, httpStatus: res.status, executionTimeMs: json.executionTimeMs ?? (Date.now() - t0) };
  } catch(e) {
    return { success: false, error: e.message };
  }
}

export async function callBackendPath(pathAndQuery) {
  const url = `${API_BASE_URL}${pathAndQuery.startsWith("/") ? pathAndQuery : `/${pathAndQuery}`}`;
  const t0 = Date.now();
  const res = await fetch(url, {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(25_000),
  });
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, httpStatus: res.status, executionTimeMs: Date.now() - t0, error: `HTTP ${res.status}` };
  }
  return { ...json, httpStatus: res.status, executionTimeMs: json.executionTimeMs ?? Date.now() - t0 };
}
