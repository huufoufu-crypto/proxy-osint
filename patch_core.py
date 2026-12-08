import re

file_path = "lib/botCore.mjs"
with open(file_path, "r") as f:
    content = f.read()

new_func = '''async function runApiCommand(type, term, extraParams = {}) {
  const r = await callBackendUserApi(type, term, extraParams);
  if ((r.ok || r.success) && r.data !== undefined) {
    return { success: true, status: "ok", cached: Boolean(r.cached), executionTimeMs: r.executionTimeMs || 0, data: r.data };
  }
  if ((r.ok || r.success) && Array.isArray(r.results)) {
    return { success: true, status: "ok", cached: Boolean(r.cached), executionTimeMs: r.executionTimeMs || 0, results: r.results };
  }
  return {
    success: false,
    status: r.status || (r.httpStatus === 428 ? "captcha_required" : "error"),
    executionTimeMs: r.executionTimeMs || 0,
    error: r.error || "Lookup failed",
    data: r.data,
  };
}'''

content = re.sub(r'async function runApiCommand\(type, term, extraParams = \{\}\) \{.*?\n\}', new_func, content, flags=re.DOTALL)

with open(file_path, "w") as f:
    f.write(content)
print("✅ botCore.mjs successfully patched!")
