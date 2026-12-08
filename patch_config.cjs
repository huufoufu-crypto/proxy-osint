const fs = require('fs');
const path = 'lib/config.mjs';
let content = fs.readFileSync(path, 'utf8');

const oldFuncRegex = /export async function callBackendUserApi\(type, term, extraParams = \{\}\) \{[\s\S]*?\n\}/;
const oldFuncMatch = content.match(oldFuncRegex);

const newFunc = `export async function callBackendUserApi(type, term, extraParams = {}) {
  let path = "/api/user";
  if (type === "instainfo" || type === "instagram") path = "/api/instainfo";
  else if (type === "num" || type === "mobile_number") path = "/api/numinfo";
  else if (type === "adhar" || type === "aadhar") path = "/api/aadharinfo";
  else if (type === "pincode" || type === "pin") path = "/api/pincode";
  else if (type === "bank" || type === "ifsc") path = "/api/bank";
  else if (type === "rc" || type === "vehicle") path = "/api/rc";
  else if (type === "gst") path = "/api/gst";
  
  const url = new URL(API_BASE_URL + path);
  
  url.searchParams.set("q", term);
  url.searchParams.set("key", API_KEY);
  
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
      error: \`Upstream returned non-JSON response (HTTP \${res.status})\`,
    };
  }
  return {
    ...json,
    httpStatus: res.status,
    executionTimeMs: json.executionTimeMs || (Date.now() - t0),
  };
}`;

if (oldFuncMatch) {
    content = content.replace(oldFuncRegex, newFunc);
    fs.writeFileSync(path, content);
    console.log("✅ Config function successfully EOF se replace ho gaya bhai!");
} else {
    console.log("❌ Function match nahi hua. File manually check karni padegi.");
}
