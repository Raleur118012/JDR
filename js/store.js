// Stockage des parties. Deux modes, même interface :
//  - « supabase » : partagé en temps réel entre tous les joueurs (config.js rempli) ;
//  - « p2p » (par défaut) : chaque joueur garde une copie, échangée directement entre navigateurs ;
//  - « local » : dans ce navigateur seulement (onglets synchronisés), si le pair-à-pair est indisponible.
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../config.js';

const ROLLS_SHOWN = 60;

export function newCode() {
  const abc = 'abcdefghjkmnpqrstuvwxyz23456789';
  const a = new Uint32Array(6);
  crypto.getRandomValues(a);
  return [...a].map(n => abc[n % abc.length]).join('');
}

// ---------- Mode local et mode pair-à-pair ----------
// La partie est gardée dans ce navigateur (localStorage, onglets synchronisés).
// En pair-à-pair, chaque navigateur qui a ouvert la partie en garde une copie et
// l'échange directement avec les autres joueurs connectés (WebRTC, sans compte ni serveur).

// Fusionne un état reçu (complet ou partiel) dans l'état connu. Renvoie true si quelque chose a changé.
export function mergeState(o, inc) {
  let changed = false;
  if (inc.party && (!o.party || (inc.party._v || 0) > (o.party._v || 0))) { o.party = inc.party; changed = true; }
  for (const [uid, c] of Object.entries(inc.chars || {})) {
    const t = inc.charsT?.[uid] || 0;
    if (!(uid in o.chars) || t > (o.charsT[uid] || 0)) { o.chars[uid] = c; o.charsT[uid] = t; changed = true; }
  }
  if (inc.rolls?.length) {
    const ids = new Set(o.rolls.map(r => r.id));
    const add = inc.rolls.filter(r => r && r.id && !ids.has(r.id));
    if (add.length) {
      o.rolls = [...o.rolls, ...add].sort((a, b) => (a.created_at < b.created_at ? -1 : a.created_at > b.created_at ? 1 : 0)).slice(-500);
      changed = true;
    }
  }
  return changed;
}
const blank = () => ({ party: null, chars: {}, charsT: {}, rolls: [] });
// Horloge croissante, même si l'heure de la machine recule.
let lastT = 0;
const tick = () => (lastT = Math.max(Date.now(), lastT + 1));

function localStore(net = null) {
  const K = code => 'vo:party:' + code;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel('vies-ordinaires') : null;
  const listeners = new Set();
  const mem = new Map();
  const read = code => {
    try {
      const o = JSON.parse(localStorage.getItem(K(code)));
      if (o) { o.charsT ||= {}; o.chars ||= {}; o.rolls ||= []; }
      return o;
    } catch { return null; }
  };
  const save = (code, obj) => {
    try { localStorage.setItem(K(code), JSON.stringify(obj)); } catch { /* stockage plein ou bloqué */ }
    mem.set(code, obj);
    chan?.postMessage(code);
    listeners.forEach(f => f(code));
  };
  const get = code => read(code) || mem.get(code) || null;
  // Applique un changement local, le garde et l'envoie aux autres joueurs.
  const apply = (code, delta) => {
    const o = get(code) || blank();
    mergeState(o, delta);
    save(code, o);
    net?.send(code, delta);
  };
  chan && (chan.onmessage = e => listeners.forEach(f => f(e.data)));
  window.addEventListener('storage', e => { if (e.key?.startsWith('vo:party:')) listeners.forEach(f => f(e.key.slice(9))); });

  // État reçu d'un autre joueur.
  net?.onReceive((code, inc) => {
    const o = get(code) || blank();
    if (mergeState(o, inc)) save(code, o);
  });

  return {
    mode: net ? 'p2p' : 'local',
    async createParty({ name, mjId, longueur = 'normale', annee = null, solo = false }) {
      const code = newCode();
      save(code, { ...blank(), party: { code, name, mj_id: mjId, longueur, annee, solo, scene: '', dd: 10, created_at: new Date().toISOString(), _v: tick() } });
      return code;
    },
    async loadParty(code) { return get(code)?.party || null; },
    watch(code, { onParty, onChars, onRolls, onPeers }) {
      const push = c => {
        if (c !== code) return;
        const o = get(code);
        if (!o?.party) return;
        onParty(o.party);
        onChars(Object.entries(o.chars).map(([uid, data]) => ({ uid, data })));
        onRolls(o.rolls.slice(-ROLLS_SHOWN).reverse());
      };
      listeners.add(push);
      setTimeout(() => push(code), 0);
      const leave = net?.join(code, () => get(code) || blank(), onPeers);
      return () => { listeners.delete(push); leave?.(); };
    },
    async updateParty(code, patch) {
      const o = get(code);
      if (!o?.party) return;
      apply(code, { party: { ...o.party, ...patch, _v: Math.max(tick(), (o.party._v || 0) + 1) } });
    },
    async saveChar(code, uid, data) { apply(code, { chars: { [uid]: data }, charsT: { [uid]: tick() } }); },
    async addRoll(code, entry) {
      apply(code, { rolls: [{ id: newCode() + newCode(), created_at: new Date().toISOString(), entry }] });
    },
  };
}

// Réseau pair-à-pair : une « salle » par code de partie. Les navigateurs se trouvent via des relais
// publics (Nostr) puis se parlent directement. À chaque arrivée d'un joueur, on lui envoie toute la partie.
async function p2pNet() {
  const { joinRoom } = await import('../vendor/trystero.js');
  const rooms = new Map();
  let receive = () => {};
  return {
    onReceive(f) { receive = f; },
    join(code, snapshot, onPeers) {
      const room = joinRoom({ appId: 'vies-ordinaires.raleur118012.github.io' }, 'partie-' + code);
      const act = room.makeAction('etat');
      const count = () => onPeers?.(Object.keys(room.getPeers()).length);
      act.onMessage(data => { if (data && typeof data === 'object') receive(code, data); });
      room.onPeerJoin(({ peerId }) => { act.send(snapshot(), { target: peerId }).catch(e => console.error(e)); count(); });
      room.onPeerLeave(count);
      room.onError?.(e => console.warn('Pair-à-pair :', e));
      rooms.set(code, act);
      count();
      return () => { rooms.delete(code); room.leave(); };
    },
    send(code, delta) { rooms.get(code)?.send(delta).catch(e => console.error(e)); },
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
  try { return localStore(await p2pNet()); } catch (e) { console.error('Pair-à-pair indisponible, mode local', e); }
  return localStore();
}
