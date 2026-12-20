# NEUXION AI

A responsive AI chat website starter with a dark navy / electric violet interface.

## Requirements
- Node.js 18 or newer
- An API key from an AI provider that supports the OpenAI-compatible `/chat/completions` format

## Run on Windows
1. Extract the ZIP.
2. Open the extracted `neuxion` folder.
3. In the folder address bar, type `cmd` and press Enter.
4. Run:

   ```bat
   npm install
   ```

5. Make a copy of `.env.example` and name the copy `.env`.
6. Open `.env` in Notepad and fill in `AI_API_KEY`. Keep the key private; do not put it in browser code or share it.
7. Check `AI_BASE_URL` and `AI_MODEL` against your provider's documentation.
8. Start the website:

   ```bat
   npm start
   ```

9. Open http://localhost:3000 in your browser.

## Configuration
- `AI_API_KEY`: private provider API key
- `AI_BASE_URL`: provider API base URL, without a trailing slash
- `AI_MODEL`: model name supported by your provider
- `PORT`: local server port (default 3000)

Neuxion does not include an API key or paid AI access. The website UI can start without a key, but chat replies require a configured provider. API keys are read by the server only and are never sent to the browser.

## Project structure
- `server.js` — Express server and protected AI API call
- `public/index.html` — website structure
- `public/styles.css` — responsive visual design
- `public/app.js` — chat interface behavior
- `.env.example` — configuration template

## Notes
This starter does not include live web search, image uploads, voice, or long-term memory yet. Those can be added as separate features after the base AI connection works.
