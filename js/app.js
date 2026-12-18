import * as R from './rules.js';
import { openStore } from './store.js';
import * as SC from './scenes.js';
import * as V from './vie.js';

// ---------- Utilitaires ----------
function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v;
    else if (k === 'text') el.textContent = v;
    else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (['value', 'checked', 'disabled', 'selected'].includes(k)) el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  for (const c of kids.flat(Infinity)) {
    if (c == null || c === false) continue;
    el.append(c instanceof Node ? c : document.createTextNode(String(c)));
  }
  return el;
}
// Remplace le contenu d'un élément en ignorant les valeurs vides (null, false).
function put(el, ...kids) { el.replaceChildren(...kids.flat(Infinity).filter(k => k != null && k !== false)); }
const pref = {
  get(k, d) { try { return localStorage.getItem('vo:' + k) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem('vo:' + k, v); } catch { /* ignoré */ } },
};
const euros = n => R.chf(n);
const heure = iso => new Date(iso).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' });
function toast(msg) {
  const t = h('div', { class: 'toast', role: 'status', text: msg });
  document.body.append(t);
  setTimeout(() => t.remove(), 2600);
}

function uid() {
  let id = pref.get('uid', null);
  if (!id) { id = 'u' + crypto.getRandomValues(new Uint32Array(2)).join('').slice(0, 14); pref.set('uid', id); }
  return id;
}

// ---------- État ----------
const S = {
  store: null, uid: uid(), code: null, party: null, chars: [], rolls: [],
  me: null, meLoaded: false, tab: pref.get('tab', 'table'),
  mode: pref.get('mode', 'num'), // 'num' = dés numériques, 'reel' = je saisis mes vrais dés
  act: { carac: 'CHA', comp: '', adv: 'normal', quoi: '', dd: '', domaine: 'Travail' },
  lastAction: null, unwatch: null,
};
const meName = () => S.me?.nom || S.me?.joueur || pref.get('pseudo', '') || 'Joueur';

// ---------- Sauvegarde du personnage (une écriture à la fois) ----------
let saveTimer = null, saveChain = Promise.resolve();
function saveMe(now) {
  clearTimeout(saveTimer);
  const go = () => {
    const snapshot = JSON.parse(JSON.stringify(S.me));
    saveChain = saveChain.then(() => S.store.saveChar(S.code, S.uid, snapshot)).catch(e => { console.error(e); toast('Sauvegarde impossible pour le moment.'); });
  };
  now ? go() : (saveTimer = setTimeout(go, 400));
}
async function log(entry) {
  try { await S.store.addRoll(S.code, { uid: S.uid, who: meName(), ...entry }); }
  catch (e) { console.error(e); toast('Le jet n\'a pas pu être partagé.'); }
}

// ---------- Saisie d'un jet (numérique ou vrais dés) ----------
// Renvoie un bloc qui appelle onResult({dice, total, manual}).
function diceControl(spec, onResult, { label, nb = 1 } = {}) {
  const [min, max] = R.rangeOf(spec);
  if (S.mode === 'num') {
    return h('button', { class: 'btn roll', type: 'button', onclick: () => onResult({ ...R.rollSpec(spec), manual: false }) },
      label || ('Lancer ' + spec));
  }
  const { s } = R.parseDice(spec);
  const inputs = Array.from({ length: nb }, (_, i) => h('input', {
    type: 'number', inputmode: 'numeric', min: nb > 1 ? 1 : min, max: nb > 1 ? s : max, class: 'num',
    'aria-label': nb > 1 ? `Dé ${i + 1}` : `Résultat ${spec}`, placeholder: nb > 1 ? `d${s}` : `${min}–${max}`,
  }));
  const go = () => {
    const vals = inputs.map(i => parseInt(i.value, 10));
    const lo = nb > 1 ? 1 : min, hi = nb > 1 ? s : max;
    if (vals.some(v => !Number.isInteger(v) || v < lo || v > hi)) { toast(`Entrez un résultat entre ${lo} et ${hi}.`); inputs[0].focus(); return; }
    onResult({ dice: vals, total: vals.reduce((a, b) => a + b, 0), manual: true });
  };
  inputs.forEach(i => i.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }));
  return h('span', { class: 'manual' }, inputs, h('button', { class: 'btn roll', type: 'button', onclick: go }, label ? label.replace(/^Lancer/, 'Valider') : 'Valider'));
}
const chips = (dice, kept) => h('span', { class: 'chips' }, dice.map((d, i) =>
  h('span', { class: 'die' + (dice.length > 1 && kept != null && i === dice.indexOf(kept) ? ' kept' : '') + (kept != null && dice.length > 1 && i !== dice.indexOf(kept) ? ' dropped' : ''), text: d })));

// ---------- Navigation ----------
async function route() {
  const m = /^#p-([a-z0-9]{6})$/.exec(location.hash);
  S.unwatch?.(); S.unwatch = null;
  if (!m) { S.code = null; S.party = null; return renderLobby(); }
  S.code = m[1]; S.party = null; S.chars = []; S.rolls = []; S.me = null; S.meLoaded = false; S.charsLoaded = false;
  renderShell();
  const timer = setTimeout(() => { if (!S.party) setStatus(S.store.mode === 'p2p'
    ? 'Recherche de la partie… Elle s\'affichera dès qu\'un joueur qui l\'a déjà ouverte (par exemple la personne qui vous a invité) aura le site ouvert. Vous pouvez laisser cette page ouverte.'
    : 'La partie ne répond pas encore. Vérifiez le lien ou votre connexion.'); }, 8000);
  S.peers = 0;
  S.unwatch = S.store.watch(S.code, {
    onParty(p) {
      clearTimeout(timer);
      if (!p) { setStatus('Aucune partie ne correspond à ce lien.'); return; }
      const first = !S.party;
      S.party = p;
      remember(p);
      initMe();
      if (first) renderParty(); else { renderHeader(); renderScene(); if (S.tab === 'partie') renderTab(); }
    },
    onChars(list) {
      S.chars = list;
      if (!S.charsLoaded) { S.charsLoaded = true; if (initMe() && S.party) renderTab(); }
      if (S.party && (S.tab === 'joueurs' || S.tab === 'partie')) renderTab();
      renderActionPanel();
    },
    onRolls(list) { S.rolls = list; renderJournal(); },
    onPeers(n) { S.peers = n; document.querySelectorAll('.peers').forEach(el => el.replaceWith(peersLine())); },
    onError(e) { console.error(e); setStatus('Connexion perdue avec le serveur. Les changements reprendront à la reconnexion.'); },
  });
}
// Charge ma fiche une seule fois, quand la partie et la liste des fiches sont arrivées.
function initMe() {
  if (S.meLoaded || !S.party || !S.charsLoaded) return false;
  const mine = S.chars.find(c => c.uid === S.uid);
  S.me = mine ? mine.data : { joueur: pref.get('pseudo', ''), nom: '', rolls: {}, comps: [], rerollUsed: false };
  S.meLoaded = true;
  return true;
}
function remember(p) {
  let list = [];
  try { list = JSON.parse(pref.get('recent', '[]')); } catch { list = []; }
  list = [{ code: p.code, name: p.name }, ...list.filter(x => x.code !== p.code)].slice(0, 8);
  pref.set('recent', JSON.stringify(list));
}

// ---------- Accueil ----------
function renderLobby() {
  document.title = 'Vies Ordinaires';
  const app = document.getElementById('app');
  const pseudo = h('input', { id: 'pseudo', class: 'field', maxlength: 40, placeholder: 'Ex. Raf', value: pref.get('pseudo', '') });
  const nomPartie = h('input', { id: 'nom-partie', class: 'field', maxlength: 80, placeholder: 'Ex. Les vies de la bande' });
  const longueur = h('select', { id: 'longueur', class: 'field' }, Object.entries(R.LONGUEURS).map(([k, L]) =>
    h('option', { value: k, selected: k === 'normale' }, `${L.lab} : 18 à 25 ans, puis chapitres de ${L.ans} ans, ${L.idee}`)));
  const solo = h('select', { id: 'solo', class: 'field' },
    h('option', { value: 'groupe', selected: true }, 'En groupe : une année de naissance commune, partagée par lien'),
    h('option', { value: 'solo' }, 'Solo : une année de naissance rien que pour vous'));
  const code = h('input', { id: 'code', class: 'field mono', maxlength: 200, placeholder: 'Code à 6 caractères ou lien' });
  const create = async e => {
    e.preventDefault();
    if (!pseudo.value.trim()) { toast('Choisissez un pseudo.'); pseudo.focus(); return; }
    pref.set('pseudo', pseudo.value.trim());
    try {
      const c = await S.store.createParty({ name: nomPartie.value.trim() || (solo.value === 'solo' ? 'Ma vie' : 'Partie sans nom'), mjId: S.uid, longueur: longueur.value, annee: R.tirerAnnee(), solo: solo.value === 'solo' });
      location.hash = 'p-' + c;
    } catch (err) { console.error(err); toast('Impossible de créer la partie pour le moment.'); }
  };
  const join = e => {
    e.preventDefault();
    if (pseudo.value.trim()) pref.set('pseudo', pseudo.value.trim());
    const m = /([a-z0-9]{6})\s*$/i.exec(code.value.trim());
    if (!m) { toast('Le code fait 6 caractères (lettres et chiffres).'); code.focus(); return; }
    location.hash = 'p-' + m[1].toLowerCase();
  };
  let recent = [];
  try { recent = JSON.parse(pref.get('recent', '[]')); } catch { recent = []; }

  put(app, 
    h('header', { class: 'lobby-hero' }, h('div', { class: 'wrap' },
      h('p', { class: 'eyebrow', text: 'Jeu de rôle de la vie moderne · règles v0.7' }),
      h('h1', {}, 'Vies Ordinaires'),
      h('p', { class: 'lede', text: 'Un loyer à payer, un entretien demain, un rêve à réaliser. Créez votre personnage aux dés et affrontez le quotidien, entre amis, autour d\'une table ou à distance.' }),
      h('div', { class: 'hero-dice', 'aria-hidden': 'true' }, ['d4', 'd6', 'd8', 'd10', 'd12', 'd20'].map(d => h('span', { class: 'die big', text: d }))),
    )),
    h('main', { class: 'wrap lobby' },
      modeBanner(),
      h('section', { class: 'card' },
        h('label', { for: 'pseudo', class: 'lab' }, 'Votre pseudo de joueur'), pseudo),
      h('div', { class: 'grid2' },
        h('form', { class: 'card', onsubmit: create },
          h('h2', {}, 'Créer une partie'),
          h('p', { class: 'muted', text: `Pas de meneur : tout le monde joue. L'année de naissance est tirée automatiquement entre ${R.ANNEE_MIN} et ${R.anneeMax()}, la même pour tous les joueurs de la partie.` }),
          h('label', { for: 'solo', class: 'lab' }, 'Type de partie'), solo,
          h('label', { for: 'nom-partie', class: 'lab' }, 'Nom de la partie'), nomPartie,
          h('label', { for: 'longueur', class: 'lab' }, 'Longueur de la partie'), longueur,
          h('button', { class: 'btn primary', type: 'submit' }, 'Créer la partie')),
        h('form', { class: 'card', onsubmit: join },
          h('h2', {}, 'Rejoindre une partie'),
          h('p', { class: 'muted', text: 'Collez le lien reçu, ou tapez le code de la partie.' }),
          h('label', { for: 'code', class: 'lab' }, 'Code ou lien'), code,
          h('button', { class: 'btn', type: 'submit' }, 'Rejoindre'))),
      recent.length ? h('section', { class: 'card' }, h('h2', {}, 'Vos parties récentes'),
        h('ul', { class: 'recent' }, recent.map(r => h('li', {}, h('a', { href: '#p-' + r.code, text: r.name }), h('span', { class: 'mono muted', text: r.code }))))) : null,
    ));
}
function modeBanner() {
  if (S.store.mode === 'local') return h('p', { class: 'banner', role: 'note' }, h('strong', {}, 'Mode local. '), 'Le partage en ligne est indisponible dans ce navigateur : la partie n\'est visible qu\'ici (plusieurs onglets possibles).');
  if (S.store.mode === 'p2p' && S.code && !S.party?.solo) return peersLine();
  return null;
}
// Partage direct entre navigateurs : la partie ne circule que lorsque des joueurs sont connectés en même temps.
function peersLine() {
  const n = S.peers || 0;
  return h('p', { class: 'banner peers', role: 'status' }, n
    ? h('strong', {}, `${n} autre${n > 1 ? 's' : ''} joueur${n > 1 ? 's' : ''} connecté${n > 1 ? 's' : ''}. `)
    : h('strong', {}, 'Aucun autre joueur connecté pour l\'instant. '),
    'Chaque joueur garde une copie de la partie ; elle se met à jour quand vous êtes en ligne en même temps. Pour inviter, envoyez le lien et gardez cette page ouverte pendant que vos amis le rejoignent.');
}

// ---------- Partie ----------
function renderShell() {
  put(document.getElementById('app'), 
    h('div', { class: 'wrap', style: 'padding-block:3rem' }, h('p', { id: 'status', class: 'muted', text: 'Connexion à la partie…' })));
}
function setStatus(msg) {
  const el = document.getElementById('status');
  if (el) el.textContent = msg; else toast(msg);
}

function renderParty() {
  R.setAnneePartie(S.party?.annee);
  document.title = S.party.name + ' · Vies Ordinaires';
  // Partie créée avant la v0.7 : on tire l'année une fois pour tout le monde.
  if (S.party.annee == null && !S.anneeDemandee) {
    S.anneeDemandee = true;
    S.store.updateParty(S.code, { annee: R.tirerAnnee() }).catch(e => console.error(e));
  }
  const tabs = [['table', 'Table'], ['perso', 'Mon personnage'], ...(S.party.solo ? [] : [['joueurs', 'Joueurs']]), ['partie', 'Partie']];
  if (!tabs.some(t => t[0] === S.tab)) S.tab = 'table';
  put(document.getElementById('app'), 
    h('header', { class: 'topbar' }, h('div', { class: 'wrap topbar-in', id: 'header' })),
    h('nav', { class: 'tabs wrap', role: 'tablist' }, tabs.map(([k, lab]) =>
      h('button', { role: 'tab', id: 'tab-' + k, class: 'tab', 'aria-selected': String(S.tab === k), onclick: () => { S.tab = k; pref.set('tab', k); renderParty(); } }, lab))),
    h('main', { class: 'wrap', id: 'tabpanel' }),
  );
  renderHeader();
  renderTab();
}

function renderHeader() {
  const el = document.getElementById('header');
  if (!el) return;
  const link = location.href.split('#')[0] + '#p-' + S.code;
  const copy = async () => {
    try { await navigator.clipboard.writeText(link); toast('Lien d\'invitation copié.'); }
    catch { toast('Copie impossible : le lien est ' + link); }
  };
  const modeBtn = (k, lab) => h('button', { type: 'button', class: 'seg' + (S.mode === k ? ' on' : ''), 'aria-pressed': String(S.mode === k),
    onclick: () => { S.mode = k; pref.set('mode', k); renderParty(); } }, lab);
  put(el, 
    h('a', { href: '#', class: 'brand', text: 'Vies Ordinaires' }),
    h('div', { class: 'party-id' }, h('strong', { text: S.party.name }), h('span', { class: 'ticket mono', text: S.code }),
      S.party.annee ? h('span', { class: 'tag', text: 'Naissance en ' + S.party.annee + (R.generation(S.party.annee) ? ' · ' + R.generation(S.party.annee).nom : '') }) : null,
      S.party.solo ? h('span', { class: 'tag', text: 'Solo' }) : null),
    S.party.solo ? null : h('button', { class: 'btn small', type: 'button', onclick: copy }, 'Copier le lien d\'invitation'),
    h('div', { class: 'segmented', role: 'group', 'aria-label': 'Façon de lancer les dés' }, modeBtn('num', 'Dés numériques'), modeBtn('reel', 'Mes vrais dés')),
  );
}

function renderTab() {
  const panel = document.getElementById('tabpanel');
  if (!panel) return;
  const y = window.scrollY;
  if (S.tab === 'table') {
    put(panel, modeBanner(), h('div', { class: 'table-grid' },
      h('div', { class: 'col' }, h('section', { class: 'card scene', id: 'scene' }),
        h('details', { class: 'card autres' }, h('summary', {}, 'Autres jets : action libre, jet libre'), h('div', { id: 'action' }), freeRollCard())),
      h('section', { class: 'card journal' }, h('h2', {}, 'Journal des jets'), h('ol', { id: 'journal', class: 'log' }))));
    renderScene(); renderActionPanel(); renderJournal();
  } else if (S.tab === 'perso') {
    put(panel, S.meLoaded ? charTab() : h('p', { class: 'muted', text: 'Chargement de votre fiche…' }));
  } else if (S.tab === 'joueurs') {
    put(panel, playersTab());
  } else {
    put(panel, partieTab());
  }
  window.scrollTo(0, y);
}

// ---------- Table : scène, action, jet libre, journal ----------
function renderScene() {
  const el = document.getElementById('scene');
  if (!el || !S.meLoaded) return;
  const me = S.me;
  if (!me.done || me.mort) {
    put(el, h('p', { class: 'scene-text muted', text: me.mort ? `Votre personnage est décédé à ${me.mort.age} ans${me.mort.cause ? ' : ' + me.mort.cause.toLowerCase() : ''}. Le bilan détaillé est dans l'onglet « Mon personnage ».` : 'Terminez la création de votre personnage (onglet « Mon personnage ») pour commencer à vivre ses situations.' }));
    return;
  }
  const dNow = R.derive(me);
  if (dNow.enEtudes && (me.age ?? R.AGE_DEPART) >= dNow.finEtudes) {
    put(el, h('p', { class: 'eyebrow', text: `${me.age} ans · fin des études` }),
      h('h2', { class: 'scene-title', text: 'Premier emploi' }),
      h('p', { class: 'scene-text', text: `Diplôme en poche (${dNow.etudes}), il faut maintenant travailler. Le d20 choisit parmi les métiers en lien avec vos études, vos compétences (${dNow.competences.join(', ') || 'aucune'}) et votre rêve, du moins bien payé au mieux payé, plus votre niveau de vie (${R.fmtMod(dNow.nivMod)}) pour le réseau familial${me.bonusEmploi ? ` et +${me.bonusEmploi} pour la promesse d'embauche du stage` : ''}.` }),
      h('div', { class: 'roll-row' }, diceControl('1d20', async res => {
        const f = R.facteursMetier(me, dNow, me.age);
        const job = R.MET.choisir(R.MET.candidats(f, { reussite: true }), res.total + dNow.nivMod + (me.bonusEmploi || 0));
        delete me.bonusEmploi;
        changerMetier(me, job, me.age);
        const reve = V.verifierReve(me, R.derive(me));
        noterParcours(me, `Premier emploi : ${R.derive(me).metier?.lab}${reve ? ` (rêve accompli ${reve})` : ''}`);
        saveMe(true); renderScene(); renderTab();
        await log({ kind: 'creation', lab: 'Premier emploi', dice: res.dice, res: R.derive(me).metier?.lab, manual: res.manual });
      }, { label: 'Tirer le premier emploi (1d20)' })));
    return;
  }
  if (me.urgence) { put(el, urgenceBlock(me)); return; }
  const n = me.sitCount || 0;
  const sit = me.situation;
  const max = me.sitMax ?? null;
  const fini = sit?.fait && max != null && n >= max;
  const age = me.age ?? R.AGE_DEPART;
  const ans = R.dureeChapitre(S.party?.longueur, age);
  const tete = h('p', { class: 'eyebrow', text: `${age} à ${age + ans} ans` + (max != null ? ` · situation ${Math.min(n, max)} / ${max}` : '') });

  const tirer = () => diceControl('1d20', res => {
    const d = R.derive(me);
    const t = SC.genererSituation(me, d, S.party, res.total);
    const cap = SC.situationsMax(res.total, S.party.longueur || 'normale');
    me.sitMax = Math.max(n + 1, Math.min(me.sitMax ?? 99, n + cap));
    me.situation = t;
    me.sitCount = n + 1;
    me.sitVues = [...(me.sitVues || []), t.id].slice(-12);
    if (me.etat?.[t.dom]) delete me.etat[t.dom];
    S.sitRoll = null;
    saveMe(true); renderScene();
    log({ kind: 'situation', dice: res.dice, res: t.titre, scene: t.scene, lieu: t.lieu, dom: t.dom, dd: t.dd, manual: res.manual });
  }, { label: n ? 'Situation suivante (1d20)' : 'Lancer le d20 de situation' });

  // Pas encore de situation dans ce chapitre, ou la précédente est jouée.
  const resultatAffiche = sit?.fait && S.sitRoll && S.sitRoll.quoi.startsWith(sit.titre);
  if (!sit || (sit.fait && !fini && !resultatAffiche)) {
    put(el, tete,
      sit?.fait ? resumeSituation(sit) : null,
      h('p', { class: 'scene-text muted', text: n ? 'Lancez le d20 pour la situation suivante.' : 'Lancez le d20 : un résultat moyen ouvre un chapitre riche en situations du quotidien ; un résultat extrême, une seule épreuve ou une grande chance.' }),
      h('div', { class: 'roll-row' }, tirer()));
    return;
  }
  const corps = [
    h('h2', { class: 'scene-title', text: sit.titre || sit.txt }),
    h('p', { class: 'scene-lieu mono', text: [sit.lieu, sit.ton === 'crise' ? 'épreuve' : sit.ton === 'chance' ? 'chance' : null].filter(Boolean).join(' · ') }),
    sit.histoire ? h('p', { class: 'scene-histoire', text: sit.histoire }) : null,
    h('p', { class: 'scene-text', text: sit.scene || sit.txt }),
    sit.enjeu ? h('p', { class: 'scene-enjeu' }, h('strong', { text: 'Enjeu : ' }), sit.enjeu) : null,
  ];
  if (sit.fait && fini && !resultatAffiche) {
    put(el, tete, resumeSituation(sit), bilanChapitre(me));
    return;
  }
  const d = R.derive(me);
  const reps = SC.reponses(sit);
  if (!sit.choix) {
    put(el, tete, corps, h('p', { class: 'lab', text: 'Votre réponse' }),
      h('div', { class: 'reponses' }, reps.map(r => h('button', { type: 'button', class: 'reponse niv-' + r.k, onclick: () => { sit.choix = r.k; saveMe(true); renderScene(); } },
        h('span', { class: 'rep-niv', text: r.lab }), h('strong', { text: r.quoi }),
        h('span', { class: 'muted mono', text: `${r.carac} ${R.fmtMod(d.mods[r.carac] || 0)} · DD ${r.ddFinal}` }),
        h('span', { class: 'muted', text: r.txt })))));
    return;
  }
  const r = reps.find(x => x.k === sit.choix);
  const comp = sit.comp && d.competences.includes(sit.comp) ? sit.comp : '';
  const mod = d.mods[r.carac] || 0;
  const lancer = async (res, etincelle) => {
    // Relance par Étincelle : on annule d'abord les effets du premier jet.
    if (etincelle && S.sitPhoto) { const e = me.jauges.etincelle; retour(me, S.sitPhoto); me.jauges.etincelle = e; }
    S.sitPhoto = photo(me);
    const kept = res.dice[0], total = kept + mod + (comp ? 3 : 0);
    const out = R.outcome(kept, total, r.ddFinal, r.k === 'audacieuse');
    const effet = r.k === 'prudente' ? 'Effets réduits de moitié (réponse prudente).' : r.k === 'audacieuse' ? 'Effets doublés (réponse audacieuse).' : '';
    S.sitRoll = { kind: 'action', quoi: `${sit.titre} : ${r.quoi}`, carac: r.carac, mod, comp, adv: 'normal', dice: res.dice, kept, total, dd: r.ddFinal, out: { k: out.k, lab: out.lab }, txt: [out.txt, effet].filter(Boolean).join(' '), domaine: sit.dom, niveau: r.k, manual: res.manual, etincelle: !!etincelle };
    sit.fait = { k: out.k, lab: out.lab, total, niveau: r.lab };
    const ev = R.MET.evolution({ sit, out: out.k, niveau: r.k, kept, job: d.job, f: R.facteursMetier(me, d, me.age ?? R.AGE_DEPART) });
    if (sit.id === 'stage' && ['chance', 'nette', 'reussite'].includes(out.k)) { me.bonusEmploi = out.k === 'chance' ? 6 : 3; S.sitRoll.txt += ` Promesse d'embauche : +${me.bonusEmploi} au tirage du premier emploi.`; }
    if (ev && !d.enEtudes) {
      const avant = d.metier?.lab || 'sans emploi';
      changerMetier(me, ev.job, me.age);
      const apres = R.derive(me).metier?.lab;
      S.sitRoll.txt += ` ${ev.txt} : ${avant} → ${apres} (${R.chf(me.revenuJour)} / jour).`;
      sit.fait.metier = `${avant} → ${apres}`;
      noterParcours(me, `${ev.txt} : ${avant} → ${apres}`);
      log({ kind: 'chapitre', text: `${me.nom || 'Le personnage'} : ${ev.txt.toLowerCase()}, ${avant} → ${apres}.` });
    }
    // La fiche se met à jour toute seule selon l'issue (les critiques passent par leurs tables).
    const effets = vivre(me, V.effetsSituation(sit, out.k, r.k), { echelle: V.echelleReponse(r.k), cause: sit.titre, parcours: ['deuil', 'parent', 'rencontre'].includes(sit.id) });
    if (sit.id === 'reve') {
      const pas = V.avancerReve(me, out.k, r.k);
      if (pas === 'accompli') { effets.push('Rêve accompli !'); noterParcours(me, `Rêve accompli : ${d.reve}`); }
      else if (pas === 'progres') effets.push('Un pas vers le rêve (encore une réussite pour le réaliser)');
    }
    S.sitRoll.effets = effets;
    saveMe(true); renderScene();
    const { txt, effets: _e, ...entry } = S.sitRoll;
    await log(entry);
  };
  const last = S.sitRoll && S.sitRoll.quoi.startsWith(sit.titre) ? S.sitRoll : null;
  put(el, tete, corps,
    h('p', { class: 'rep-choisie' }, h('span', { class: 'rep-niv', text: r.lab }), ' ', h('strong', { text: r.quoi }),
      sit.fait ? null : h('button', { class: 'btn ghost small', type: 'button', onclick: () => { delete sit.choix; saveMe(true); renderScene(); } }, 'Changer')),
    sit.fait && !last ? resumeSituation(sit) : null,
    sit.fait ? null : h('div', { class: 'roll-row' },
      diceControl('1d20', res => lancer(res), { label: 'Lancer 1d20' }),
      h('span', { class: 'muted', text: `1d20 ${R.fmtMod(mod)} (${r.carac})${comp ? ' +3 (' + comp + ')' : ''} contre DD ${r.ddFinal}` + (sit.ajust?.length ? ' · ' + sit.ajust.map(([v, x]) => `${v > 0 ? '+' : ''}${v} ${x}`).join(', ') : '') })),
    last ? resultBlock(last, () => lancer({ ...R.rollSpec('1d20'), manual: false }, true)) : null,
    sit.fait && !fini ? h('div', { class: 'roll-row' }, tirer()) : null,
    sit.fait && fini && !last?.crits?.some(c => c.mort && !c.survie) ? bilanChapitre(me) : null,
  );
}
function resumeSituation(sit) {
  return sit?.fait ? h('p', { class: 'muted' }, 'Dernière situation : ', h('strong', { text: sit.titre }), ` · réponse ${sit.fait.niveau?.toLowerCase() || ''} · ${sit.fait.lab}`) : null;
}
// Résultat d'un jet (situation ou action libre), avec critiques et relance par Étincelle.
function resultBlock(last, relancer) {
  const etin = S.me?.jauges?.etincelle ?? 0;
  return h('div', { class: 'result out-' + last.out.k, 'aria-live': 'polite' },
    h('div', { class: 'result-num mono', text: last.total }),
    h('div', {}, h('strong', { text: last.out.lab }), h('p', { text: last.txt }), lignesEffets(last.effets),
      h('p', { class: 'muted' }, chips(last.dice, last.kept), ` ${last.kept} ${R.fmtMod(last.mod)}${last.comp ? ' +3' : ''} = ${last.total} contre DD ${last.dd}`),
      (last.out.k === 'chance' || last.out.k === 'galere') ? critBlock(last) : null,
      S.me?.done && !S.me.mort && !last.crits?.length ? h('button', { class: 'btn small', type: 'button', disabled: etin < 1, onclick: () => {
        S.me.jauges.etincelle = etin - 1; saveMe(true); relancer();
      } }, `Relancer avec 1 Étincelle (il en reste ${etin})`) : null));
}

function renderActionPanel() {
  const el = document.getElementById('action');
  if (!el || !S.meLoaded) return;
  const d = R.derive(S.me);
  const hasCaracs = R.CARACS.every(c => d.caracs[c.k] != null);
  const a = S.act;
  const dd = a.dd === '' ? 10 : +a.dd;
  const quoi = h('input', { id: 'act-quoi', class: 'field', maxlength: 120, placeholder: 'Ex. convaincre le client', value: a.quoi, oninput: e => { a.quoi = e.target.value; } });
  const carac = h('select', { id: 'act-carac', class: 'field', onchange: e => { a.carac = e.target.value; renderActionPanel(); } },
    R.CARACS.map(c => h('option', { value: c.k, selected: a.carac === c.k }, `${c.nom} (${c.k}) ${hasCaracs ? R.fmtMod(d.mods[c.k]) : ''}`)));
  const domaine = h('select', { id: 'act-dom', class: 'field', onchange: e => { a.domaine = e.target.value; } },
    R.DOMAINES.map(x => h('option', { value: x, selected: a.domaine === x }, x)));
  const comp = h('select', { id: 'act-comp', class: 'field', onchange: e => { a.comp = e.target.value; } },
    h('option', { value: '' }, 'Aucune'), d.competences.map(c => h('option', { value: c, selected: a.comp === c }, c + ' (+3)')));
  const adv = h('div', { class: 'segmented', role: 'group', 'aria-label': 'Avantage' },
    [['normal', 'Normal'], ['avantage', 'Avantage'], ['desavantage', 'Désavantage']].map(([k, lab]) =>
      h('button', { type: 'button', class: 'seg' + (a.adv === k ? ' on' : ''), 'aria-pressed': String(a.adv === k), onclick: () => { a.adv = k; renderActionPanel(); } }, lab)));
  const ddIn = h('input', { id: 'act-dd', class: 'field num', type: 'number', min: 1, max: 40, placeholder: '10', value: a.dd, oninput: e => { a.dd = e.target.value; } });

  const doRoll = async (res, etincelle) => {
    const mod = hasCaracs ? d.mods[a.carac] : 0;
    const bonus = a.comp ? 3 : 0;
    const kept = R.keptDie(res.dice, a.adv);
    const total = kept + mod + bonus;
    const ddUsed = a.dd === '' ? 10 : +a.dd;
    const out = R.outcome(kept, total, ddUsed);
    const entry = { kind: 'action', quoi: a.quoi.trim(), carac: a.carac, mod, comp: a.comp, adv: a.adv, dice: res.dice, kept, total, dd: ddUsed, out: { k: out.k, lab: out.lab }, domaine: a.domaine, manual: res.manual, etincelle: !!etincelle };
    S.lastAction = { ...entry, txt: out.txt };
    renderActionPanel();
    await log(entry);
  };
  const nb = a.adv === 'normal' ? 1 : 2;
  const last = S.lastAction;
  const etin = S.me?.jauges?.etincelle ?? 0;

  put(el, 
    h('h2', {}, 'Tenter une action'),
    !hasCaracs ? h('p', { class: 'banner', text: 'Tirez vos caractéristiques dans « Mon personnage » pour que vos modificateurs comptent.' }) : null,
    h('div', { class: 'form-grid' },
      h('div', { class: 'span2' }, h('label', { for: 'act-quoi', class: 'lab' }, 'Que tentez-vous ?'), quoi),
      h('div', {}, h('label', { for: 'act-carac', class: 'lab' }, 'Caractéristique'), carac),
      h('div', {}, h('label', { for: 'act-comp', class: 'lab' }, 'Compétence'), comp),
      h('div', {}, h('label', { for: 'act-dom', class: 'lab' }, 'Domaine (pour les critiques)'), domaine),
      h('div', {}, h('span', { class: 'lab' }, 'Avantage'), adv),
      h('div', {}, h('label', { for: 'act-dd', class: 'lab' }, 'Difficulté (DD)'), ddIn)),
    h('div', { class: 'roll-row' },
      diceControl('1d20', res => doRoll(res), { label: nb > 1 ? 'Lancer 2d20' : 'Lancer 1d20', nb }),
      h('span', { class: 'muted', text: `1d20 ${hasCaracs ? R.fmtMod(d.mods[a.carac]) : ''}${a.comp ? ' +3' : ''} contre DD ${dd}` })),
    last ? resultBlock(last, () => doRoll({ ...R.rollSpec(nb > 1 ? '2d20' : '1d20'), manual: false }, true)) : null,
  );
}

// Après un 1 ou un 20 naturel : conséquence sur la table du domaine (1d20).
// En série dans le chapitre : 2e critique = deux tirages ; 3e et plus = Spirale ou Ascension en plus.
function critBlock(last) {
  const type = last.out.k === 'chance' ? 'reussite' : 'echec';
  const domaine = last.domaine || 'Travail';
  const me = S.me?.done && !S.me.mort ? S.me : null;
  if (last.rang == null) last.rang = (me?.serieCrit?.type === type ? me.serieCrit.n : 0) + 1;
  last.crits ||= [];
  const etapes = R.etapesCritique(type, domaine, last.rang);
  const motType = type === 'echec' ? 'échec critique' : 'réussite critique';
  const serie = last.rang >= 2 ? h('p', { class: 'crit' }, h('strong', { text: `Série : ${last.rang}e ${motType} ce chapitre. ` }),
    last.rang === 2 ? 'Deux tirages, les deux s\'appliquent.' : (type === 'echec' ? 'La vie bascule : tirage sur la Spirale, en plus du domaine.' : 'La vie s\'envole : tirage sur l\'Ascension, en plus du domaine.')) : null;

  const survieBlock = c => {
    if (!c.mort) return null;
    if (c.survie) return h('p', { class: 'crit' }, h('strong', { text: 'Jet de survie : ' }), chips(c.survie.dice), ` ${c.survie.tot} contre DD ${c.mort}. `, c.survie.ok ? 'Le personnage s\'en sort.' : 'Le personnage n\'y survit pas.');
    if (!me) return h('p', { class: 'muted', text: `Jet de survie : 1d20 + mod FOR contre DD ${c.mort}.` });
    const forMod = R.derive(me).mods.FOR || 0;
    return h('div', { class: 'roll-row' }, h('span', { class: 'muted', text: `Danger de mort : 1d20 ${R.fmtMod(forMod)} (FOR) contre DD ${c.mort}. Un 1 naturel est fatal, un 20 sauve toujours.` }),
      diceControl('1d20', async res => {
        const nat = res.total, tot = nat + forMod, ok = nat === 20 || (nat !== 1 && tot >= c.mort);
        c.survie = { dice: res.dice, tot, ok };
        if (!ok) {
          V.enregistrerMort(me, R.derive(me), S.party, 'critique', { critique: c.res, situation: last.quoi, jet: `Jet de survie : 1d20 (${nat}) ${R.fmtMod(forMod)} Forme = ${tot} contre DD ${c.mort}${nat === 1 ? ', un 1 naturel est fatal' : ''}.` });
          delete me.survie; delete me.urgence;
        }
        saveMe(true);
        renderTab(); renderScene();
        const n = R.noteDeVie(me);
        await log(ok ? { kind: 'survie', dice: res.dice, text: `survit de justesse (${tot} contre DD ${c.mort}).`, manual: res.manual }
          : { kind: 'deces', dice: res.dice, text: `meurt à ${me.mort.age} ans. Note de vie : ${n.total} / 100.`, manual: res.manual });
      }, { label: 'Lancer le jet de survie' }));
  };

  const faits = last.crits.map(c => [h('p', { class: 'crit' }, h('strong', { text: `${type === 'echec' ? 'Conséquence' : 'Bonus'} · ${c.nom} : ` }), chips(c.dice), ' ', c.res), lignesEffets(c.effets), survieBlock(c)]);
  const attenteSurvie = last.crits.some(c => c.mort && !c.survie);
  const e = etapes[last.crits.length];
  const suivant = e && !attenteSurvie && !S.me?.mort ? h('div', { class: 'roll-row' },
    h('span', { class: 'muted', text: `Table ${e.nom === 'Spirale' || e.nom === 'Ascension' ? e.nom : (type === 'echec' ? 'des échecs' : 'des réussites') + ' critiques · ' + e.nom}` }),
    diceControl(e.spec, res => {
      if (!last.crits.length && me) { me.serieCrit = { type, n: last.rang }; (me.etat ||= {})[domaine] = type === 'echec' ? 'galere' : 'chance'; saveMe(true); }
      const entree = e.table[res.total];
      const c = { nom: e.nom, dice: res.dice, res: R.critTexte(entree), mort: entree?.mort || null };
      if (me) { c.effets = vivre(me, V.lireEffets(c.res, type === 'echec' ? -1 : 1), { cause: c.res, parcours: 'toujours' }); saveMe(true); }
      last.crits.push(c);
      renderScene(); renderActionPanel();
      log({ kind: 'critique', type, domaine: e.nom, quoi: last.quoi, dice: res.dice, res: c.res + (c.mort ? ` (jet de survie DD ${c.mort})` : ''), rang: last.rang, manual: res.manual });
    }, { label: `Tirer ${e.nom === 'Spirale' || e.nom === 'Ascension' ? 'sur la ' + e.nom : 'la ' + (type === 'echec' ? 'conséquence' : 'récompense')} (${e.spec})` })) : null;
  return h('div', {}, serie, ...faits.flat(), suivant);
}

function freeRollCard() {
  const card = h('section', { class: 'card', id: 'free' });
  let n = 1, s = 6, mod = 0;
  const draw = () => {
    const spec = `${n}d${s}`;
    put(card, 
      h('h2', {}, 'Jet libre'),
      h('div', { class: 'free-row' },
        h('label', { class: 'sr', for: 'free-n' }, 'Nombre de dés'),
        h('input', { id: 'free-n', class: 'field num', type: 'number', min: 1, max: 10, value: n, onchange: e => { n = Math.max(1, Math.min(10, +e.target.value || 1)); draw(); } }),
        h('div', { class: 'segmented dice-pick', role: 'group', 'aria-label': 'Type de dé' }, [4, 6, 8, 10, 12, 20, 100].map(x =>
          h('button', { type: 'button', class: 'seg' + (s === x ? ' on' : ''), 'aria-pressed': String(s === x), onclick: () => { s = x; draw(); } }, 'd' + x))),
        h('label', { class: 'sr', for: 'free-mod' }, 'Modificateur'),
        h('input', { id: 'free-mod', class: 'field num', type: 'number', min: -20, max: 50, value: mod, title: 'Modificateur', onchange: e => { mod = +e.target.value || 0; draw(); } })),
      h('div', { class: 'roll-row' }, diceControl(spec, res => log({ kind: 'libre', spec, mod, dice: res.dice, total: res.total + mod, manual: res.manual }), { label: 'Lancer ' + spec + (mod ? ' ' + R.fmtMod(mod) : '') })),
    );
  };
  draw();
  return card;
}

function renderJournal() {
  const el = document.getElementById('journal');
  if (!el) return;
  if (!S.rolls.length) { put(el, h('li', { class: 'muted empty', text: 'Aucun jet pour l\'instant. Le premier jet apparaîtra ici pour toute la table.' })); return; }
  put(el, ...S.rolls.map(({ created_at, entry: e }) => {
    const meta = h('div', { class: 'log-meta' }, h('strong', { text: e.who || 'Joueur' }), h('span', { class: 'muted mono', text: heure(created_at) }), e.manual ? h('span', { class: 'tag', text: 'vrais dés' }) : null, e.etincelle ? h('span', { class: 'tag', text: 'Étincelle' }) : null);
    let body;
    if (e.kind === 'action') {
      body = [h('p', { text: (e.quoi || 'Jet de ' + e.carac) }),
        h('p', { class: 'muted' }, chips(e.dice || [], e.kept), ` ${e.carac} ${R.fmtMod(e.mod)}${e.comp ? ' · ' + e.comp + ' +3' : ''}${e.adv !== 'normal' ? ' · ' + e.adv : ''} = `, h('strong', { class: 'mono', text: e.total }), ` contre DD ${e.dd}`),
        h('span', { class: 'badge out-' + (e.out?.k || 'reussite'), text: e.out?.lab || '' })];
    } else if (e.kind === 'libre') {
      body = [h('p', { class: 'muted' }, `${e.spec}${e.mod ? ' ' + R.fmtMod(e.mod) : ''} `, chips(e.dice || []), ' = ', h('strong', { class: 'mono', text: e.total }))];
    } else if (e.kind === 'creation') {
      body = [h('p', {}, `Création : ${e.lab} `, chips(e.dice || []), e.res ? ` → ${e.res}` : '', e.reroll ? ' (relance)' : '')];
    } else if (e.kind === 'chapitre') {
      body = [h('p', { text: e.text })];
    } else if (e.kind === 'survie' || e.kind === 'deces') {
      body = [h('p', {}, e.kind === 'deces' ? h('span', { class: 'badge out-galere', text: 'Décès' }) : h('span', { class: 'badge out-nette', text: 'Survie' }), ' ', chips(e.dice || []), ' ', e.text)];
    } else if (e.kind === 'situation') {
      body = [h('p', {}, 'Situation ', chips(e.dice || []), ' → ', h('strong', { text: e.res }), h('span', { class: 'muted', text: ` (${e.dom}, DD ${e.dd})` })),
        e.scene ? h('p', { class: 'muted', text: (e.lieu ? e.lieu + '. ' : '') + e.scene }) : null];
    } else if (e.kind === 'critique') {
      body = [h('p', {}, h('span', { class: 'badge out-' + (e.type === 'echec' ? 'galere' : 'chance'), text: (e.type === 'echec' ? 'Échec critique' : 'Réussite critique') + ' · ' + e.domaine + (e.rang > 1 ? ` · série ${e.rang}` : '') }), ' ', chips(e.dice || [])),
        h('p', {}, h('strong', { text: e.res || '' }))];
    } else if (e.kind === 'event') {
      body = [h('p', {}, `Événement du chapitre `, chips(e.dice || []), ' → ', h('strong', { text: e.res }))];
    } else {
      body = [h('p', { text: e.text || '' })];
    }
    return h('li', { class: 'log-item' }, meta, body);
  }));
}

// ---------- Mon personnage ----------
function charTab() {
  const me = S.me;
  me.rolls ||= {}; me.comps ||= [];
  const d = R.derive(me);
  // Une fois la vie adulte commencée, la fiche est consultative : elle évolue seule avec le jeu.
  const fige = !!(me.done || me.mort);
  const rerender = () => renderTab();
  const setRoll = async (slot, res) => {
    const reroll = me.pendingReroll === slot.key;
    me.rolls[slot.key] = { v: res.total, dice: res.dice, manual: res.manual };
    if (reroll) { me.rerollUsed = true; delete me.pendingReroll; }
    applySideEffects(me, slot);
    if (!me.nom && !me.nomManuel) { const n = R.genererNom(me); if (n) { me.nom = n; toast('Nom tiré : ' + n); } }
    saveMe(true);
    rerender();
    const nd = R.derive(me);
    log({ kind: 'creation', lab: slot.lab, dice: res.dice, res: describeSlot(slot.key, nd), manual: res.manual, reroll: !!reroll });
  };

  const ident = fige ? h('section', { class: 'card' }, h('h2', {}, 'Identité'),
    h('dl', { class: 'facts' }, fact('Nom du personnage', me.nom || 'Sans nom'), fact('Joueur', me.joueur || meName())),
    h('p', { class: 'muted', text: 'Fiche consultative : elle se met à jour toute seule au fil des situations, des critiques et des chapitres.' }))
  : h('section', { class: 'card' },
    h('h2', {}, 'Identité'),
    h('div', { class: 'form-grid' },
      h('div', {}, h('label', { for: 'c-nom', class: 'lab' }, 'Nom du personnage'),
        h('div', { class: 'nom-row' },
          h('input', { id: 'c-nom', class: 'field', maxlength: 60, value: me.nom || '', placeholder: R.nomPossible(me) ? '' : 'Tiré au sort après sexe, nationalité et religion', onchange: e => { me.nom = e.target.value.trim(); me.nomManuel = !!me.nom; saveMe(); } }),
          R.nomPossible(me) ? h('button', { class: 'btn small', type: 'button', onclick: () => { me.nom = R.genererNom(me); me.nomManuel = false; saveMe(true); rerender(); } }, 'Autre nom') : null)),
      h('div', {}, h('label', { for: 'c-joueur', class: 'lab' }, 'Joueur'),
        h('input', { id: 'c-joueur', class: 'field', maxlength: 40, value: me.joueur || '', onchange: e => { me.joueur = e.target.value.trim(); pref.set('pseudo', me.joueur); saveMe(); } }))),
  );

  const firstOpen = d.stageDone.findIndex(x => !x);
  const steps = R.STEPS.map((step, i) => {
    const locked = (firstOpen !== -1 && i > firstOpen) || (d.mortEnfant && i > 1);
    return h('section', { class: 'card step' + (locked ? ' locked' : '') },
      h('h2', {}, h('span', { class: 'step-n mono', text: i + 1 }), step.titre),
      h('p', { class: 'muted', text: locked ? (d.mortEnfant ? 'La vie s\'est arrêtée avant cette étape.' : 'Se débloque quand l\'étape précédente est entièrement tirée.') : step.aide }),
      locked ? null : contexteEtape(step, d),
      locked ? null : h('ul', { class: 'slots' }, step.slots.filter(slot => !slot.when || slot.when(d)).map(slot => {
        const r = me.rolls[slot.key];
        const ctxMod = slot.ecole ? d.ecoleMod : slot.ctx ? d.ctx[slot.ctx]?.malus || 0 : 0;
        const mod = [slot.niv && d.nivMod ? h('span', { class: 'tag', text: `${R.fmtMod(d.nivMod)} niveau de vie` }) : null,
          ctxMod ? h('span', { class: 'tag', title: slot.ecole ? 'Pays, époque et contexte (guerre, révolution…)' : d.ctx[slot.ctx]?.txt, text: `${R.fmtMod(ctxMod)} ${slot.ecole ? 'pays et époque' : 'contexte du pays'}` }) : null];
        const canJoker = r && !fige && !slot.event && !slot.noJoker && !me.rerollUsed && !me.pendingReroll && !d.mortEnfant;
        return h('li', { class: 'slot' },
          h('span', { class: 'slot-lab' }, slot.lab, h('span', { class: 'muted mono', text: ' ' + slot.dice })),
          r ? h('span', { class: 'slot-res' }, chips(r.dice || [r.v]), mod, h('strong', { text: describeSlot(slot.key, d) || '' }))
            : h('span', { class: 'slot-res' }, mod, diceControl(slot.dice, res => setRoll(slot, res), { label: 'Lancer ' + slot.dice })),
          canJoker ? h('button', { class: 'btn ghost small', type: 'button', title: 'Une seule relance pendant toute la création (pas sur les événements)', onclick: () => {
            delete me.rolls[slot.key]; me.pendingReroll = slot.key; rerender();
          } }, 'Relancer (joker)') : null,
          !r && me.pendingReroll === slot.key ? h('span', { class: 'tag', text: 'joker' }) : null,
          r && slot.event && d.events[slot.key]?.choix ? h('span', {},
            h('label', { class: 'sr', for: 'ev-' + slot.key }, 'Caractéristique choisie'),
            h('select', { id: 'ev-' + slot.key, class: 'field', disabled: fige || !!me.evChoix?.[slot.key], onchange: e => { (me.evChoix ||= {})[slot.key] = e.target.value; saveMe(true); rerender(); } },
              h('option', { value: '' }, '+1 à…'), R.CARACS.map(c => h('option', { value: c.k, selected: me.evChoix?.[slot.key] === c.k }, c.k)))) : null,
        );
      })),
      !locked && step.id === 'naissance' && d.origine?.choix ? h('div', {},
        h('label', { for: 'c-choix', class: 'lab' }, 'Bonus du niveau de vie : +1 au choix'),
        h('select', { id: 'c-choix', class: 'field', disabled: fige || !!(me.origineChoix && d.origine.choix.includes(me.origineChoix)), onchange: e => { me.origineChoix = e.target.value; saveMe(true); rerender(); } },
          h('option', { value: '' }, 'Choisir…'), d.origine.choix.map(k => h('option', { value: k, selected: me.origineChoix === k }, k)))) : null,
      !locked && step.id === 'adulte' && d.pretComps ? compsBlock() : null,
    );
  });

  function compsBlock() {
    const deja = c => c === d.metier?.comp || (me.compsInnees || []).includes(c);
    const possibles = R.competencesPossibles(me, d).filter(x => !deja(x.nom));
    const fermees = possibles.filter(x => !x.ok);
    const compsFigees = fige || me.rolls.metier != null || !!me.metierId;
    return h('div', { class: 'comps' },
    h('h3', {}, 'Compétences'),
    h('p', { class: 'muted', text: `Choisissez 3 compétences, en plus de celles acquises dans l'enfance${(me.compsInnees || []).length ? ' (' + me.compsInnees.join(', ') + ')' : ''} et de celle que donnera votre métier. Chacune ajoute +3 au jet quand elle s'applique. Elles orientent le métier tiré ensuite : un métier qui les utilise devient bien plus probable. ${compsFigees ? 'Le métier est tiré : ces choix sont définitifs.' : 'Une fois le métier tiré, elles ne changent plus.'}` }),
    h('div', { class: 'comp-grid' }, possibles.filter(x => x.ok || me.comps.includes(x.nom)).map(x => {
      const c = x.nom, on = me.comps.includes(c);
      return h('label', { class: 'check' + (on ? ' on' : ''), title: `${x.carac} ${x.min}${x.parDon ? ', ouverte par votre don' : ''}` },
        h('input', { type: 'checkbox', checked: on, disabled: compsFigees || (!on && me.comps.length >= 3), onchange: e => {
          me.comps = e.target.checked ? [...me.comps, c] : me.comps.filter(x => x !== c);
          saveMe(true); rerender();
        } }), c, h('span', { class: 'muted mono', text: ' ' + x.carac + (x.parDon ? ' · don' : '') }));
    })),
    h('p', { class: 'muted', text: `${me.comps.length} / 3 choisies` }),
    fermees.length ? h('details', {}, h('summary', { class: 'muted', text: `${fermees.length} compétences hors de portée pour cette fiche` }),
      h('p', { class: 'muted', text: fermees.map(x => `${x.nom} (${x.raison})`).join(' · ') })) : null,
  ); }

  const finish = h('section', { class: 'card' },
    me.done ? sheetLive(me, d) : h('div', {},
      h('h2', {}, 'Vie adulte'),
      h('p', { class: 'muted', text: d.complet ? 'Votre personnage a 18 ans. Validez pour calculer ses jauges et commencer sa vie adulte. Attention : après validation, la fiche ne se modifie plus à la main, elle évolue seule avec le jeu.' : d.mortEnfant ? 'Ce personnage n\'a pas survécu à la petite enfance. Vous pouvez en créer un autre.' : `Étape en cours : ${R.STEPS[Math.max(0, d.stageDone.findIndex(x => !x))]?.titre || 'compétences et choix'}. Il reste des jets ou des choix à faire.` }),
      h('button', { class: 'btn primary', type: 'button', disabled: !d.complet, onclick: () => {
        me.done = true; me.jauges = R.jaugesInitiales(d); me.salaire = d.salaire; me.age = R.AGE_DEPART; me.revenuJour ??= d.revenuJour; me.annee ??= S.party?.annee; if (d.job && !me.metierHist) me.metierHist = [{ age: R.AGE_DEPART, id: d.job.id }]; me.meilleurRevenu = Math.max(me.meilleurRevenu || 0, d.revenuJour || 0); me.proches ||= []; me.reputation ??= 0;
        noterParcours(me, `Entrée dans la vie adulte${d.job ? ' : ' + d.metier.lab : d.enEtudes ? ' : études (' + d.etudes + ')' : ''}`);
        if (d.job) V.verifierReve(me, R.derive(me));
        saveMe(true); rerender();
        toast('Fiche validée : elle évolue maintenant toute seule au fil du jeu.');
      } }, 'Valider mon personnage')));

  const creation = fige ? h('details', { class: 'card' }, h('summary', {}, 'Tirages de la création (consultation)'), steps) : steps;
  return h('div', { class: 'perso' + (fige ? ' fige' : '') }, ident, summaryCard(me, d), me.mort ? null : finish, fige ? lifeCard(me, d) : null, creation);
}

// Nouveau métier : revenu recalculé, meilleur revenu et historique mis à jour.
function changerMetier(me, job, age) {
  me.metierId = job.id;
  const d = R.derive(me);
  me.revenuJour = d.revenuJour ?? me.revenuJour;
  me.meilleurRevenu = Math.max(me.meilleurRevenu || 0, me.revenuJour || 0);
  (me.metierHist ||= []).push({ age: age ?? R.AGE_DEPART, id: job.id });
}

// ---------- La fiche évolue seule : effets du jeu ----------
const CLES_VIE = ['jauges', 'revenuJour', 'meilleurRevenu', 'metierId', 'metierHist', 'proches', 'reputation', 'reveAccompli', 'reveProgres', 'caracVie', 'blessures', 'bonusEmploi', 'urgence', 'parcours', 'compsInnees'];
const photo = me => JSON.parse(JSON.stringify(Object.fromEntries(CLES_VIE.map(k => [k, me[k] ?? null]))));
function retour(me, p) { for (const k of CLES_VIE) { if (p[k] == null) delete me[k]; else me[k] = p[k]; } }
function noterParcours(me, txt) { (me.parcours ||= []).push({ age: me.age ?? R.AGE_DEPART, txt }); }
// Applique des effets à la fiche, vérifie le rêve et la santé. Renvoie les lignes à afficher.
function vivre(me, fx, { echelle = 1, cause = '', parcours = false } = {}) {
  const d = R.derive(me);
  const lignes = V.appliquer(me, fx, {
    d, age: me.age ?? R.AGE_DEPART, echelle, cause,
    pnj: () => V.nomPnj(me, d, S.party),
    changerMetier: job => changerMetier(me, job, me.age),
    ajouterCompetence: () => {
      const l = R.competencesPossibles(me, d).filter(x => x.ok && !d.competences.includes(x.nom));
      if (!l.length) return null;
      const c = l[Math.floor(Math.random() * l.length)].nom;
      me.compsInnees = [...(me.compsInnees || []), c];
      return c;
    },
  });
  const reve = V.verifierReve(me, R.derive(me));
  if (reve) lignes.push(`Rêve accompli ${reve} !`);
  if (me.jauges.sante <= 0 && !me.urgence && !me.mort) { me.urgence = { dd: 10, cause: cause || 'Santé à zéro' }; lignes.push('Santé à zéro : hospitalisation d\'urgence'); }
  if (cause && (parcours === 'toujours' || (parcours && lignes.length))) noterParcours(me, `${cause.split(' :')[0]}${lignes.length ? ' (' + lignes.join(', ') + ')' : ''}`);
  return lignes;
}
const lignesEffets = l => (l?.length ? h('p', { class: 'effets' }, h('strong', { text: 'Sur la fiche : ' }), l.join(' · ')) : null);

// Effets qui modifient la fiche au moment du jet : parents, proches, compétences, décès précoce.
function applySideEffects(me, slot) {
  const d = R.derive(me);
  me.proches ||= [];
  if (d.stageDone[0] && !me.parentsAjoutes) {
    me.proches.push({ nom: 'Mère', type: 'famille', lien: 3 }, { nom: 'Père', type: 'famille', lien: 3 });
    me.parentsAjoutes = true;
  }
  if (slot.key === 'survieEnfant' && d.mortEnfant) {
    const age = Math.random() < 0.75 ? 0 : 1 + Math.floor(Math.random() * 4); // environ les trois quarts des décès avant 5 ans ont lieu la première année (UNICEF)
    V.enregistrerMort(me, d, S.party, 'enfance', { age, jet: `Survie jusqu'à 5 ans : 1d100 (${me.rolls.survieEnfant.v}), mort à ${d.seuilSurvie} ou moins pour une famille « ${d.origine.court.toLowerCase()} »${S.party?.annee ? ' née en ' + S.party.annee : ''}.` });
  }
  if ((slot.key === 'metierEnfance' || slot.key === 'metierAdo') && d.travailPrecoce) me.compsInnees = [...new Set([...(me.compsInnees || []), 'Débrouille'])];
  const eff = slot.event ? d.events[slot.key] : (slot.key === 'horsEcole' || slot.key === 'horsEcoleAdo') ? d.voieHE : null;
  if (!eff) return;
  if (eff.proche) me.proches.push({ ...eff.proche });
  if (eff.comp) me.compsInnees = [...new Set([...(me.compsInnees || []), eff.comp])];
  const parents = me.proches.filter(p => p.nom === 'Mère' || p.nom === 'Père');
  if (eff.lienParent) parents.forEach(p => { p.lien = Math.max(0, Math.min(5, p.lien + eff.lienParent)); });
  if (eff.perteParent && parents.length) me.proches.splice(me.proches.indexOf(parents[Math.floor(Math.random() * parents.length)]), 1);
  me.comps = (me.comps || []).filter(c => !(me.compsInnees || []).includes(c));
}

// Ce qui se passe dans le pays pendant l'étape : guerre, révolution, famine… et la richesse du pays à l'époque.
function contexteEtape(step, d) {
  if (!d.lieu?.pays || S.party?.annee == null) return null;
  if (step.id === 'naissance') {
    const g = d.ctx.revNaissance;
    return g !== d.lieu.pays.rev ? h('p', { class: 'effets', text: `En ${S.party.annee}, ${d.lieu.pays.nom} est un pays à ${R.MONDE.GROUPES_REVENU[g]} (aujourd'hui : ${R.MONDE.GROUPES_REVENU[d.lieu.pays.rev]}) : le niveau de vie se tire sur la table de l'époque.` }) : null;
  }
  const cle = { petite: 'petite', enfance: 'enfance', ado: 'ado', adulte: 'jeune' }[step.id];
  const tr = d.ctx[cle];
  const l = [];
  if (tr?.txt) l.push(`Dans le pays : ${tr.txt}.${step.id === 'adulte' ? (d.voieCtx && !d.horsEcole ? ` Après la maturité, ${R.fmtMod(d.voieCtx)} au jet de haute école${d.voieCtx <= -20 ? ' : les universités sont fermées' : ''}.` : '')
    : tr.malus ? ` ${R.fmtMod(tr.malus)} aux événements${step.id === 'enfance' ? ' et à la scolarité' : step.id === 'ado' ? ' et aux études' : ''} ; les événements « sans histoire » sont remplacés par ce que vit le pays.` : ''}`);
  if (step.id === 'enfance' && d.ctx.ecoleEpoque) l.push(`Époque : ${R.fmtMod(d.ctx.ecoleEpoque)} à la scolarité (l'école n'est pas encore pour tous).`);
  if (step.id === 'petite' && d.ctx.survieMult > 1) l.push(`Époque : la mortalité infantile est bien plus forte qu'aujourd'hui.`);
  if (d.horsEcole && (step.id === 'adulte' || (step.id === 'enfance' && d.horsEcole.etape === 'enfance') || (step.id === 'ado' && d.horsEcole.etape === 'ado')))
    l.push(`Hors de l'école dès ${d.horsEcole.age} ans (${d.horsEcole.cause}) : plus aucune étude possible. ${step.id === 'adulte' ? 'Seuls les métiers sans diplôme sont accessibles.' : 'Le d20 choisit la voie parmi celles possibles dans ce pays, à cette époque.'}`);
  return l.length ? h('p', { class: 'effets', text: l.join(' ') }) : null;
}

function describeSlot(key, d, me = S.me) {
  if (key in R.NAISSANCE) return d.naissance[key] || (me?.rolls?.[key] && R.PREALABLE[key] ? 'tirez d\'abord ' + R.PREALABLE[key] : '');
  if (R.CARACS.some(c => c.k === key)) return d.caracs[key] != null ? `${d.caracs[key]} (${R.fmtMod(d.mods[key])})` : '';
  switch (key) {
    case 'epargne': return d.epargne != null ? euros(d.epargne) : 'tirez d\'abord le niveau de vie';
    case 'age': return d.age ? d.age + ' ans' : '';
    case 'famille': return d.famille || '';
    case 'etudes': return d.lyceeIdx != null ? `${R.ETUDES[d.lyceeIdx]} (score ${d.etudesScore}, dont ${R.fmtMod(d.etudesBonus)} milieu, parcours et contexte ; CFC dès 6, maturité dès 11)` : '';
    case 'voie': return d.voie ? `${d.voie.lab} (score ${d.voieScore}, dont ${R.fmtMod(d.voieMod)})` : '';
    case 'metier': return d.metier ? `${d.metier.lab} (${d.metier.famille})` : '';
    case 'travailEnfance': return d.travailEnfant == null ? '' : `${d.travailEnfant ? 'Doit travailler' : 'Reste un enfant'} (${d.seuilEnfance} ou moins ; facteurs : ${d.precEnfance.join(', ')})`;
    case 'travailAdo': return d.travailAdoOk == null ? '' : `${d.travailAdoOk ? 'Doit travailler' : 'Pas de travail'} (${d.seuilAdo} ou moins ; facteurs : ${d.precAdo.join(', ')})`;
    case 'metierEnfance': case 'metierAdo': return d.travailPrecoce ? `${d.travailPrecoce.lab}, dès ${d.travailPrecoce.age} ans (études −${d.travailEnfant ? 4 : 2}, compétence Débrouille)` : '';
    case 'qualite': return d.qualite || '';
    case 'defaut': return d.defaut || '';
    case 'reve': return d.reve || '';
    case 'survieEnfant': return d.mortEnfant == null ? 'tirez d\'abord le niveau de vie' : `${d.mortEnfant ? 'Décès dans la petite enfance' : 'Survit'} (mort à ${d.seuilSurvie} ou moins)`;
    case 'scolarite': return d.scolarite ? d.scolarite.txt + (d.scolarite.sortie ? ' : plus d\'études possibles' : '') : '';
    case 'horsEcole': case 'horsEcoleAdo': return d.voieHE ? `${d.voieHE.lab} (score ${d.voieScore} parmi ${d.voiesPossibles.length} voies possibles ici)` : '';
    case 'evPetite': case 'evEnfance': case 'evAdo': return d.events[key] ? d.events[key].txt + (d.events[key].ctx ? ` (${d.events[key].ctx})` : '') + (key === 'evAdo' && d.horsEcole?.etape === 'ado' ? ` · quitte l'école à ${d.horsEcole.age} ans, plus d'études possibles${d.horsEcole.voieForcee ? ' (' + d.voieHE?.lab.toLowerCase() + ')' : ''}` : '') : '';
    default: return d.apparence?.[key] || '';
  }
}

function summaryCard(me, d) {
  return h('section', { class: 'card sheet' },
    h('p', { class: 'eyebrow', text: 'Fiche' }),
    h('h2', { text: me.nom || 'Personnage sans nom' }),
    h('p', { class: 'muted', text: [S.party?.annee && 'né' + (d.naissance?.sexe === 'Femme' ? 'e' : '') + ' en ' + S.party.annee, R.generation(S.party?.annee)?.nom, d.age && d.age + ' ans', d.famille, d.enEtudes ? 'étudiant' + (d.naissance?.sexe === 'Femme' ? 'e' : '') + ` (jusqu'à ${d.finEtudes} ans)` : d.metier?.lab, d.travailPrecoce && 'travaille depuis ' + d.travailPrecoce.age + ' ans', d.horsEcole && 'hors de l\'école dès ' + d.horsEcole.age + ' ans', d.voieHE && !d.voieHE.travail && d.voieHE.lab.split(' :')[0].toLowerCase(), d.etudes].filter(Boolean).join(' · ') || 'Lancez les dés ci-dessous pour donner vie à votre personnage.' }),
    h('div', { class: 'caracs' }, R.CARACS.map(c => h('div', { class: 'carac' },
      h('span', { class: 'carac-k', text: c.k }), h('span', { class: 'carac-mod mono', text: d.caracs[c.k] != null ? R.fmtMod(d.mods[c.k]) : '–' }),
      h('span', { class: 'muted mono', text: d.caracs[c.k] ?? '' })))),
    h('dl', { class: 'facts' },
      fact('Naissance', [d.naissance.sexe, d.naissance.pays ? d.naissance.pays + ' (' + d.naissance.region + ')' : d.naissance.region, d.naissance.niveau].filter(Boolean).join(' · ')),
      fact('Nationalité', d.naissance.nationalite),
      fact('Corps et esprit', [d.naissance.neuro && d.naissance.neuro !== 'Aucune' ? d.naissance.neuro + ' (' + R.NEURO_EFFETS[d.naissance.neuro] + ')' : null, d.naissance.don && d.naissance.don !== 'Aucun don particulier' ? 'Don : ' + d.naissance.don + ' (' + R.DON_EFFET.toLowerCase() + ')' : null].filter(Boolean).join(' · ')),
      fact('Famille', [d.naissance.religion && 'Religion : ' + d.naissance.religion.toLowerCase()].filter(Boolean).join(' · ')),
      fact('Niveau de vie', d.origine ? d.origine.court + (d.bonusTexte ? ' (' + d.bonusTexte + ')' : '') : null),
      fact('Apparence', Object.values(d.apparence).filter(Boolean).join(', ')),
      fact('Revenu', me.done ? `${R.chf((me.revenuJour || 0) * 30)} par mois (${R.chf(me.revenuJour || 0)} par jour)` : d.salaire != null ? `${euros(d.salaire)} par mois (${R.chf(d.revenuJour)} par jour)` : null),
      fact('Compétences', d.competences.join(', ')),
      fact('Qualité / défaut', [d.qualite, d.defaut].filter(Boolean).join(' / ')),
      fact('Rêve', d.reve)),
  );
}
const fact = (k, v) => v ? [h('dt', { text: k }), h('dd', { text: v })] : null;

function sheetLive(me, d) {
  const J = me.jauges;
  const base = { sante: 10 + (d.mods.FOR || 0), moral: 10 + (d.mods.SFR || 0) };
  const row = (k, lab, max) => h('div', { class: 'jauge' },
    h('span', { class: 'lab', text: lab }),
    h('strong', { class: 'mono', text: J[k] + (max ? ' / ' + max : base[k] ? ' / ' + base[k] : '') }),
    J[k] === 0 && k !== 'etincelle' ? h('span', { class: 'badge out-echec', text: ZERO[k] }) : null);
  return h('div', {},
    h('h2', {}, 'Jauges'),
    h('div', { class: 'jauges' },
      row('sante', 'Santé'), row('moral', 'Moral'), row('temps', 'Temps libre (créneaux / sem.)'), row('etincelle', 'Étincelle', 5),
      h('div', { class: 'jauge' }, h('span', { class: 'lab', text: 'Patrimoine' }), h('strong', { class: 'mono', text: euros(J.argent) }),
        J.argent < 0 ? h('span', { class: 'badge out-echec', text: 'Dettes : -1d6 Moral à la fin du chapitre' }) : null)),
    h('p', { class: 'muted', text: 'Les jauges bougent toutes seules : issue des situations (réduite de moitié en réponse prudente, doublée en audacieuse), critiques, événements et fin de chapitre.' }));
}

// Jet de survie quand la Santé tombe à zéro.
function urgenceBlock(me) {
  const d = R.derive(me);
  const forMod = d.mods.FOR || 0;
  const u = me.urgence;
  return [h('p', { class: 'eyebrow', text: `${me.age ?? R.AGE_DEPART} ans · urgence` }),
    h('h2', { class: 'scene-title', text: 'Hospitalisation d\'urgence' }),
    h('p', { class: 'scene-text', text: `La Santé est tombée à zéro (${u.cause.split(' :')[0]}). Le corps lâche : il faut survivre avant toute autre chose.` }),
    h('div', { class: 'roll-row' },
      h('span', { class: 'muted', text: `1d20 ${R.fmtMod(forMod)} (Forme) contre DD ${u.dd}. Un 1 naturel est fatal, un 20 sauve toujours.` }),
      diceControl('1d20', async res => {
        const nat = res.total, tot = nat + forMod, ok = nat === 20 || (nat !== 1 && tot >= u.dd);
        if (ok) { me.jauges.sante = 1; noterParcours(me, `Hospitalisation d'urgence, survit (${u.cause.split(' :')[0]})`); delete me.urgence; }
        else { V.enregistrerMort(me, d, S.party, 'sante', { jet: `Jet de survie : 1d20 (${nat}) ${R.fmtMod(forMod)} Forme = ${tot} contre DD ${u.dd}.` }); delete me.urgence; }
        saveMe(true); renderScene(); renderTab();
        await log(ok ? { kind: 'survie', dice: res.dice, text: `survit à l'hospitalisation (${tot} contre DD ${u.dd}).`, manual: res.manual }
          : { kind: 'deces', dice: res.dice, text: `meurt à ${me.mort.age} ans : ${me.mort.cause.toLowerCase()}. Note de vie : ${R.noteDeVie(me).total} / 100.`, manual: res.manual });
      }, { label: 'Lancer le jet de survie' }))];
}

// Fin de chapitre, sur la table : événement, jets de survie dès 50 ans, puis passage au chapitre suivant.
function bilanChapitre(me) {
  const d = R.derive(me);
  const niveau = d.origine?.court;
  const avant = me.age ?? R.AGE_DEPART;
  const ans = R.dureeChapitre(S.party?.longueur, avant);
  const finChapitre = async () => {
    const gain = R.epargneChapitre(me.revenuJour || 0, ans);
    me.age = avant + ans;
    me.jauges.argent += gain;
    const notes = [`+${euros(gain)} épargnés`];
    if (me.jauges.argent < 0) { const m = 1 + Math.floor(Math.random() * 6); me.jauges.moral = Math.max(0, me.jauges.moral - m); notes.push(`dettes : −${m} Moral`); }
    // Le temps répare un peu : +1 Santé et +1 Moral, sans dépasser le niveau de départ.
    const base = { sante: 10 + (d.mods.FOR || 0), moral: 10 + (d.mods.SFR || 0) };
    for (const k of ['sante', 'moral']) if (me.jauges[k] < base[k] && me.jauges[k] > 0) me.jauges[k] += 1;
    delete me.evChap; delete me.evChapEffets; me.sitCount = 0; delete me.situation; delete me.sitMax; S.sitRoll = null; S.sitPhoto = null; delete me.serieCrit;
    const ctrl = R.controlesSurvie(avant, me.age);
    if (ctrl.length) me.survie = { ages: ctrl, depuis: avant };
    const reve = V.verifierReve(me, R.derive(me));
    if (reve) notes.push(`rêve accompli ${reve}`);
    noterParcours(me, `Chapitre ${avant}–${me.age} ans terminé (${notes.join(', ')})`);
    saveMe(true); renderScene(); renderTab();
    await log({ kind: 'chapitre', text: `${me.nom || 'Le personnage'} passe à ${me.age} ans et met ${euros(gain)} de côté.` });
  };
  const ageCtrl = me.survie?.ages?.[0];
  const ddCtrl = ageCtrl != null ? R.survieDD(ageCtrl, niveau) : null;
  const survie = me.survie && ageCtrl != null ? h('div', { class: 'result out-prix' },
    h('div', { class: 'result-num mono', text: ddCtrl }),
    h('div', {}, h('strong', { text: `Jet de survie à ${ageCtrl} ans` + (me.survie.ages.length > 1 ? ` (encore ${me.survie.ages.length - 1} ensuite)` : '') }),
      h('p', { text: `1d20 ${R.fmtMod(d.mods.FOR)} (Forme) contre DD ${ddCtrl}. Un 1 naturel est fatal, un 20 sauve toujours.` }),
      diceControl('1d20', async res => {
        const nat = res.total, tot = nat + d.mods.FOR;
        const vit = nat === 20 || (nat !== 1 && tot >= ddCtrl);
        const prev = Math.max(me.survie.depuis, ageCtrl - 5);
        if (vit) { me.survie.ages.shift(); if (!me.survie.ages.length) delete me.survie; }
        else {
          const age = prev + 1 + Math.floor(Math.random() * (ageCtrl - prev));
          V.enregistrerMort(me, d, S.party, 'vieillesse', { age, jet: `Contrôle de survie des ${ageCtrl} ans : 1d20 (${nat}) ${R.fmtMod(d.mods.FOR)} Forme = ${tot} contre DD ${ddCtrl}${nat === 1 ? ', un 1 naturel est fatal' : ''}.` });
          delete me.survie;
        }
        saveMe(true); renderScene(); renderTab();
        await log(vit ? { kind: 'survie', dice: res.dice, text: `survit à ${ageCtrl} ans (${tot} contre DD ${ddCtrl}).`, manual: res.manual }
          : { kind: 'deces', dice: res.dice, text: `meurt à ${me.mort.age} ans : ${me.mort.cause.toLowerCase()}. Note de vie : ${R.noteDeVie(me).total} / 100.`, manual: res.manual });
      }, { label: 'Lancer le jet de survie' }))) : null;
  return h('div', { class: 'bilan' },
    h('h3', { text: 'Fin du chapitre' }),
    h('p', { class: 'muted', text: `À la fin, l'âge passe de ${avant} à ${avant + ans} ans, ${Math.round(R.TAUX_EPARGNE * 100)} % du revenu s'ajoute au patrimoine et, dès 50 ans, un jet de survie a lieu tous les 5 ans.` }),
    me.evChap ? [h('p', {}, h('strong', { text: 'Événement du chapitre : ' }), me.evChap), lignesEffets(me.evChapEffets)]
      : h('div', { class: 'roll-row' }, diceControl('1d20', res => {
          const n = res.total;
          me.evChap = R.EVENEMENTS[n];
          let effets = [];
          const dd = R.derive(me);
          if (n === 1 && (dd.enEtudes || !dd.job || dd.job.id === 'chomage')) effets = [];
          else if (n === 19) {
            const ev = dd.job && !dd.enEtudes ? R.MET.evolution({ sit: { dom: 'Travail', id: 'augmentation' }, out: 'chance', niveau: 'mesuree', kept: 20, job: dd.job, f: R.facteursMetier(me, dd, me.age) }) : null;
            if (ev) { const av = dd.metier?.lab; changerMetier(me, ev.job, me.age); effets = [`Promotion : ${av} → ${R.derive(me).metier?.lab}`]; const rv = V.verifierReve(me, R.derive(me)); if (rv) effets.push(`Rêve accompli ${rv} !`); }
          } else effets = vivre(me, V.lireEffets(V.EFFETS_EVENEMENT[n]), { cause: me.evChap });
          me.evChapEffets = effets;
          if (effets.length) noterParcours(me, `${me.evChap.split(' :')[0]} (${effets.join(', ')})`);
          saveMe(true); renderScene(); renderTab();
          log({ kind: 'event', pour: me.nom || '', dice: res.dice, res: me.evChap, manual: res.manual });
        }, { label: 'Tirer l\'événement du chapitre (1d20)' })),
    survie,
    h('button', { class: 'btn primary', type: 'button', disabled: !!me.survie || !me.evChap || !!me.urgence, onclick: finChapitre }, `Terminer le chapitre (+${ans} ans)`));
}

// ---------- Ma vie : consultation seule ----------
function noteBlock(me) {
  const n = R.noteDeVie(me);
  const axe = (lab, v, max = 25) => h('div', { class: 'axe' }, h('span', { class: 'lab', text: lab }),
    h('span', { class: 'bar', 'aria-hidden': 'true' }, h('span', { style: `width:${Math.round(100 * v / max)}%` })),
    h('strong', { class: 'mono', text: `${v} / ${max}` }));
  return h('div', { class: 'note' },
    h('div', { class: 'note-total' }, h('span', { class: 'mono', text: n.total }), h('span', { class: 'muted', text: '/ 100' })),
    h('div', { class: 'axes' }, axe('Carrière', n.carriere), axe('Argent', n.argent), axe('Famille', n.famille), axe('Vie sociale', n.social), axe('Rêve accompli', n.reve, 5)));
}
const nomProche = p => (p.nom === 'Mère' ? 'Mère' : p.nom === 'Père' ? 'Père' : p.nom || 'Proche');
function prochesBlock(me) {
  const l = me.proches || [];
  if (!l.length) return h('p', { class: 'muted', text: 'Aucun proche pour le moment.' });
  return h('ul', { class: 'proches-lus' }, l.map(p => h('li', {},
    h('strong', { text: nomProche(p) }), h('span', { class: 'muted', text: ` · ${p.role || (p.type === 'famille' ? 'famille' : 'ami ou collègue')}` }),
    p.decede != null ? h('span', { class: 'tag', text: `décédé à vos ${p.decede} ans` }) : h('span', { class: 'mono', text: ` · lien ${+p.lien || 0} / 5` }))));
}
function parcoursBlock(me, max = 15) {
  const l = (me.parcours || []).slice(-max);
  return l.length ? h('ol', { class: 'parcours' }, l.map(x => h('li', {}, h('span', { class: 'mono muted', text: x.age + ' ans · ' }), x.txt))) : h('p', { class: 'muted', text: 'Le parcours se remplira au fil du jeu.' });
}
function reveTexte(me, d) {
  if (!d.reve) return '?';
  const r = me.reveAccompli;
  if (r) return `${d.reve} : accompli${typeof r === 'object' ? ` à ${r.age} ans, ${r.comment}` : ''}`;
  const metiers = R.MET.REVE_METIERS[d.reve];
  return `${d.reve} : pas encore${metiers?.length ? ` (les métiers ${metiers.map(id => R.MET.emploi(id)?.nom.toLowerCase()).filter(Boolean).join(', ')} en rapprochent)` : ''}${me.reveProgres ? ', un premier pas est fait' : ''}`;
}

function lifeCard(me, d) {
  const niveau = d.origine?.court;
  const e = d.naissance.sexe === 'Femme' ? 'e' : '';
  if (me.mort) {
    const m = me.mort;
    return h('section', { class: 'card life mort' }, h('p', { class: 'eyebrow', text: 'Bilan de vie' }),
      h('h2', { text: `${me.nom || 'Le personnage'} est mort${e} à ${m.age === 0 ? 'moins d\'un an' : m.age + ' ans'}` }),
      h('p', { class: 'muted', text: `${m.lieu || d.naissance.pays || ''} · né${e} dans une famille « ${(niveau || '?').toLowerCase()} »${d.metier && m.source !== 'enfance' ? ' · dernier métier : ' + d.metier.lab.toLowerCase() : ''}` }),
      h('h3', { text: 'Cause du décès' }),
      h('p', {}, h('strong', { text: m.cause || 'Inconnue' })),
      m.recit ? h('p', { text: m.recit }) : null,
      m.jet ? h('p', { class: 'muted mono', text: m.jet }) : null,
      m.facteurs?.length ? [h('h3', { text: 'Ce qui a pesé' }), h('ul', { class: 'facteurs' }, m.facteurs.map(f => h('li', { text: f })))] : null,
      m.source !== 'enfance' ? [
        h('h3', { text: 'Sa vie en bref' }),
        h('dl', { class: 'facts' },
          fact('Meilleur revenu', `${R.chf(me.meilleurRevenu || 0)} par jour`),
          fact('Patrimoine laissé', euros(me.jauges?.argent)),
          fact('Rêve', reveTexte(me, d)),
          fact('Proches en vie', (me.proches || []).filter(p => p.decede == null && (+p.lien || 0) > 0).map(nomProche).join(', ') || 'personne')),
        h('h3', { text: 'Parcours' }), parcoursBlock(me, 30)] : null,
      h('h3', { text: 'Note de réussite dans la société mondialisée' }),
      noteBlock(me));
  }
  const ans = R.dureeChapitre(S.party?.longueur, me.age ?? R.AGE_DEPART);
  return h('section', { class: 'card life' },
    h('p', { class: 'eyebrow', text: 'Ma vie' }),
    h('h2', { text: `${me.age ?? R.AGE_DEPART} ans` + (S.party?.annee ? ` · en ${R.anneeA(S.party.annee, me.age ?? R.AGE_DEPART)}` : '') }),
    h('p', { class: 'muted', text: `Partie ${(R.LONGUEURS[S.party?.longueur] || R.LONGUEURS.normale).lab.toLowerCase()} : le premier chapitre adulte va de 18 à 25 ans, puis chaque chapitre dure ${R.dureeChapitre(S.party?.longueur, 30)} ans. Chapitre en cours : ${ans} ans. Les situations, la fin de chapitre et les jets de survie se jouent dans l'onglet Table.` }),
    h('dl', { class: 'facts' },
      fact('Métier', d.enEtudes ? `Études (${d.etudes}) jusqu'à ${d.finEtudes} ans` : d.metier?.lab || 'Sans emploi'),
      fact('Revenu', `${R.chf(me.revenuJour || 0)} par jour (meilleur : ${R.chf(me.meilleurRevenu || 0)})`),
      fact('Réputation', `${me.reputation || 0} / 5`),
      fact('Rêve', reveTexte(me, d)),
      fact('Caractéristiques changées par la vie', Object.entries(me.caracVie || {}).filter(([, v]) => v).map(([k, v]) => `${k} ${R.fmtMod(v)}`).join(', '))),
    h('h3', { text: 'Proches' }),
    prochesBlock(me),
    h('h3', { text: 'Parcours' }),
    parcoursBlock(me),
    h('h3', { text: 'Note si la vie s\'arrêtait aujourd\'hui' }),
    noteBlock(me));
}

const ZERO = { sante: 'Hospitalisation', moral: 'Coup de blues', temps: 'Renoncer à une activité' };

// ---------- Joueurs ----------
function playersTab() {
  if (!S.chars.length) return h('p', { class: 'muted card', text: 'Aucun joueur n\'a encore commencé sa fiche. Partagez le lien d\'invitation.' });
  return h('div', { class: 'players' }, S.chars.map(({ uid: id, data }) => {
    const d = R.derive(data);
    const J = data.jauges;
    return h('article', { class: 'card sheet' },
      h('p', { class: 'eyebrow', text: (data.joueur || 'Joueur') + (id === S.uid ? ' · vous' : '') }),
      h('h2', { text: data.nom || 'Personnage sans nom' }),
      h('p', { class: 'muted', text: [d.naissance.sexe, d.age && d.age + ' ans', d.naissance.pays || d.naissance.region, d.origine?.court, d.metier?.lab, d.reve && 'rêve : ' + d.reve.toLowerCase()].filter(Boolean).join(' · ') }),
      data.notes ? h('p', { text: data.notes }) : null,
      h('div', { class: 'caracs' }, R.CARACS.map(c => h('div', { class: 'carac' },
        h('span', { class: 'carac-k', text: c.k }), h('span', { class: 'carac-mod mono', text: d.caracs[c.k] != null ? R.fmtMod(d.mods[c.k]) : '–' })))),
      data.done ? h('p', { class: 'jline' }, h('strong', { text: `Note de vie ${R.noteDeVie(data).total} / 100` }), data.mort ? ` · décédé${d.naissance.sexe === 'Femme' ? 'e' : ''} à ${data.mort.age} ans${data.mort.cause ? ' (' + data.mort.cause.toLowerCase() + ')' : ''}` : ` · ${data.age ?? R.AGE_DEPART} ans`) : null,
      J ? h('p', { class: 'mono jline', text: `Santé ${J.sante} · Moral ${J.moral} · ${euros(J.argent)} · Temps ${J.temps} · Étincelle ${J.etincelle}` }) : h('p', { class: 'muted', text: 'Fiche en cours de création' }),
    );
  }));
}

// ---------- Partie : réglages communs et aide de jeu (pas de meneur) ----------
function partieTab() {
  const solo = !!S.party.solo;
  return h('div', { class: 'mj' },
    h('section', { class: 'card' }, h('h2', {}, 'Année de naissance'),
      h('p', { class: 'mono', style: 'font-size:2rem;font-weight:700;margin:.25rem 0', text: S.party.annee ?? '…' }),
      R.generation(S.party.annee) ? h('p', { class: 'jline' }, h('strong', { text: R.generation(S.party.annee).nom }), h('span', { class: 'muted', text: ` · nés entre ${R.generation(S.party.annee).de} et ${R.generation(S.party.annee).a}` })) : null,
      h('p', { class: 'muted', text: solo
        ? `Tirée automatiquement à la création de la partie, entre ${R.ANNEE_MIN} et ${R.anneeMax()}. Partie solo : cette année n'appartient qu'à votre personnage.`
        : `Tirée automatiquement à la création de la partie, entre ${R.ANNEE_MIN} et ${R.anneeMax()}. Tous les personnages de la partie naissent cette année-là.` }),
      h('p', { class: 'muted', text: 'Générations selon le Pew Research Center (Alpha et Bêta : McCrindle). Ces étiquettes viennent des États-Unis et de l\'Occident.' })),
    h('section', { class: 'card' }, h('h2', {}, 'Longueur de la partie'),
      h('p', { class: 'muted', text: solo ? 'Elle s\'applique dès le prochain chapitre.' : 'N\'importe quel joueur peut la changer, d\'un commun accord. Elle s\'applique dès le prochain chapitre.' }),
      h('div', { class: 'dd-grid' }, Object.entries(R.LONGUEURS).map(([k, L]) => {
        const on = (S.party.longueur || 'normale') === k;
        return h('button', { type: 'button', class: 'dd-btn' + (on ? ' on' : ''), 'aria-pressed': String(on), onclick: async () => { await S.store.updateParty(S.code, { longueur: k }); toast(`Partie ${L.lab.toLowerCase()} : chapitres de ${L.ans} ans.`); } },
          h('strong', { text: L.lab }), h('span', { text: `18–25 ans, puis ${L.ans} ans · ${SC.situationsMax(1, k)} à ${SC.situationsMax(10, k)} situations` }));
      }))),
    solo ? h('section', { class: 'card' }, h('h2', {}, 'Un tour de jeu en solo'),
      h('ol', { class: 'tour' },
        h('li', { text: 'Lancez le d20 de situation (onglet Table). Un résultat moyen donne une situation du quotidien et laisse place à d\'autres ; un résultat extrême (1 à 3 ou 18 à 20) donne une épreuve ou une grande chance, et raccourcit le chapitre.' }),
        h('li', { text: 'Lisez la scène et choisissez une réponse : prudente, mesurée ou audacieuse.' }),
        h('li', { text: 'Lancez le d20. Sur un 1 ou un 20, tirez la conséquence critique du domaine (1d20). Une réponse audacieuse rend critiques le 2 et le 19 aussi.' }),
        h('li', { text: 'Racontez-vous le résultat : la fiche se met à jour toute seule (jauges, proches, revenu, métier, rêve).' }),
        h('li', { text: 'Après vos situations, tirez l\'événement du chapitre puis terminez le chapitre, sur la même page.' })))
    : h('section', { class: 'card' }, h('h2', {}, 'Un tour de jeu sans meneur'),
      h('ol', { class: 'tour' },
        h('li', { text: 'Chaque joueur lance le d20 de situation (onglet Table). Un résultat moyen donne une situation du quotidien et laisse place à d\'autres ; un résultat extrême (1 à 3 ou 18 à 20) donne une épreuve ou une grande chance, et raccourcit le chapitre.' }),
        h('li', { text: 'Le joueur à sa gauche lit la scène et joue les autres personnages ; le joueur choisit une réponse : prudente, mesurée ou audacieuse.' }),
        h('li', { text: 'Il lance le d20. Sur un 1 ou un 20, il tire la conséquence critique du domaine (1d20). Une réponse audacieuse rend critiques le 2 et le 19 aussi.' }),
        h('li', { text: 'Le joueur à gauche raconte le résultat ; la fiche se met à jour toute seule (jauges, proches, revenu, métier, rêve).' }),
        h('li', { text: 'Quand chacun a joué ses situations, chacun tire l\'événement du chapitre puis termine le chapitre.' }))),
    h('section', { class: 'card' }, h('h2', {}, 'Difficultés de référence'),
      h('p', { class: 'muted', text: solo ? 'Pour une action hors situation, choisissez honnêtement la difficulté.' : 'Pour une action hors situation, la table décide ensemble de la difficulté.' }),
      h('div', { class: 'dd-grid' }, R.DIFFICULTES.map(x => h('div', { class: 'dd-btn' }, h('strong', { class: 'mono', text: x.dd }), h('span', { text: x.lab }))))),
  );
}

// ---------- Démarrage ----------
(async function boot() {
  S.store = await openStore();
  window.addEventListener('hashchange', route);
  route();
})();
