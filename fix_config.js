const fs = require('fs');
const path = 'lib/config.mjs';
let content = fs.readFileSync(path, 'utf8');

// Purana catch block dhoondho
const oldCatch = `  try {
    json = JSON.parse(text);
  } catch {
    return {
      ok: false,
      status: res.status,
      executionTimeMs: Date.now() - t0,
      error: \`Upstream returned HTTP \${res.status}\`,
    };
  }`;

// Naya catch block jo HTML aane par bhi crash nahi karega
const newCatch = `  try {
    json = JSON.parse(text);
  } catch {
    // Agar HTML ya non-JSON aata hai, toh error throw karne ke bajaye success:false bhej do
    return {
      ok: false,
      success: false,
      status: res.status,
      httpStatus: res.status,
      executionTimeMs: Date.now() - t0,
      error: \`API returned non-JSON response (HTTP \${res.status})\`,
    };
  }`;

if (content.includes(oldCatch)) {
    content = content.replace(oldCatch, newCatch);
    fs.writeFileSync(path, content);
    console.log("✅ config.mjs patched successfully! Ab non-JSON response crash nahi karega.");
} else {
    console.log("❌ Purana catch block nahi mila. Shayad pehle se fix hai.");
}
