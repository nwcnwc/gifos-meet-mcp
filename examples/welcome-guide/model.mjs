// One streamed chat completion from an OpenAI-compatible server. An answer that makes progress is never cut: there is
// no limit on the whole call. It is given up only when the server does not respond at all (connect_s), or sends no new
// progress (a token, or llama.cpp's prompt progress) for stall_s. max_tokens bounds the length.

export const CONNECT_S = 10;
export const STALL_S = 180;

export async function askModel(p, messages, { key = '', fetchFn = globalThis.fetch } = {}) {
  const ctl = new AbortController();
  let timer, why = '';
  const arm = (seconds, reason) => {
    clearTimeout(timer);
    timer = setTimeout(() => { why = reason; ctl.abort(); }, seconds * 1000);
  };
  const stallS = p.stall_s || STALL_S;
  const post = (extra) => fetchFn(p.base_url.replace(/\/+$/, '') + '/chat/completions', {
    method: 'POST', signal: ctl.signal,
    headers: { 'content-type': 'application/json', ...(key ? { authorization: 'Bearer ' + key } : {}) },
    body: JSON.stringify({ model: p.model, messages, max_tokens: p.max_tokens || 200, temperature: p.temperature ?? 0.3, stream: true, ...extra }),
  });
  try {
    arm(p.connect_s || CONNECT_S, 'no response');
    let r = await post({ return_progress: true, cache_prompt: true });
    if (r.status === 400) r = await post({});   // a server that refuses fields it does not know
    if (!r.ok) throw new Error('HTTP ' + r.status);
    arm(stallS, 'no progress');
    let buf = '', out = '', done = false;
    const decoder = new TextDecoder();
    for await (const chunk of r.body) {
      buf += decoder.decode(chunk, { stream: true });
      let nl;
      while ((nl = buf.indexOf('\n')) >= 0) {
        const line = buf.slice(0, nl).trim();
        buf = buf.slice(nl + 1);
        if (!line.startsWith('data:')) continue;   // comments are keep-alives, not progress
        const data = line.slice(5).trim();
        if (data === '[DONE]') { done = true; continue; }
        const d = JSON.parse(data);
        if (d.error) throw new Error('server error ' + (d.error.code || ''));
        const c = d.choices?.[0];
        if (d.prompt_progress || c?.delta?.content || c?.delta?.reasoning_content) arm(stallS, 'no progress');
        out += c?.delta?.content || '';
        if (c?.finish_reason) done = true;
      }
      if (done) break;
    }
    if (!done) throw new Error('the stream ended early');
    return out.trim();
  } catch (e) {
    throw new Error(why || e.cause?.code || e.message);
  } finally { clearTimeout(timer); ctl.abort(); }
}
