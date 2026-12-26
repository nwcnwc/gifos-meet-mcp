// The welcome bots' answers: common questions come from the built-in guide at once, the rest from a streamed model
// that is never cut while it makes progress, and a model that cannot answer still leaves a true, useful line.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { TOPICS, LANGS, MAX_ANSWER, match, answer, closest, detectLang, knowledgeText } from '../../examples/welcome-guide/guide.mjs';
import { askModel } from '../../examples/welcome-guide/model.mjs';
import { makeResponder, systemText, COMING } from '../../examples/welcome-guide/responder.mjs';

const ASKS = {
  what: ['Mia, what is GifOS?', 'what is this?', 'Hi Mia! What is this place?', 'Was ist GifOS?', '¿Qué es GifOS?', 'Что такое GifOS?', 'GifOS是什么？'],
  free: ['is it free?', 'how much does it cost?', 'Ist das kostenlos?', '¿Es gratis?', 'Это бесплатно?', '这个免费吗？'],
  install: ['do I need to install something?', 'do i have to sign up?', 'Muss ich etwas installieren?', '¿Necesito instalar algo?', 'Нужно что-то устанавливать?', '需要安装吗？'],
  start: ['how do I start a meeting?', 'Wie starte ich eine Besprechung?', '¿Cómo creo una reunión?', 'Как создать встречу?', '怎么发起会议？'],
  privacy: ['is it private?', 'is this encrypted?', 'Ist das verschlüsselt?', '¿Es privado?', 'Это безопасно?', '会议加密吗？'],
  invite: ['how do I invite a friend?', 'Wie lade ich jemanden ein?', '¿Cómo invito a alguien?', 'Как пригласить друга?', '怎么邀请朋友？'],
  password: ['how do passwords work?', 'can I lock the room?', 'Wie setze ich ein Passwort?', '¿Puedo poner una contraseña?', 'Как поставить пароль?', '怎么设置密码？'],
  apps: ['is there a phone app?', 'do you have an iPhone app?', 'Gibt es eine App fürs Handy?', '¿Hay una app para el teléfono?', 'Есть приложение для телефона?', '有手机应用吗？'],
  who: ['who made GifOS?', 'who is behind this?', 'Wer steckt hinter GifOS?', '¿Quién hizo GifOS?', 'Кто сделал GifOS?', 'GifOS是谁开发的？'],
  screen: ['how do I share my screen?', 'Wie teile ich meinen Bildschirm?', '¿Cómo comparto mi pantalla?', 'Как показать экран?', '怎么共享屏幕？'],
  size: ['how many people can join?', 'can I start a meeting with 500 people?'],
  translate: ['can GifOS translate what people say into Japanese?', 'Übersetzt GifOS?', '¿Puede traducir?', 'Он переводит речь?', '能翻译吗？'],
  bot: ['are you a bot?', 'Mia, are you a real person?', 'Bist du ein Bot?'],
};

test('common questions find their guide entry, in the five languages', () => {
  for (const [id, lines] of Object.entries(ASKS)) for (const l of lines) assert.equal(match(l, ['Mia'])?.id, id, l);
  assert.deepEqual(['Was ist GifOS?', '¿Qué es GifOS?', 'Что такое GifOS?', 'GifOS是什么？', 'what is GifOS?'].map((l) => match(l)?.lang), ['de', 'es', 'ru', 'zh', 'en']);
});

test('other lines are left to the model', () => {
  for (const l of ['can it run Doom?', 'will the price of bread go up next year?', 'what is the weather today?', 'what is a GIF made of?',
    'why does my friend sound like a robot voice when the train goes into a tunnel and can that be fixed somehow?',
    'lol that was great', 'what is GifOS? and can it run Doom?']) assert.equal(match(l, ['Mia']), null, l);
});

test('every entry has all five languages, fits one chat line, and uses no word we do not say', () => {
  for (const t of TOPICS) {
    assert.deepEqual(Object.keys(t.a), LANGS, t.id);
    for (const l of LANGS) {
      assert.ok([...t.a[l]].length <= MAX_ANSWER, `${t.id} ${l} is ${[...t.a[l]].length}`);
      assert.doesNotMatch(t.a[l], /sign.?in\b|sign.?out|account|hipaa|cjis|through our relay|I don't know/i, `${t.id} ${l}`);
    }
  }
});

test('the model gets the guide text itself, in a system prompt that never changes', () => {
  const cfg = { name: 'Mia', prompt: { system: 'You are {name}.', guardrails: ['Say you are a bot.'] }, limits: { max_reply_chars: 320 } };
  assert.equal(systemText(cfg), systemText(cfg));
  assert.ok(systemText(cfg).endsWith(knowledgeText()));
  for (const t of TOPICS) assert.ok(systemText(cfg).includes(answer(t.id, 'en')), t.id);
});

test('an unreachable model leaves the nearest entry for a known subject', () => {
  assert.equal(closest('does the price change for schools in my country when we are many'), 'free');
  assert.equal(detectLang('¿Puedes jugar conmigo?'), 'es');
});

// A stub server: `script(res, body)` writes the stream.
async function stub(t, script) {
  const seen = [];
  const s = http.createServer((req, res) => {
    let b = ''; req.on('data', (d) => { b += d; });
    req.on('end', () => { seen.push(JSON.parse(b)); script(res, seen.at(-1)); });
  });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  t.after(() => { s.closeAllConnections(); s.close(); });
  return { base_url: `http://127.0.0.1:${s.address().port}/v1`, model: 'm', seen };
}
// an address where nothing listens
async function nobody() {
  const s = http.createServer(); await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const { port } = s.address(); await new Promise((r) => s.close(r));
  return `http://127.0.0.1:${port}/v1`;
}
const sse = (o) => 'data: ' + JSON.stringify(o) + '\n\n';
const token = (c) => sse({ choices: [{ delta: { content: c } }] });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const slowly = (parts, gap) => async (res) => {
  res.writeHead(200, { 'content-type': 'text/event-stream' });
  for (const p of parts) { await sleep(gap); res.write(p); }
  res.end(sse({ choices: [{ delta: {}, finish_reason: 'stop' }] }) + 'data: [DONE]\n\n');
};

test('a slow answer that keeps coming is never cut, however long it takes', async (t) => {
  const p = await stub(t, slowly([sse({ prompt_progress: { processed: 1 } }), sse({ prompt_progress: { processed: 2 } }), token('Yes, '), token('it '), token('can.')], 250));
  // the whole answer takes 1.5 s, well over the 1 s allowed without progress
  assert.equal(await askModel({ ...p, stall_s: 1, connect_s: 1 }, [{ role: 'user', content: 'x' }]), 'Yes, it can.');
  assert.equal(p.seen[0].stream, true);
  assert.equal(p.seen[0].return_progress, true);
});

test('keep-alive comments are not progress; silence and no server are given up', async (t) => {
  const p = await stub(t, (res) => { res.writeHead(200); const i = setInterval(() => res.write(': ping\n\n'), 50); res.on('close', () => clearInterval(i)); });
  await assert.rejects(askModel({ ...p, stall_s: 0.5 }, []), /no progress/);
  const mute = await stub(t, () => {});
  await assert.rejects(askModel({ ...mute, connect_s: 0.2 }, []), /no response/);
  await assert.rejects(askModel({ base_url: await nobody(), model: 'm' }, []), /ECONNREFUSED/);
});

function bot(brain, extra = {}) {
  const sent = [], logs = [];
  const cfg = { name: 'Mia', answer: 'questions', prompt: { system: 'You are Mia.', guardrails: [] }, limits: { max_reply_chars: 320 }, brain };
  const on = makeResponder({ cfg, log: (s) => logs.push(s), ...extra });
  const room = { meeting_id: 'm1', sendChat: async (x) => sent.push(x) };
  return { sent, logs, ask: (text, from = 'Sam', open = true) => on({ text, from, open }, room) };
}

test('a guide question is answered without the model, in the language asked', async () => {
  const b = bot({ base_url: 'http://127.0.0.1:9/v1', model: 'm' }, { fetchFn: () => assert.fail('the model was called') });
  await b.ask('Mia, what is GifOS?');
  await b.ask('GifOS是什么', 'Li');
  await b.ask('lol that was great', 'Bo');
  assert.deepEqual(b.sent, [answer('what', 'en'), answer('what', 'zh')]);
});

test('a slow model: the visitor hears that an answer is coming, then gets it', async (t) => {
  const p = await stub(t, slowly([token('Not yet.')], 200));
  const b = bot(p, { noticeS: 0.05 });
  await b.ask('can it run Doom?');
  assert.deepEqual(b.sent, [COMING.en, 'Not yet.']);
});

test('a quick model answers with no notice, and one person’s turns stay their own', async (t) => {
  const p = await stub(t, slowly([token('No.')], 5));
  let now = 0;
  const b = bot(p, { now: () => now });
  await b.ask('can it run Doom?', 'Sam');
  await b.ask('does it play chess?', 'Bo');
  now = 20000;
  await b.ask('and music?', 'Sam');
  assert.deepEqual(b.sent, ['No.', 'No.', 'No.']);
  assert.deepEqual(p.seen.map((q) => q.messages.length), [2, 2, 4]);
  assert.equal(p.seen[0].messages[0].content, p.seen[2].messages[0].content);
  assert.doesNotMatch(b.logs.join(), /Doom|chess|Sam/);
});

test('a dead model: a true line with the nearest entry, never "I don\'t know"', async () => {
  const b = bot({ base_url: await nobody(), model: 'm' });
  await b.ask('will the price go up next year for my school?');
  await b.ask('¿Puedes jugar al ajedrez conmigo?', 'Ana');
  assert.ok(b.sent[0].includes(answer('free', 'en')), b.sent[0]);
  assert.match(b.sent[1], /https:\/\/gifos\.app\/about/);
  assert.doesNotMatch(b.sent.join(), /don't know/);
});
