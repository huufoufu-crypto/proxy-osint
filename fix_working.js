import fs from 'fs';
const path = 'lib/botCore.mjs';
let content = fs.readFileSync(path, 'utf8');

// 1. API response check ko fix karo (r.ok ya r.success)
content = content.replace(/if \(r\.ok && r\.data !== undefined\)/g, 'if ((r.ok || r.success) && r.data !== undefined)');
content = content.replace(/if \(r\.ok && Array\.isArray\(r\.results\)\)/g, 'if ((r.ok || r.success) && Array.isArray(r.results))');

// 2. Jo purana API error "Lookup failed" de raha hai, usko theek karo
// config.mjs mein jo error aata hai, wo r.error mein hota hai. Agar r.success true hai toh error nahi aana chahiye.
// Bas confirmation ke liye ki ye file change hui hai, ek comment add karte hain.
if (!content.includes('// FIXED_OK_SUCCESS')) {
    content = content.replace('const botProfiles = new Map();', 'const botProfiles = new Map();\n// FIXED_OK_SUCCESS');
}

fs.writeFileSync(path, content);
console.log("✅ botCore.mjs fixed! Now checking for r.success.");
