# GifOS welcome guide (bot kit example)

Our own instance of the GifOS bot kit ([@gifos-app/agent/kit](https://github.com/nwcnwc/gifos-agent/blob/main/docs/bot-kit.md)):
a bot that welcomes people to GifOS, explains its features and helps them use them well. Its facts come from the
live https://gifos.app/llms.txt and https://gifos.app/meet/llms.txt, fetched at start and every hour, so they
follow the site. It says it is a bot, stays on GifOS, never asks for personal data and never claims to do what it
cannot.

| File | What |
|---|---|
| `mia.demo.bot.json`, `leo.demo.bot.json` | The demo pair: two siblings (Mia leads, Leo takes over when she is gone), an LLM brain on a local Ollama, the on-device Kokoro voice and the animated avatar. |
| `live.bot.json` | The always-on welcome bot: no LLM (answers from the live guide text), **no voice, no avatar** (it runs on a small computer). |
| `kit-handler.mjs` | The guard handler for a bot that runs as a guard (`examples/guard`): chat answers from the guide, else from the model. |
| `guide.mjs` | The built-in guide: the common questions, in English, German, Spanish, Russian and Chinese, answered at once. It is also all the model is told about GifOS. |
| `responder.mjs`, `model.mjs` | What happens to a line: guide, or a streamed model answer that is never cut while it progresses (a short "coming" line after 3 s; a true line with the nearest guide entry if the model cannot answer). |
| `check-guide.mjs` | Tells which of the guide's facts the live site no longer states. Run it after a site release. |

Run the demo pair in a room of your own (each bot is one process; Ollama with `qwen2.5:7b` and `kokoro-js` installed):

```sh
GIFOS_BOT_LINK=https://gifos.app/meet/<your-room> npx gifos-bot mia.demo.bot.json
GIFOS_BOT_LINK=https://gifos.app/meet/<your-room> npx gifos-bot leo.demo.bot.json
```

Copy a file to make your own bot: change the name, declaration, prompt, knowledge and link. The recipe has every
field, and the brain, voice and avatar choices with their costs.

To install the guard handler, copy `kit-handler.mjs`, `chat-gate.mjs`, `guide.mjs`, `responder.mjs` and `model.mjs`
into the handler folder together, then restart the guard. In `bot.json`, `brain.connect_s` (10) and `brain.stall_s`
(180) are how long a model server may stay silent; there is no limit on an answer that is progressing.
