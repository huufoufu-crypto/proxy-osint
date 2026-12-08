import re

file_path = "lib/config.mjs"
with open(file_path, "r") as f:
    content = f.read()

# Naya function code
new_func = '''export async function callBackendUserApi(type, term, extraParams = {}) {
  let path = "/api/user";
  if (type === "instagram") path = "/api/instainfo";
  else if (type === "mobile_number") path = "/api/numinfo";
  else if (type === "aadhar") path = "/api/aadharinfo";
  else if (type === "pincode") path = "/api/pincode";
  else if (type === "ifsc") path = "/api/bank";
  else if (type === "vehicle") path = "/api/rc";
  else if (type === "gst") path = "/api/gst";
  
  const url = new URL(`${API_BASE_URL}${path}`);
  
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
      status: res.status,
      executionTimeMs: Date.now() - t0,
      error: `Upstream returned HTTP ${res.status}`,
    };
  }
  return {
    ...json,
    httpStatus: res.status,
    executionTimeMs: json.executionTimeMs ?? Date.now() - t0,
  };
}'''

# Replace old function with new one
content = re.sub(r'export async function callBackendUserApi.*?\n}', new_func, content, flags=re.DOTALL)

with open(file_path, "w") as f:
    f.write(content)
print("✅ Function replaced successfully!")
