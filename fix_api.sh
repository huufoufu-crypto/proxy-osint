#!/bin/bash
# Purane URLs ko naye numinfo API se replace kar rahe hain
sed -i 's|https://shadow-osint.vercel.app/?type=number&query={}&key=SH|https://numinfo.ai.studio/api/numinfo?q={}|g' lib/config.mjs
sed -i 's|https://shadow-osint.vercel.app/?type=aadhar&query={}&key=SH|https://numinfo.ai.studio/api/aadharinfo?q={}|g' lib/config.mjs
sed -i 's|https://shadow-osint.vercel.app/?type=instagram&username={}&key=SH|https://numinfo.ai.studio/api/instainfo?q={}|g' lib/config.mjs
sed -i 's|https://shadow-osint.vercel.app/?type=ifsc&query={}&key=SH|https://numinfo.ai.studio/api/bank?q={}|g' lib/config.mjs
sed -i 's|https://drift-vehicle-info.vercel.app/vehicle?key=DRIFT&rc={}|https://numinfo.ai.studio/api/rc?q={}|g' lib/config.mjs
sed -i 's|https://gst-to-info.vercel.app/?number={}&key=SH4DAW-D4DY|https://numinfo.ai.studio/api/gst?q={}|g' lib/config.mjs
sed -i 's|https://email-to-number-xi.vercel.app/?key=SH4DAW-D4DY&query={}|https://numinfo.ai.studio/api/osint?q={}|g' lib/config.mjs
sed -i 's|https://shadow-osint.vercel.app/?type=pan&query={}&key=SH|https://numinfo.ai.studio/api/osint?q={}|g' lib/config.mjs
sed -i 's|https://shadow-osint.vercel.app/?type=pincode&query={}&key=SH|https://numinfo.ai.studio/api/pincode?q={}|g' lib/config.mjs
echo "✅ Config file update ho gayi!"
