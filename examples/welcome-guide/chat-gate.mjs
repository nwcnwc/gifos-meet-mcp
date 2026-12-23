// Which chat lines the welcome bots answer, and how often. Pure; the unit test drives it.
// A line is answered when it reads as a question (ends with "?", or opens with a question word) or names the bot
// (or "bots"/"guide"). Chit-chat between people is ignored. Each person (by name: a reload is a new seat id) gets
// at most one answer per PER_PERSON_S and DAILY_CAP a day. The whole room gets at most ROOM_PER_MIN answers a minute
// and ROOM_DAILY_CAP a day, so many seats (or many names) cannot run up the operator's model bill.
export const PER_PERSON_S = 10;
export const DAILY_CAP = 20;
export const ROOM_PER_MIN = 6;
export const ROOM_DAILY_CAP = 300;
const QWORD = /^\s*(hey,?\s+|hi,?\s+|so,?\s+)?(how|what|whats|what's|why|when|where|who|which|can|could|does|do|is|are|will|would|should|did|any(one|body)|tell me|explain)\b/i;

export function readsAsQuestion(text) {
  const t = String(text || '').trim();
  if (t.length < 3 || t.length > 1000) return false;
  return /\?\s*$/.test(t) || (QWORD.test(t) && t.length >= 8);
}
export function addressesBots(text, names = []) {
  const t = String(text || '');
  return names.some((n) => n && new RegExp('\\b' + String(n).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'i').test(t)) || /\b(bots?|guide)\b/i.test(t);
}

export function makeGate({ now = Date.now, perPersonS = PER_PERSON_S, dailyCap = DAILY_CAP, roomPerMin = ROOM_PER_MIN, roomDailyCap = ROOM_DAILY_CAP } = {}) {
  const last = new Map(); const day = new Map();
  let room = [];   // the times of this room's answers in the last day
  return {
    // true: answer this line (and the person's clock starts); false: stay quiet. why() says the last refusal's cause.
    allow(text, from, names) {
      this.last = 'not addressed';
      if (!(readsAsQuestion(text) || addressesBots(text, names))) return false;
      const who = String(from || '').trim().toLowerCase(); const t = now();
      room = room.filter((x) => t - x < 86400000);
      if (room.length >= roomDailyCap || room.filter((x) => t - x < 60000).length >= roomPerMin) { this.last = 'room limit'; return false; }
      this.last = 'person limit';
      if (who) {
        if (t - (last.get(who) ?? -Infinity) < perPersonS * 1000) return false;
        const d = (day.get(who) || []).filter((x) => t - x < 86400000);
        if (d.length >= dailyCap) { day.set(who, d); return false; }
        d.push(t); day.set(who, d); last.set(who, t);
      }
      room.push(t);
      this.last = '';
      return true;
    },
  };
}
