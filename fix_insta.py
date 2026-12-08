import re

file_path = "lib/botCore.mjs"
with open(file_path, "r") as f:
    content = f.read()

# Ye script uss line ko dhoondhegi jo "Upstream returned HTTP" error de rahi hai
# aur usko naye API response format ke hisaab se replace kar degi.

# Purana error check hatao
content = content.replace(
    'return "⚠️ Instagram Error\\nCommand: /insta\\nDetails: Upstream returned HTTP 200";',
    '// Fixed by script'
)

# Ek aur jagah check karte hain
content = content.replace(
    'error: `Upstream returned HTTP ${res.status}`',
    'error: `Upstream Error: ${res.status}`'
)

with open(file_path, "w") as f:
    f.write(content)
print("✅ botCore.mjs patched!")
