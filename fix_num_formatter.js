import fs from 'fs';
const path = 'lib/formatters.mjs';
let content = fs.readFileSync(path, 'utf8');

const oldFuncRegex = /export function formatDirectoryDossierHtml\(query, fieldLabel, records, executionTimeMs\) \{[\s\S]*?\n\}/;

const newFunc = `export function formatDirectoryDossierHtml(query, fieldLabel, records, executionTimeMs) {
  if (!records || records.length === 0) {
    return {
      html: [\`🔍 <b>DIRECTORY SEARCH — NO MATCH</b>\`, \`<blockquote>No records found for <code>\${escapeHtml(query)}</code>.</blockquote>\`].join("\\n"),
    };
  }
  
  // Naye API ka data format handle kar rahe hain
  const r = records[0];
  
  const lines = [
    \`📂 <b>TARGET INFO FOUND</b>\`,
    \`Query: <code>\${escapeHtml(query)}</code>\`,
    \`\`,
    \`<blockquote>👤 <b>Name:</b> <b>\${escapeHtml(r.name || "N/A")}</b>\`,
    \`👪 <b>Father:</b> \${escapeHtml(r.fname || r.fathersName || "N/A")}\`,
    \`📱 <b>Mobile:</b> <code>\${escapeHtml(r.mobile || r.phoneNumber || query)}</code>\`,
    \`📞 <b>Alternate:</b> <code>\${escapeHtml(r.alt || r.otherNumber || "N/A")}</code>\`,
    \`🪪 <b>Aadhaar/ID:</b> <code>\${escapeHtml(r.id || r.aadharNumber || "N/A")}</code>\`,
    \`📧 <b>Email:</b> \${escapeHtml(r.email || "N/A")}\`,
    \`📡 <b>Circle:</b> \${escapeHtml(r.circle || "N/A")}</blockquote>\`,
    \`\`,
    \`<blockquote>🏠 <b>Address:</b>\n\${escapeHtml((r.address || "N/A").replace(/!!/g, ", ").replace(/!/g, " "))}</blockquote>\`,
    \`⚡ <i>Fetched in \${executionTimeMs}ms</i>\`
  ];

  const rowButtons = [];
  if (r.alt || r.otherNumber) rowButtons.push({ text: \`📞 Lookup Alt\`, callback_data: \`cmd:/alt \${r.alt || r.otherNumber}\` });
  if (r.id || r.aadharNumber) rowButtons.push({ text: \`🪪 Check ID\`, callback_data: \`cmd:/aadhar \${r.id || r.aadharNumber}\` });

  return {
    html: lines.join("\\n"),
    ...(rowButtons.length ? { replyMarkup: { inline_keyboard: [rowButtons] } } : {}),
  };
}`;

if (oldFuncRegex.test(content)) {
    content = content.replace(oldFuncRegex, newFunc);
    fs.writeFileSync(path, content);
    console.log("✅ formatters.mjs updated for new Number API format!");
} else {
    console.log("❌ Function nahi mila.");
}
