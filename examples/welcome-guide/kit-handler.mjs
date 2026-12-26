// A guard handler for the welcome bots (examples/guard), in chat only: common questions from the built-in guide at
// once (guide.mjs), everything else from the model named in the bot's config (responder.mjs). The config is the bot
// kit's (@gifos-app/agent/kit): name, prompt, guardrails, limits and brain (base_url, model, key_file, max_tokens,
// temperature, connect_s, stall_s).
//
// With the guard's stage policy on, the guard calls onMessage only for the person it promoted, and only while this
// seat is on the Stage; other people's chat goes to the lead bot (message.open).
//
//   npm install @gifos-app/agent              (beside these files; a version with the kit, @gifos-app/agent/kit)
//   GIFOS_BOT_CONFIG=/path/to/bot.json        (optional; default: live.bot.json next to this file)
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadConfig, resolveKey, clip, filterReply, namesMe } from '@gifos-app/agent/kit';
import { makeResponder } from './responder.mjs';

const here = path.dirname(fileURLToPath(import.meta.url));
const cfg = loadConfig(process.env.GIFOS_BOT_CONFIG || path.join(here, 'live.bot.json'));
const clean = (s) => clip(filterReply(s, { allowedHosts: cfg.prompt.allowed_hosts || [] }), cfg.limits.max_reply_chars);

// No model in the config: the guide alone (the model call fails at once and says so).
const brain = cfg.brain.provider === 'openai' ? cfg.brain : { base_url: 'http://127.0.0.1:9', model: 'none' };

export const onMessage = makeResponder({ cfg: { ...cfg, brain }, key: brain === cfg.brain ? resolveKey(brain) : '', clean, namesMe });
