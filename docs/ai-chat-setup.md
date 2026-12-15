# Setting up the AI chat (one time, about 20 minutes)

The game never holds an AI key. A tiny free server on Cloudflare holds them, counts each visitor's messages, and asks Groq first, then Gemini. You do these steps; I can't sign up for you.

## 1. Make three free accounts
- Cloudflare: dash.cloudflare.com (free plan, no card needed for Workers)
- Groq: console.groq.com, then **API Keys**, then create a key
- Google AI Studio: aistudio.google.com, then **Get API key**, then create a key

Before you go on, open Groq's **Limits** page and Google's model list. Free limits and model names change. The models the server tries are listed in `worker/src/config.js`; change an id there if one is gone.

In Groq's **Data Controls** you can turn on Zero Data Retention. I recommend it, because her questions are personal.

Gemini is the backup, and it only sees a message when Groq is busy or used up. On Google's free tier, Google may use what is sent to improve its products, and people may review it. If that is not acceptable for her questions, leave out the Gemini key: the chat then uses Groq only and says the stars are quiet when Groq is full.

## 2. Put the server online (needs Node on your laptop)
In a terminal, in the `worker` folder of this repo:

    npx wrangler login
    npx wrangler kv namespace create LIMITS_KV

The second command prints an id. Paste it into `worker/wrangler.toml` where it says `PASTE_KV_NAMESPACE_ID_HERE`. Then:

    npx wrangler secret put GROQ_API_KEY
    npx wrangler secret put GEMINI_API_KEY
    npx wrangler deploy

Each `secret put` asks you to paste the key. The last command prints the server's address, like `https://card-school-chat.<your-name>.workers.dev`.

## 3. Tell the game the address
Send me the address. I rebuild the game with it and publish. (If you do it yourself: `VITE_CHAT_URL=<address> npm run standalone`, then copy `dist/card-school.html` to `docs/index.html` and push.)

## What it costs and what it limits
- Free. If the free allowances run out, the chat says the stars are quiet and the written reading stays.
- 15 messages a day per visitor. The automatic first reading counts as one.
- The server only keeps a counter per visitor per day, filed under the visitor's internet address for two days. It does not keep what she writes. The AI companies may keep it, as described above.
- The counter is approximate: two requests at the very same moment can both get through.
- Only these web addresses may use it: the ones in `ALLOWED_ORIGINS` in `worker/wrangler.toml`.
