// Does the live site still say what the guide says? Run after a site release and before changing guide.mjs:
//   node examples/welcome-guide/check-guide.mjs
import { fileURLToPath } from 'node:url';

export const FACTS = {
  'https://gifos.app/welcome': [
    'nothing to sign up for', 'Free at any size', 'Android and iPhone apps', 'Today the link works in Chrome and Safari',
    'Hosted meetings are free for up to 5 people', '$2 a month', '$5 a month', 'one-dollar four-hour pass',
    'faces stay blurred until the host sets a room password', 'shown once', 'votes them off the Stage or out of the meeting',
    'mute or blur anyone', 'still end-to-end encrypted', 'our servers only introduce people',
  ],
  'https://gifos.app/meet/llms.txt': ['Alt+S', 'Alt+H', 'Alt+G', 'Alt+I', 'Alt+L', 'Alt+R', 'Alt+K', 'Alt+T', 'Alt+V', 'Host a private meeting', 'This browser cannot share a screen'],
  'https://gifos.app/meet': ['Translate everything to English'],
  'https://gifos.app/about': ['every app is a GIF', 'open-source', 'Everyone joins muted with the camera off'],
  'https://gifos.app/terms': ['Crowd Concepts, Inc., California, USA'],
  'https://gifos.app/privacy': ['end-to-end encrypted'],
};

export const plain = (s) => String(s).replace(/<!--[\s\S]*?-->/g, ' ').replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/g, ' ')
  .replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

export async function missing(fetchFn = globalThis.fetch) {
  const out = [];
  for (const [url, phrases] of Object.entries(FACTS)) {
    const r = await fetchFn(url);
    if (!r.ok) { out.push(`${url}: HTTP ${r.status}`); continue; }
    const text = plain(await r.text()).toLowerCase();
    for (const p of phrases) if (!text.includes(p.toLowerCase())) out.push(`${url}: ${p}`);
  }
  return out;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const gone = await missing();
  console.log(gone.length ? 'The site no longer says:\n' + gone.join('\n') : `ok: ${Object.values(FACTS).flat().length} facts on the live site`);
  process.exitCode = gone.length ? 1 : 0;
}
