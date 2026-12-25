// A guard handler that lets the bot talk with people through Claude (Anthropic SDK).
//
// The guard calls onMessage(message, room) on the lead bot for every chat or spoken line a person sends in the
// guarded room. message: { text, from, kind: 'chat' | 'speech', at }. room.sendChat(text) answers in chat;
// room.say(text) speaks (when the bot has a voice set up).
//
//   GIFOS_HANDLER_DIR=<this folder>         (the server loads handlers from that folder only)
//   npm install @anthropic-ai/sdk          (beside this file)
//   export ANTHROPIC_API_KEY=...           (or an `ant auth login` profile)
//
// It answers lines that ask a question or name the bot, through the welcome bots' chat gate (one answer per person per
// 10 s and 20 a day, and a cap for the whole room a minute and a day), keeps a short history per person (one visitor's
// words never shape the answer to another), and never answers itself.
import Anthropic from '@anthropic-ai/sdk';
import { makeGate } from '../welcome-guide/chat-gate.mjs';

const client = new Anthropic();
const BOT = process.env.GIFOS_BOT_NAME || 'GifOS Welcome';
const SYSTEM = `You are ${BOT}, the host bot of a public GifOS video room. Be warm and brief: one or two short sentences, plain text, no markdown. ` +
  'Help people find their way (camera, microphone, chat, the Vote button to remove someone who is out of line). ' +
  'Never ask for personal details. If someone is in danger or reports abuse, tell them to use Vote and to contact local services.';
const history = new Map();   // meeting_id + person -> that person's recent turns with the bot
const MAX_TURNS = 20;
const gate = makeGate();

export async function onMessage(message, room) {
  if (!gate.allow(message.text, message.from, [BOT])) {
    if (gate.last === 'room limit') console.error('claude-handler: the room reached its answer limit; a line is not answered');
    return;
  }
  const key = room.meeting_id + '\n' + String(message.from || '').trim().toLowerCase();
  const turns = history.get(key) || [];
  turns.push({ role: 'user', content: `${message.from}: ${message.text}` });
  let response;
  try {
    response = await client.beta.messages.create({
      model: 'claude-opus-5-5',
      max_tokens: 4096,                            // room for the model's thinking before its short reply
      output_config: { effort: 'low' },          // chat replies: fast and short
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',                        // a declined request is retried on a fallback model
      system: SYSTEM,
      messages: turns.slice(-MAX_TURNS),
    });
  } catch (e) {
    if (e instanceof Anthropic.RateLimitError) { console.error('claude-handler: rate limited; a line is not answered'); return; }
    if (e instanceof Anthropic.APIError) { console.error('claude-handler: API error ' + e.status); return; }
    throw e;
  }
  if (response.stop_reason === 'refusal') return;
  const text = response.content.filter((b) => b.type === 'text').map((b) => b.text).join(' ').trim();
  if (!text) { console.error('claude-handler: no reply text (stop_reason ' + response.stop_reason + ')'); return; }
  turns.push({ role: 'assistant', content: text });
  history.set(key, turns.slice(-MAX_TURNS));
  await room.sendChat(text.slice(0, 2000));
}
