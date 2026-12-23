// Tool schemas and handlers over a real MCP client/server pair, with the
// browser replaced by a fake bot that records what it was asked to do.
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createServer } from '../../src/server.js';
import { loadConfig } from 'gifos-mcp-core/src/config.js';
import { MeetingStore } from 'gifos-mcp-core/src/meetings.js';
import { tmpHome } from './fixtures/tmp-home.js';

class FakeBot {
  constructor() { this.calls = []; this.lines = {}; this.seq = 0; this.started = 0; this.failJoin = ''; }
  async ensureStarted() { this.started++; }
  async join(link, password) {
    this.calls.push(['join', link, password]);
    if (this.failJoin) throw new Error(this.failJoin);
    const id = 'mt_' + (++this.seq);
    this.lines[id] = [];
    return id;
  }
  async leave(id) { this.calls.push(['leave', id]); }
  async transcribe(id, on) { this.calls.push(['transcribe', id, on]); }
  async say(id, text) { this.calls.push(['say', id, text]); }
  async transcript(id) { this.calls.push(['transcript', id]); return (this.lines[id] || []).join('\n'); }
  async info() { return { state: 'ready', bot_name: 'notes-test' }; }
}

let home, cfg, meetings, bot, client;

async function connect() {
  const server = createServer({ cfg, meetings, bot });
  const [a, b] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'unit', version: '1' });
  await Promise.all([server.connect(a), client.connect(b)]);
}
const call = (name, args = {}) => client.callTool({ name, arguments: args });
const text = (r) => r.content[0].text;
const json = (r) => JSON.parse(text(r));
const ADMIN = 'owner-key-77';

async function mint(name = 'Demo meeting') {
  const r = json(await call('create_meeting', { name, admin_password: ADMIN }));
  assert.deepEqual(Object.keys(r).sort(), ['host_runs_room', 'invite', 'link', 'meeting_id']);
  assert.equal(r.host_runs_room, true);
  assert.equal(r.invite.join_url, r.link);
  assert.equal(JSON.stringify(r).includes(ADMIN), false);
  const listed = json(await call('list_meetings'));
  const row = listed.meetings.find((m) => m.link === r.link);
  assert.ok(row, 'the minted room is on the meeting list');
  assert.equal(row.topic, name);
  assert.equal('room_password' in row, false);
  assert.equal('admin_password' in row, false);
  return { link: r.link, meeting_id: row.meeting_id, topic: name };
}

beforeEach(async () => {
  home = tmpHome('gifos-mcp-unit-');
  cfg = loadConfig({ GIFOS_MCP_HOME: home, GIFOS_URL: 'http://127.0.0.1:19510/' });
  meetings = new MeetingStore(home);
  bot = new FakeBot();
  await connect();
});

test('lists every tool with an input schema', async () => {
  const { tools } = await client.listTools();
  const names = tools.map((t) => t.name).sort();
  assert.deepEqual(names, ['booth_status', 'cancel_schedule', 'capacity_status', 'close_booth', 'create_meeting', 'end_meeting', 'get_agenda', 'get_host_password', 'get_meeting_state', 'get_past_meeting', 'get_recording', 'get_transcript', 'guard_room', 'guard_status',
    'import_schedule', 'join_meeting', 'leave_meeting', 'list_apps', 'list_meetings', 'list_past_meetings', 'list_schedule', 'meeting_status', 'meetings_report',
    'mute', 'next_agenda_item', 'open_booth', 'play_video', 'publish_to_tv', 'raise_hand', 'run_app', 'say', 'schedule_meeting', 'send_chat', 'set_agenda', 'set_bot_profile', 'set_camera', 'set_mic', 'share_content',
    'sign_in_as_host', 'snapshot', 'stage', 'start_meeting', 'start_recording', 'status', 'stop_app', 'stop_guard', 'stop_recording', 'stop_tv_listing', 'stop_video', 'tail_events', 'tail_lines', 'tail_transcript', 'take_turns', 'unmute', 'update_schedule', 'update_tv_listing', 'use_credentials', 'wait_for_speech', 'wait_lines']);
  for (const t of tools) {
    assert.equal(t.inputSchema.type, 'object', t.name);
    assert.ok(t.description && t.description.length > 20, t.name + ' has a description');
  }
  const create = tools.find((t) => t.name === 'create_meeting');
  assert.deepEqual(create.inputSchema.required.slice().sort(), ['name']);
});

test('create_meeting mints a link on GIFOS_URL and does not touch the browser', async () => {
  const r = await mint('Demo meeting');
  assert.match(r.meeting_id, /^m_[0-9a-f]{10}$/);
  assert.match(r.link, /^http:\/\/127\.0\.0\.1:19510\/meet#room=[0-9a-z]{24}&v=[0-9a-f]{24}$/, 'a room the host runs: the link carries the host key verifier, never the password');
  assert.equal(bot.started, 0);
  assert.equal(bot.calls.length, 0);
  const again = await mint('Other');
  assert.notEqual(again.link, r.link, 'every meeting gets its own room');
  const raw = fs.readFileSync(path.join(home, 'meetings.json'), 'utf8');
  assert.equal(raw.includes(ADMIN), false, 'the admin password is not stored');
});

test('create_meeting adds the relay to the link when GIFOS_RELAY is set', async () => {
  cfg = loadConfig({ GIFOS_MCP_HOME: home, GIFOS_URL: 'http://127.0.0.1:19510', GIFOS_RELAY: 'ws://127.0.0.1:19511' });
  await connect();
  const r = await mint();
  assert.match(r.link, /#room=[0-9a-z]{24}&v=[0-9a-f]{24}&relay=ws%3A%2F%2F127\.0\.0\.1%3A19511$/);
});

test('create_meeting returns every invite detail, without joining and without sending anything', async () => {
  const r = json(await call('create_meeting', {
    name: 'Budget review', start: '2027-10-20T17:00', end: '2027-10-20T18:00', timezone: 'America/Los_Angeles',
    description: 'Q4 numbers.', room_password: 'guest-ticket-9', host_name: 'Ada',
  }));
  assert.equal(r.host_runs_room, false, 'no host password: an open room');
  assert.match(r.link, /\/meet#room=[0-9a-z]{24}$/, 'an open room has the clean link');
  const inv = r.invite;
  assert.equal(inv.title, 'Budget review');
  assert.equal(inv.start.local, '2027-10-20 17:00');
  assert.equal(inv.end.local, '2027-10-20 18:00');
  assert.equal(inv.timezone, 'America/Los_Angeles');
  assert.equal(inv.admit.how, 'password');
  assert.equal(r.link.includes('guest-ticket-9'), false, 'the room password is never in the link');
  assert.match(inv.text, /guest-ticket-9/);
  assert.equal(bot.calls.length, 0, 'nothing joined');
  const listed = json(await call('list_meetings')).meetings.find((m) => m.meeting_id === r.meeting_id);
  assert.equal(listed.start_time, '2027-10-21T00:00:00.000Z');
  // GifOS 0.9.26: the meeting types are open and admin (town hall is gone).
  const adm = json(await call('create_meeting', { name: 'Board', type: 'admin', host_password: ADMIN }));
  assert.equal(adm.host_runs_room, true);
  assert.match(adm.link, /\/meet#room=[0-9a-z]{24}&v=[0-9a-f]{24}$/);
  assert.equal(JSON.stringify(adm).includes(ADMIN), false, 'the host password is never returned');
  // An admin room with no password given: the server makes a strong one, keeps it 0600, never returns it here.
  const noPw = json(await call('create_meeting', { name: 'Board', type: 'admin', room_password: 'test password' }));
  assert.equal(noPw.host_runs_room, true);
  assert.match(noPw.link, /\/meet#room=[0-9a-z]{24}&v=[0-9a-f]{24}$/);
  assert.equal(noPw.host_password.made, true);
  assert.equal(noPw.host_password.kept_in, path.join(home, 'host-passwords.json'));
  assert.equal(fs.statSync(noPw.host_password.kept_in).mode & 0o777, 0o600);
  const kept = Object.values(JSON.parse(fs.readFileSync(noPw.host_password.kept_in, 'utf8')))[0].password;
  assert.ok(kept.length >= 24);
  assert.equal(JSON.stringify(noPw).includes(kept), false, 'the made password is not in the answer');
  assert.equal(noPw.link.includes('test password'), false, 'the room password is never in the link');
  // The bot signs in with it on start (no password passed), and the start's answer never shows it.
  bot.room = async (sid, op, a) => { bot.calls.push(['room', op, a && a.password]); return op === 'host.signin' ? { bot_is_host: a.password === kept } : {}; };
  const started = await call('start_meeting', { meeting_id: noPw.meeting_id, room_password: 'test password' });
  assert.equal(json(started).bot_is_host, true);
  assert.equal(text(started).includes(kept), false);
  // Read back only through get_host_password.
  const shown = json(await call('get_host_password', { meeting_id: noPw.meeting_id }));
  assert.equal(shown.host_password, kept);
  const given = await call('get_host_password', { meeting_id: adm.meeting_id });
  assert.equal(given.isError, true, 'a password the user gave is never kept');
  const mixed = await call('create_meeting', { name: 'Open', type: 'open', host_password: ADMIN });
  assert.equal(mixed.isError, true);
  assert.equal(mixed.content[0].text.includes(ADMIN), false);
  const th = json(await call('create_meeting', { name: 'Town hall', town_hall: true }));
  assert.doesNotMatch(th.link, /th=1/);
  assert.equal(th.invite.kind, 'meeting');
});

test('schemas refuse bad input', async () => {
  const empty = await call('create_meeting', { name: '', admin_password: ADMIN });
  assert.equal(empty.isError, true);
  const missing = await call('create_meeting', {});
  assert.equal(missing.isError, true);
  const notUrl = await call('join_meeting', { link: 'not a link' });
  assert.equal(notUrl.isError, true);
  const noText = await call('share_content', { meeting_id: 'm_0000000000', text: '' });
  assert.equal(noText.isError, true);
  assert.equal(bot.calls.length, 0);
});

test('start_meeting joins the link and turns transcription on', async () => {
  const c = await mint();
  const s = json(await call('start_meeting', { meeting_id: c.meeting_id }));
  assert.equal(s.state, 'live');
  assert.equal(s.transcribing, true);
  assert.deepEqual(bot.calls, [['join', c.link, ''], ['transcribe', 'mt_1', true]]);
  const again = json(await call('start_meeting', { meeting_id: c.meeting_id }));
  assert.equal(again.note, 'Already live.');
  assert.equal(bot.calls.length, 2, 'a second start does not join twice');
});

test('unknown meeting ids and meetings that are not live are explained', async () => {
  const r = await call('start_meeting', { meeting_id: 'm_ffffffffff' });
  assert.equal(r.isError, true);
  assert.match(text(r), /Unknown meeting_id/);
  const c = await mint();
  const m = await call('mute', { meeting_id: c.meeting_id });
  assert.equal(m.isError, true);
  assert.match(text(m), /scheduled\. Call start_meeting first/);
  const t = await call('get_transcript', { meeting_id: c.meeting_id });
  assert.equal(t.isError, true);
});

test('a bot error comes back as a tool error, and the meeting stays scheduled', async () => {
  const c = await mint();
  bot.failJoin = 'Meeting Bot: could not join';
  const r = await call('start_meeting', { meeting_id: c.meeting_id });
  assert.equal(r.isError, true);
  assert.match(text(r), /could not join/);
  assert.equal(meetings.get(c.meeting_id).state, 'scheduled');
});

test('join_meeting accepts run.html and /meet links, refuses others', async () => {
  const a = json(await call('join_meeting', { link: 'https://gifos.app/run.html#room=demoroom123&v=1', password: 'pw' }));
  assert.equal(a.state, 'live');
  assert.deepEqual(bot.calls[0], ['join', 'https://gifos.app/run.html#room=demoroom123&v=1', 'pw']);
  const b = json(await call('join_meeting', { link: 'https://gifos.app/meet/another-room' }));
  assert.equal(b.state, 'live');
  assert.notEqual(a.meeting_id, b.meeting_id);
  const same = json(await call('join_meeting', { link: 'https://gifos.app/run.html#room=demoroom123' }));
  assert.equal(same.meeting_id, a.meeting_id, 'the same room is the same meeting');
  assert.equal(same.note, 'Already in this room.');
  const bad = await call('join_meeting', { link: 'https://example.com/somewhere' });
  assert.equal(bad.isError, true);
  assert.match(text(bad), /not a GifOS link/);
});

test('mute and unmute switch transcription', async () => {
  const c = await mint();
  await call('start_meeting', { meeting_id: c.meeting_id });
  const m = json(await call('mute', { meeting_id: c.meeting_id }));
  assert.equal(m.muted, true);
  assert.equal(m.transcribing, false);
  const u = json(await call('unmute', { meeting_id: c.meeting_id }));
  assert.equal(u.muted, false);
  assert.equal(u.transcribing, true);
  assert.deepEqual(bot.calls.slice(2), [['transcribe', 'mt_1', false], ['transcribe', 'mt_1', true]]);
});

test('share_content posts into the meeting', async () => {
  const c = await mint();
  await call('start_meeting', { meeting_id: c.meeting_id });
  const r = json(await call('share_content', { meeting_id: c.meeting_id, text: 'Agenda: demo, questions' }));
  assert.equal(r.shared, true);
  assert.deepEqual(bot.calls.at(-1), ['say', 'mt_1', 'Agenda: demo, questions']);
});

test('get_transcript while live, end_meeting keeps a copy, and it survives a restart', async () => {
  const c = await mint();
  await call('start_meeting', { meeting_id: c.meeting_id });
  assert.equal(text(await call('get_transcript', { meeting_id: c.meeting_id })), '(no transcript lines yet)');
  bot.lines.mt_1.push('Alice: hello everyone', 'Bob: hi Alice');
  assert.equal(text(await call('get_transcript', { meeting_id: c.meeting_id })), 'Alice: hello everyone\nBob: hi Alice');
  const e = json(await call('end_meeting', { meeting_id: c.meeting_id }));
  assert.equal(e.state, 'ended');
  assert.equal(e.transcript_lines, 2);
  assert.deepEqual(bot.calls.at(-1), ['leave', 'mt_1']);
  bot.lines.mt_1.push('Alice: after the bot left');
  assert.equal(text(await call('get_transcript', { meeting_id: c.meeting_id })), 'Alice: hello everyone\nBob: hi Alice');
  const fresh = new MeetingStore(home);
  assert.equal(fresh.get(c.meeting_id).transcript, 'Alice: hello everyone\nBob: hi Alice');
  const twice = json(await call('end_meeting', { meeting_id: c.meeting_id }));
  assert.match(twice.note, /not in this meeting/);
});

test('list_meetings and status', async () => {
  const a = await mint('First');
  const b = await mint('Second');
  await call('start_meeting', { meeting_id: b.meeting_id });
  const l = json(await call('list_meetings'));
  assert.deepEqual(l.meetings.map((m) => m.meeting_id), [b.meeting_id, a.meeting_id]);
  assert.ok(l.meetings.every((m) => !('transcript' in m) && !('room' in m)), 'no transcript body or bare room in listings');
  const s = json(await call('status'));
  assert.equal(s.gifos_url, 'http://127.0.0.1:19510');
  assert.equal(s.stt_app, 'offline-stt-whisper');
  assert.deepEqual(s.live_meetings, [b.meeting_id]);
  assert.equal(s.bot.state, 'ready');
  assert.equal(s.voice.respond_to_command, false);
  assert.equal(s.voice.speak, false);
  assert.equal(s.voice.handed, false);
  assert.equal('model' in s.voice, false);
  assert.equal('conversation_voice' in s.voice, false);
  assert.match(s.voice.gap, /setVoice/);
  assert.equal(s.server, 'gifos-meet-mcp');
  assert.equal(JSON.stringify(s).includes('GIFOS_LLM_KEY'), false);
});

test('say reports the Meet Bot gap and does not post chat', async () => {
  const c = await mint();
  const early = await call('say', { meeting_id: c.meeting_id, text: 'Hello' });
  assert.equal(early.isError, true);
  assert.match(text(early), /start_meeting first/);
  await call('start_meeting', { meeting_id: c.meeting_id });
  const quiet = await call('say', { meeting_id: c.meeting_id, text: 'Hello from the assistant' });
  assert.equal(quiet.isError, true);
  assert.match(text(quiet), /interject/);
  assert.equal(bot.calls.some((row) => row[0] === 'say'), false, 'say does not fall back to meeting chat');
  assert.equal((await call('set_voice', { conversation_voice: 'grok' })).isError, true, 'there is no voice-model switch');
  const tail = json(await call('tail_transcript', { meeting_id: c.meeting_id }));
  assert.deepEqual(tail.lines, []);
  assert.equal(tail.next, 0);
});

test('non-voice tools go through Meet Bot and gaps do not touch chat', async () => {
  const c = await mint();
  await call('start_meeting', { meeting_id: c.meeting_id });
  const chat = json(await call('send_chat', { meeting_id: c.meeting_id, text: 'Hello in chat' }));
  assert.equal(chat.sent, true);
  assert.deepEqual(bot.calls.at(-1), ['say', 'mt_1', 'Hello in chat']);

  const hand = await call('raise_hand', { meeting_id: c.meeting_id, on: true });
  assert.equal(hand.isError, true);
  assert.match(text(hand), /raiseHand/);
  const mic = await call('set_mic', { meeting_id: c.meeting_id, on: true });
  assert.equal(mic.isError, true);
  assert.match(text(mic), /setMic/);
  const cam = await call('set_camera', { meeting_id: c.meeting_id, on: false });
  assert.equal(cam.isError, true);
  assert.match(text(cam), /setCamera/);
  assert.equal(bot.calls.filter((row) => row[0] === 'say').length, 1, 'a gap does not post another chat line');

  bot.people = async (id) => {
    bot.calls.push(['people', id]);
    return [{ name: 'Ada', bot: false, me: false }];
  };
  const state = json(await call('get_meeting_state', { meeting_id: c.meeting_id }));
  assert.equal(state.people[0].name, 'Ada');
  assert.equal(state.hand, null);
  assert.match(state.controls_gap, /meetingState/);
  const shot = json(await call('snapshot', { meeting_id: c.meeting_id }));
  assert.equal(shot.people[0].name, 'Ada');
  assert.match(shot.gap, /snapshot/);
  assert.equal(shot.png, null);

  bot.raiseHand = async (id, on) => {
    bot.calls.push(['raiseHand', id, on]);
    return { applied: true, result: { hand: on } };
  };
  bot.meetingState = async (id) => {
    bot.calls.push(['meetingState', id]);
    return { applied: true, result: { hand: true, mic: false, camera: false } };
  };
  bot.snapshot = async (id) => {
    bot.calls.push(['snapshot', id]);
    return { applied: true, png: home + '/shot.png', result: { id } };
  };
  const up = json(await call('raise_hand', { meeting_id: c.meeting_id, on: true }));
  assert.equal(up.hand, true);
  assert.deepEqual(bot.calls.at(-1), ['raiseHand', 'mt_1', true]);
  const again = json(await call('get_meeting_state', { meeting_id: c.meeting_id }));
  assert.equal(again.controls_gap, null);
  assert.equal(again.hand, true);
  assert.equal(again.mic, false);
  const png = json(await call('snapshot', { meeting_id: c.meeting_id }));
  assert.equal(png.gap, null);
  assert.equal(png.png, home + '/shot.png');

  const left = json(await call('leave_meeting', { meeting_id: c.meeting_id }));
  assert.equal(left.state, 'ended');
  assert.deepEqual(bot.calls.at(-1), ['leave', 'mt_1']);
  const twice = json(await call('leave_meeting', { meeting_id: c.meeting_id }));
  assert.match(twice.note, /not in this meeting/);
});

test('recording tools go through Meeting Bot, archive segments, and list past meetings', async () => {
  const c = await mint();
  bot.startRecording = async (id) => { bot.calls.push(['startRecording', id]); return { id, rec: true }; };
  bot.getRecording = async (id, opts) => {
    bot.calls.push(['getRecording', id]);
    fs.mkdirSync(opts.dir, { recursive: true });
    const p = path.join(opts.dir, opts.file);
    fs.writeFileSync(p, 'webm');
    return { path: p, name: opts.file, mime: 'video/webm', size: 4 };
  };
  await call('start_meeting', { meeting_id: c.meeting_id });
  assert.deepEqual(bot.calls.filter((r) => r[0] === 'startRecording'), [['startRecording', 'mt_1']], 'recording starts on join by itself');
  const off = json(await call('stop_recording', { meeting_id: c.meeting_id }));
  assert.equal(off.saved.file, 'recording-001.webm');
  const on = json(await call('start_recording', { meeting_id: c.meeting_id }));
  assert.equal(on.recording, true);
  assert.match(on.note, /recording indicator/);
  const got = json(await call('get_recording', { meeting_id: c.meeting_id }));
  assert.equal(got.name, 'recording-002.webm');
  assert.equal(got.size, 4);
  assert.equal(got.segments.length, 2);
  assert.equal(fs.readFileSync(got.path, 'utf8'), 'webm');
  await call('send_chat', { meeting_id: c.meeting_id, text: 'hi' });
  await call('end_meeting', { meeting_id: c.meeting_id });
  const list = json(await call('list_past_meetings'));
  assert.equal(list.meetings.length, 1);
  assert.equal(list.meetings[0].meeting_id, c.meeting_id);
  assert.equal(list.meetings[0].state, 'ended');
  assert.equal(list.meetings[0].segments, 2);
  const past = json(await call('get_past_meeting', { meeting_id: c.meeting_id, include_transcript: true }));
  assert.ok(fs.existsSync(past.transcript_json));
  assert.match(past.transcript, /# Transcript/);
  assert.equal((await call('get_past_meeting', { meeting_id: 'nope' })).isError, true);
});

test('recording tools report a missing bot method as an error', async () => {
  const c = await mint();
  await call('start_meeting', { meeting_id: c.meeting_id });
  const r = json(await call('list_past_meetings'));
  assert.equal(r.meetings[0].state, 'live', 'the meeting is archived even when recording cannot start');
  // a bot with no recorder (the core bot): start_recording says so, never recording: true
  const none = await call('start_recording', { meeting_id: c.meeting_id });
  assert.equal(none.isError, true, text(none));
  assert.match(text(none), /needs the browser bot/);
  // a page that refuses (ok:false) is a refusal, not a recording
  bot.startRecording = async () => ({ ok: false, error: 'Recording is off in this room.' });
  const refused = await call('start_recording', { meeting_id: c.meeting_id });
  assert.equal(refused.isError, true);
  assert.match(text(refused), /Recording is off in this room/);
});

test('the server briefs agents at initialize: admin password rule, room password, credentials, etiquette', async () => {
  const ins = client.getInstructions() || '';
  for (const w of ['PRIVATE MEETING (type admin', 'PUBLIC MAJORITY-RULES MEETING (OPEN MEETING) (type open', 'do NOT invent one', 'ROOM password', 'credentials GIF', 'one line per 10 s', 'ban list', 'get_host_password', 'DEFAULTS FOR PLAIN REQUESTS', 'three-word', 'send me info to join', 'in any language', 'kick / remove', 'use_credentials {path}']) assert.ok(ins.includes(w), w);
});

test('a private meeting this server made: every join signs in as host (the clock, a reseat), not only start_meeting', async () => {
  const { createContext, createServer: compose } = await import('gifos-mcp-core');
  const { register } = await import('../../src/server.js');
  const ctx = createContext({ cfg, meetings, bot });
  const server = compose({ name: 'gifos-meet-mcp', version: '0', ctx, register });
  const [a, b] = InMemoryTransport.createLinkedPair();
  const c2 = new Client({ name: 'unit2', version: '1' });
  await Promise.all([server.connect(a), c2.connect(b)]);
  const made = JSON.parse((await c2.callTool({ name: 'create_meeting', arguments: { name: 'Board', type: 'admin' } })).content[0].text);
  const kept = Object.values(JSON.parse(fs.readFileSync(made.host_password.kept_in, 'utf8')))[0].password;
  bot.room = async (sid, op, x) => { bot.calls.push(['room', op, x && x.password]); return op === 'host.signin' ? { bot_is_host: x.password === kept } : {}; };
  // the clock's join and a reseat both go through enter(): neither is a tool call
  const m = await ctx.enter(meetings.get(made.meeting_id));
  assert.equal(m.state, 'live');
  assert.deepEqual(bot.calls.filter((x) => x[0] === 'room'), [['room', 'host.signin', kept]], 'the scheduled join signed in as host');
  // start_meeting on the live meeting reports that sign-in, and does not sign in a second time
  const st = JSON.parse((await c2.callTool({ name: 'start_meeting', arguments: { meeting_id: made.meeting_id } })).content[0].text);
  assert.equal(st.bot_is_host, true);
  assert.equal(bot.calls.filter((x) => x[0] === 'room').length, 1);
  await c2.close();
});

test('short or common-word room passwords work: room test with password test, and replies keep their ids and keys', async () => {
  const j = json(await call('join_meeting', { link: 'https://gifos.app/meet#room=test', password: 'test' }));
  assert.equal(j.state, 'live', 'room test, password test joins');
  for (const pw of ['meet', 'room', 'app', '1']) {
    const r = await call('create_meeting', { name: 'Call ' + pw, room_password: pw });
    assert.equal(r.isError, undefined, pw + ': ' + text(r));
    const made = json(r);
    assert.match(made.meeting_id, /^m_[0-9a-f]{10}$/, pw + ' left the meeting id whole');
    assert.match(made.link, /^http:\/\/127\.0\.0\.1:19510\/meet#room=[0-9a-z]{24}$/, pw + ' left the link whole');
  }
  const listed = json(await call('list_meetings'));
  assert.ok(Array.isArray(listed.meetings) && listed.meetings.every((m) => /^m_[0-9a-f]{10}$/.test(m.meeting_id)), 'every later reply keeps its ids');
});

test('start_meeting holds the same meeting cap as join_meeting', async () => {
  cfg = loadConfig({ GIFOS_MCP_HOME: home, GIFOS_URL: 'http://127.0.0.1:19510/', GIFOS_MAX_MEETINGS: '1', GIFOS_CAPACITY_NEAR: '1' });
  await connect();
  const a = await mint('One'), b = await mint('Two');
  assert.equal(json(await call('start_meeting', { meeting_id: a.meeting_id })).state, 'live');
  const second = await call('start_meeting', { meeting_id: b.meeting_id });
  assert.equal(second.isError, true);
  assert.match(text(second), /at capacity/);
});
