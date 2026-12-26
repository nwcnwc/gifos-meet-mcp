// What a welcome bot does with a line. A common question is answered at once from the built-in guide. Anything else
// goes to the model, with a short "coming" line in chat if it takes a while; if the model cannot answer, a true line
// says so and gives the nearest guide entry and the link. Logs carry times and topics, never anyone's words.
import { makeGate } from './chat-gate.mjs';
import { match, answer, closest, detectLang, knowledgeText } from './guide.mjs';
import { askModel } from './model.mjs';

export const NOTICE_S = 3;
export const COMING = {
  en: 'One moment, I am working on your answer.',
  de: 'Einen Moment, ich arbeite an deiner Antwort.',
  es: 'Un momento, estoy preparando tu respuesta.',
  ru: 'Минутку, готовлю ответ.',
  zh: '请稍等，我正在准备回答。',
};
const CANT = {
  en: 'I cannot work out a full answer right now.',
  de: 'Eine ausführliche Antwort schaffe ich gerade nicht.',
  es: 'Ahora mismo no puedo preparar una respuesta completa.',
  ru: 'Сейчас не получается подготовить полный ответ.',
  zh: '我现在无法给出完整的回答。',
};
const MORE = {
  en: 'The full guide: https://gifos.app/about',
  de: 'Die ganze Anleitung: https://gifos.app/about',
  es: 'La guía completa: https://gifos.app/about',
  ru: 'Полное описание: https://gifos.app/about',
  zh: '完整介绍：https://gifos.app/about',
};

export function unavailable(text, names, lang = detectLang(text)) {
  const id = closest(text, names);
  const near = id ? answer(id, lang) : '';
  return [CANT[lang], near, near && near.includes('https://') ? '' : MORE[lang]].filter(Boolean).join(' ');
}

// The fixed part of every request, byte-identical each time, so the server's prompt cache holds it.
export function systemText(cfg) {
  const g = (cfg.prompt.guardrails || []).map((x) => '- ' + x).join('\n');
  return [cfg.prompt.system.replace(/\{name\}/g, cfg.name), g && 'Rules:\n' + g,
    'Say yes or no only when a fact below says it, and never guess what GifOS can do or run: otherwise say you do not know and point to https://gifos.app.',
    `Answer in the language of the question, in at most ${cfg.limits.max_reply_chars} characters, plain text, no Markdown.`,
    'What you know (answer only from this; if it is not here, say you do not know):\n' + knowledgeText()].filter(Boolean).join('\n\n');
}

export function makeResponder({ cfg, key = '', clean = (s) => s, namesMe = () => false, fetchFn, now = Date.now, noticeS = NOTICE_S, log = (s) => console.error('welcome-guide: ' + s) }) {
  const names = [cfg.name];
  const system = systemText(cfg);
  // A guide answer costs nothing, so a newcomer may ask one after another; the model keeps the gate's own limits.
  const quick = makeGate({ now, perPersonS: 3, dailyCap: 40, roomPerMin: 20, roomDailyCap: 1000 });
  const slow = makeGate({ now });
  const history = new Map();   // meeting + person -> that person's recent turns (one visitor's words never shape another's answer)

  return async function onMessage(message, room) {
    const text = String(message.text || '');
    // Chat from anyone (message.open, sent to the lead bot only): a question or a line that names the bots. A person on
    // the Stage (the bot brought them up): a question or a line that names this bot.
    const hit = match(text, names);
    const asked = /[?？]\s*$/.test(text);
    if (!message.open && !hit && !namesMe(cfg, text) && !(cfg.answer === 'questions' && asked)) return;
    const gate = hit ? quick : slow;
    // the gate reads English question words: a guide question or a ?-line in any script counts as asked
    const line = hit || asked ? 'what ' + text.replace(/？/g, '?') : text;
    if (!gate.allow(line, message.from, names)) { if (gate.last !== 'not addressed') log('not answered: ' + gate.last); return; }

    const who = room.meeting_id + '\n' + String(message.from || '').trim().toLowerCase();
    const turns = history.get(who) || [];
    const remember = (reply) => {
      history.delete(who);
      history.set(who, [...turns, { role: 'user', content: text.slice(0, 500) }, { role: 'assistant', content: reply }].slice(-6));
      if (history.size > 200) history.delete(history.keys().next().value);
    };
    const started = now();

    if (hit) {
      const reply = answer(hit.id, hit.lang);
      remember(reply);
      await room.sendChat(reply);
      log(`guide ${hit.id} ${hit.lang} ${now() - started}ms`);
      return;
    }

    const lang = detectLang(text);
    let noticed = null;
    const timer = setTimeout(() => { noticed = Promise.resolve(room.sendChat(COMING[lang])).catch(() => {}); log('coming notice sent'); }, noticeS * 1000);
    let reply = '';
    try {
      reply = clean(await askModel(cfg.brain, [{ role: 'system', content: system }, ...turns, { role: 'user', content: text.slice(0, 1000) }], { key, fetchFn }));
      if (!reply) throw new Error('empty reply');
      remember(reply);
      log(`model ok ${now() - started}ms`);
    } catch (e) {
      reply = unavailable(text, names, lang);
      log(`model failed after ${now() - started}ms: ${String(e.message).slice(0, 120)}`);
    } finally { clearTimeout(timer); }
    await noticed;
    await room.sendChat(reply);
  };
}
