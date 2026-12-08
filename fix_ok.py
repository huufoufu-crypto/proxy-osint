import re

file_path = "lib/botCore.mjs"
with open(file_path, "r") as f:
    content = f.read()

# Check karo ki "if (r.ok" ya "if (!res.ok" pattern kahan hai
print("Before change:")
for match in re.finditer(r'if\s*\(.*?\.ok.*?\)', content):
    print(f"Found: {match.group(0)}")

# Replace karo
content = re.sub(r'if\s*\(r\.ok\s*&&', 'if ((r.ok || r.success) &&', content)
content = re.sub(r'if\s*\(res\.ok\s*&&', 'if ((res.ok || res.success) &&', content)
content = re.sub(r'if\s*\(!res\.ok\)', 'if (!res.ok && !res.success)', content)
content = re.sub(r'if\s*\(!r\.ok\)', 'if (!r.ok && !r.success)', content)

with open(file_path, "w") as f:
    f.write(content)

print("✅ File patched!")
