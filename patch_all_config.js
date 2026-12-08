import fs from 'fs';
const path = 'lib/config.mjs';
let content = fs.readFileSync(path, 'utf8');

const oldFuncRegex = /export async function callBackendUserApi\(type, term, extraParams = \{\}\) \{[\s\S]*?\n\}/;

const newFunc = `export async function callBackendUserApi(type, term, extraParams = {}) {
  let path = "/api/user";
  
  // Numinfo API endpoints mapping (Docs ke according)
  if (type === "instainfo" || type === "instagram") path = "/api/instainfo";
  else if (type === "num" || type === "mobile_number" || type === "numinfo") path = "/api/numinfo";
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
    if (v !== undefined && v !== null && String(v) !== "") {
      url.searchParams.set(k, String(v));
    }
  }

  const t0 = Date.now();
  const res = await fetch(url.toString(), {
    method: "GET",
    headers: { Accept: "application/json" },
    signal: AbortSignal.timeout(25_000),
  });
  
  const text = await res.text();
  let json = {};
  try {
    json = JSON.parse(text);
  } catch {
    return {
      ok: false,
      success: false,
      status: res.status,
      executionTimeMs: Date.now() - t0,
      error: \`API returned non-JSON response (HTTP \${res.status})\`,
    };
  }
  return {
    ...json,
    httpStatus: res.status,
    executionTimeMs: json.executionTimeMs ?? (Date.now() - t0),
  };
}`;

if (oldFuncRegex.test(content)) {
    content = content.replace(oldFuncRegex, newFunc);
    fs.writeFileSync(path, content);
    console.log("✅ Config file successfully update ho gayi!");
} else {
    console.log("❌ Function nahi mila. Shayad pehle se change hai.");
}
