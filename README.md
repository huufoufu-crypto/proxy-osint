# Telegram Webhook Bot (Vercel Standalone)

Ready-to-deploy serverless Telegram webhook bot backed by your live API server (`https://numinfo.ai.studio`).

## Quick Deploy to Vercel
1. Upload this folder / repo to Vercel (or run `vercel --prod`).
2. Environment variables (pre-defaulted, override in Vercel Project Settings if desired):
   - `API_BASE_URL` = `https://numinfo.ai.studio`
   - `API_KEY` = `D@M0`
   - `TELEGRAM_BOT_TOKENS` = optional comma-separated BotFather tokens for `/bots/reconnect`
3. Connect any bot (or multiple bots at once):
   - Open `https://YOUR-VERCEL-APP.vercel.app/bots?bot_token=YOUR_BOTFATHER_TOKEN`
   - Or open `https://YOUR-VERCEL-APP.vercel.app/` in a browser and paste token(s).
4. Reconnect / update commands anytime:
   - `https://YOUR-VERCEL-APP.vercel.app/bots/reconnect?bot_token=TOKEN1,TOKEN2`
