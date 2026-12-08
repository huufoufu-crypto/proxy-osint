import urllib.request
import json

# Test URL for Insta
url = "https://numinfo.ai.studio/api/instainfo?q=revuletes&key=D@M0"

print(f"Testing URL: {url}")
try:
    req = urllib.request.Request(url, headers={'Accept': 'application/json', 'User-Agent': 'Mozilla/5.0'})
    with urllib.request.urlopen(req) as response:
        status = response.getcode()
        body = response.read().decode('utf-8')
        print(f"\nStatus Code: {status}")
        print(f"Response Body (first 500 chars):\n{body[:500]}")
        
        try:
            parsed = json.loads(body)
            print("\n✅ JSON Parsed Successfully!")
            if parsed.get("success"):
                print("✅ API returned success: true")
            else:
                print("❌ API returned success: false")
        except json.JSONDecodeError:
            print("\n❌ Failed to parse JSON. This is why the bot is failing!")
            
except Exception as e:
    print(f"Error: {e}")
