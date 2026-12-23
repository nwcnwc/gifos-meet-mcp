// The HTTP transport builds a fresh MCP server per request over ONE context. Nothing of a closed server may stay
// reachable from that context (a mask closure and a setVoice wrapper per server kept each one alive: 0.68 MB a request,
// found live on the shadow guard 12-12). Fake bot, in-memory transport, real createContext and tools.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import v8 from 'node:v8';
import vm from 'node:vm';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { createContext, createServer as composeServer } from 'gifos-mcp-core';
import { register } from '../../src/server.js';
import { loadConfig } from 'gifos-mcp-core/src/config.js';
import { MeetingStore } from 'gifos-mcp-core/src/meetings.js';
import { tmpHome } from './fixtures/tmp-home.js';
import fs from 'node:fs';

v8.setFlagsFromString('--expose-gc');
const gc = vm.runInNewContext('gc');

test('closed per-request servers are collected and the context keeps one mask and one setVoice wrapper', async (t) => {
  const home = tmpHome('gifos-mcp-perreq-');
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const cfg = loadConfig({ GIFOS_MCP_HOME: home, GIFOS_MCP_LAZY: '1', GIFOS_TTS_ENGINE: 'none' });
  const meetings = new MeetingStore(home);
  const bot = { async ensureStarted() {}, async info() { return { state: 'ready', bot_name: 'x' }; }, async setVoice() { return { applied: true, result: {} }; } };
  const ctx = createContext({ cfg, meetings, bot });
  let held = 0;
  const hold = ctx.holdSecret;
  ctx.holdSecret = (s) => { held++; return hold(s); };
  const mk = () => composeServer({ name: 'x', version: '1', ctx, register });

  const refs = [];
  let wrapperAfterFirst = null;
  const request = async () => {
    const server = mk();
    refs.push(new WeakRef(server));
    const [a, b] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'unit', version: '1' });
    await Promise.all([server.connect(a), client.connect(b)]);
    await client.callTool({ name: 'list_meetings', arguments: {} });
    await client.close(); await server.close();
  };
  await request();
  wrapperAfterFirst = bot.setVoice;
  const heldAfterFirst = held;
  for (let i = 0; i < 30; i++) await request();

  assert.equal(bot.setVoice, wrapperAfterFirst, 'one setVoice wrapper per bot, not one per server');
  assert.equal(held, heldAfterFirst, 'one mask closure per context, not one per server');
  for (let i = 0; i < 5; i++) { gc(); await new Promise((r) => setImmediate(r)); }
  const alive = refs.filter((r) => r.deref()).length;
  assert.ok(alive <= 2, alive + ' of ' + refs.length + ' closed servers are still reachable');
});

test('talk mode works across per-request servers (HTTP): a talk join on one request is waited on from the next', async (t) => {
  const home = tmpHome('gifos-mcp-perreq-talk-');
  t.after(() => fs.rmSync(home, { recursive: true, force: true }));
  const cfg = loadConfig({ GIFOS_MCP_HOME: home, GIFOS_MCP_LAZY: '1', GIFOS_TTS_ENGINE: 'none', GIFOS_URL: 'http://127.0.0.1:19510/' });
  const meetings = new MeetingStore(home);
  let seq = 0;
  const bot = {
    async ensureStarted() {}, async info() { return { state: 'ready', bot_name: 'notes-test' }; },
    async join() { return 'mt_' + (++seq); }, async transcribe() {}, async leave() {}, async transcript() { return ''; },
    async setVoice(v) { return { applied: true, result: { ...v } }; },
    botNames() { return ['notes-test']; },
  };
  const ctx = createContext({ cfg, meetings, bot });
  const request = async (name, args) => {
    const server = composeServer({ name: 'x', version: '1', ctx, register });
    const [a, b] = InMemoryTransport.createLinkedPair();
    const client = new Client({ name: 'unit', version: '1' });
    await Promise.all([server.connect(a), client.connect(b)]);
    const r = await client.callTool({ name, arguments: args });
    await client.close(); await server.close();
    return r;
  };
  const made = JSON.parse((await request('create_meeting', { name: 'Talk' })).content[0].text);
  const started = await request('start_meeting', { meeting_id: made.meeting_id, talk: true });
  assert.equal(started.isError, undefined, started.content[0].text);
  ctx.transcript.append({ meeting_id: made.meeting_id, speaker: 'Ada', text: 'notes-test, what time is it?', kind: 'speech' });
  const heard = await request('wait_for_speech', { meeting_id: made.meeting_id, timeout_ms: 1000 });
  assert.equal(heard.isError, undefined, heard.content[0].text);
  assert.equal(JSON.parse(heard.content[0].text).line.text, 'notes-test, what time is it?');
});
