# Azeem's portfolio

- `index.html`: the whole site
- `api/wolf.js`: WOLF's brain (Nemotron through OpenRouter)

## Put it online

1. Put this folder in a GitHub repo and import it in Vercel. No build settings needed.
2. In Vercel, open Settings, then Environment Variables. Add `OPENROUTER_API_KEY` with your key.
3. Redeploy. WOLF now answers with Nemotron.

Never write the key in `index.html`, in the repo, or in a chat. Anyone could copy it.
To use another model, add `WOLF_MODEL`, for example `nvidia/nemotron-3-super-120b-a12b:free`.
Free models have rate limits. If one is busy, WOLF uses the short answers built into the page.

## Add your intro video to the hero

    mkdir frames
    ffmpeg -i intro.mp4 -vf "fps=15,scale=1280:-2" -frames:v 120 -c:v libwebp -quality 70 frames/%d.webp

Then set `FRAMES=0` in `index.html` to the number of files made. An 8 second clip gives 120 frames.

## Visitors' ideas (optional)
`api/idea.js` sends suggestions and votes to Telegram. In Vercel, add `TELEGRAM_BOT_TOKEN` (from BotFather) and `TELEGRAM_CHAT_ID`, then redeploy. Until then the idea box opens the visitor's email app and voting stays hidden.
