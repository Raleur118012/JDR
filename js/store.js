// Stockage des parties. Deux modes, même interface :
//  - « supabase » : partagé en temps réel entre tous les joueurs (config.js rempli) ;
//  - « local » : dans ce navigateur seulement (onglets synchronisés), pour tester sans serveur.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const ROLLS_SHOWN = 60;

export function newCode() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const a = new Uint32Array(6);
  crypto.getRandomValues(a);
  return [...a].map(n => abc[n % abc.length]).join('');
}

// ---------- Mode local ----------
function localStore() {
  const K = code => 'vo:party:' + code;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('vies-ordinaires') : null;
  const listeners = new Set();
  const read = code => { try { return JSON.parse(localStorage.getItem(K(code))); } catch { return null; } };
  const write = (code, obj) => {
    try { localStorage.setItem(K(code), JSON.stringify(obj)); } catch { /* stockage plein ou bloqué */ }
    mem.set(code, obj);
    chan?.postMessage(code);
    listeners.forEach(f => f(code));
  };
  const mem = new Map();
  const get = code => read(code) || mem.get(code) || null;
  chan && (chan.onmessage = e => listeners.forEach(f => f(e.data)));
  window.addEventListener('storage', e => { if (e.key?.startsWith('vo:party:')) listeners.forEach(f => f(e.key.slice(9))); });

  return {
    mode: 'local',
    async createParty({ name, mjId, longueur = 'normale', annee = null, solo = false }) {
      const code = newCode();
      write(code, { party: { code, name, mj_id: mjId, longueur, annee, solo, scene: '', dd: 10, created_at: new Date().toISOString() }, chars: {}, rolls: [] });
      return code;
    },
    async loadParty(code) { return get(code)?.party || null; },
    watch(code, { onParty, onChars, onRolls }) {
      const push = c => {
        if (c !== code) return;
        const o = get(code);
        if (!o) return;
        onParty(o.party);
        onChars(Object.entries(o.chars).map(([uid, data]) => ({ uid, data })));
        onRolls(o.rolls.slice(-ROLLS_SHOWN).reverse());
      };
      listeners.add(push);
      setTimeout(() => push(code), 0);
      return () => listeners.delete(push);
    },
    async updateParty(code, patch) { const o = get(code); Object.assign(o.party, patch); write(code, o); },
    async saveChar(code, uid, data) { const o = get(code); o.chars[uid] = data; write(code, o); },
    async addRoll(code, entry) {
      const o = get(code);
      o.rolls.push({ id: newCode(), created_at: new Date().toISOString(), entry });
      if (o.rolls.length > 500) o.rolls = o.rolls.slice(-500);
      write(code, o);
    },
  };
}

// ---------- Mode Supabase ----------
async function supabaseStore() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/+esm');
  const sb = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  const ok = ({ data, error }) => { if (error) throw error; return data; };

  return {
    mode: 'supabase',
    async createParty({ name, mjId, longueur = 'normale', annee = null, solo = false }) {
      const code = newCode();
      ok(await sb.from('parties').insert({ code, name, mj_id: mjId, longueur, annee, solo, scene: '', dd: 10 }));
      return code;
    },
    async loadParty(code) {
      return ok(await sb.from('parties').select('*').eq('code', code).maybeSingle());
    },
    watch(code, { onParty, onChars, onRolls, onError }) {
      const f = `party_code=eq.${code}`;
      const fetchParty = async () => onParty(ok(await sb.from('parties').select('*').eq('code', code).maybeSingle()));
      const fetchChars = async () => onChars(ok(await sb.from('characters').select('uid,data').eq('party_code', code)));
      const fetchRolls = async () => onRolls(ok(await sb.from('rolls').select('id,created_at,entry').eq('party_code', code)
        .order('created_at', { ascending: false }).limit(ROLLS_SHOWN)));
      const safe = fn => () => fn().catch(e => onError?.(e));
      const ch = sb.channel('party-' + code)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'parties', filter: `code=eq.${code}` }, safe(fetchParty))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'characters', filter: f }, safe(fetchChars))
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'rolls', filter: f }, safe(fetchRolls))
        .subscribe();
      safe(fetchParty)(); safe(fetchChars)(); safe(fetchRolls)();
      return () => sb.removeChannel(ch);
    },
    async updateParty(code, patch) { ok(await sb.from('parties').update(patch).eq('code', code)); },
    async saveChar(code, uid, data) {
      ok(await sb.from('characters').upsert({ party_code: code, uid, data, updated_at: new Date().toISOString() }));
    },
    async addRoll(code, entry) { ok(await sb.from('rolls').insert({ party_code: code, entry })); },
  };
}

export async function openStore() {
  if (SUPABASE_URL && SUPABASE_ANON_KEY) {
    try { return await supabaseStore(); } catch (e) { console.error('Supabase indisponible, mode local', e); }
  }
  return localStore();
}
