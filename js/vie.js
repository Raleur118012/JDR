// La vie qui avance toute seule : effets des situations, des critiques et des événements sur la fiche,
// rêve accompli, et récit détaillé de la mort. La fiche du personnage n'est plus modifiable à la main
// une fois la vie adulte commencée : tout passe par ce module.
import * as R from './rules.js';
import * as SC from './scenes.js';

const MET = R.MET;
const de = (n, rnd) => 1 + Math.floor(rnd() * n);
function lancer(expr, rnd) {
  const m = /^(\d*)d(\d+)$/.exec(expr);
  if (!m) return parseInt(expr, 10) || 0;
  let t = 0;
  for (let i = 0; i < (+m[1] || 1); i++) t += de(+m[2], rnd);
  return t;
}
const nombre = x => parseFloat(String(x).replace(',', '.'));
const JAUGES = { 'Santé': 'sante', Moral: 'moral', Temps: 'temps', 'Étincelle': 'etincelle', 'créneaux de temps libre': 'temps', 'créneau de temps libre': 'temps' };

// ---------- Lecture des effets écrits dans les tables ----------
// Renvoie une liste d'effets structurés. Les effets « pendant ce temps », « par chapitre » ou « tant que »
// sont lus comme un coup unique : la fiche garde une trace simple et lisible.
export function lireEffets(texte, signeDefaut = -1) {
  const t = String(texte || '').replace(/−/g, '-').replace(/ /g, ' ');
  const fx = [];
  let m;
  const reArgent = /([+-])\s?(\d*d\d+|\d+)(?:\s?×\s?(\d+))?\s?(?:j|jours) de revenu/g;
  while ((m = reArgent.exec(t))) fx.push({ k: 'argent', signe: m[1] === '-' ? -1 : 1, expr: m[2], mult: +(m[3] || 1) });
  // Montant sans signe (« retenue de 1d6 × 5 j de revenu ») : une perte sur un échec, un gain sur une réussite.
  const reMontant = /(?<![+-]\s?)\b(\d*d\d+)(?:\s?×\s?(\d+))?\s?(?:j|jours) de revenu/g;
  while ((m = reMontant.exec(t))) fx.push({ k: 'argent', signe: signeDefaut, expr: m[1], mult: +(m[2] || 1) });
  const reJauge = /([+-])\s?(\d*d\d+|\d+) (Santé|Moral|Temps|Étincelle|créneaux? de temps libre)/g;
  while ((m = reJauge.exec(t))) fx.push({ k: 'jauge', jauge: JAUGES[m[3]], signe: m[1] === '-' ? -1 : 1, expr: m[2] });
  const reCarac = /([+-])(\d) (FOR|ADR|ESP|INT|CHA|SFR)\b([^,;)]*)/g;
  while ((m = reCarac.exec(t))) if (!/tant que|pendant|jusqu/.test(m[4])) fx.push({ k: 'carac', carac: m[3], v: (m[1] === '-' ? -1 : 1) * +m[2] });
  if (/[Rr]evenu à 0(?! pendant)|[Rr]evenu × 0\b|sans revenu/.test(t)) fx.push({ k: 'chomage' });
  else if ((m = /[Rr]evenu(?: du foyer)? × (\d+(?:,\d+)?)/.exec(t))) fx.push({ k: 'revenu', mult: nombre(m[1]) });
  else if (/[Rr]evenu divisé par 2(?! pendant)/.test(t)) fx.push({ k: 'revenu', mult: 0.5 });
  else if ((m = /[Rr]evenu \+ (\d+) %/.exec(t))) fx.push({ k: 'revenu', mult: 1 + m[1] / 100 });
  if (/[ÉéEe]pargne à 0|comptes vidés/.test(t)) fx.push({ k: 'epargne', mult: 0 });
  else if (/[ÉéEe]pargne divisée par 2|moitié de l'épargne/.test(t)) fx.push({ k: 'epargne', mult: 0.5 });
  else if (/[ÉéEe]pargne doublée/.test(t)) fx.push({ k: 'epargne', mult: 2 });
  else if ((m = /[ÉéEe]pargne × (\d+)/.exec(t))) fx.push({ k: 'epargne', mult: +m[1] });
  else if ((m = /[ÉéEe]pargne \+ (\d+) %/.exec(t))) fx.push({ k: 'epargne', mult: 1 + m[1] / 100 });
  if (/[Dd]ette effacée/.test(t)) fx.push({ k: 'dette' });
  if (/[Gg]uérison complète|[Rr]émission/.test(t)) fx.push({ k: 'soin' });
  if ((m = /\+(\d) compétence/.exec(t))) fx.push({ k: 'competence', n: +m[1] });
  if ((m = /réputation à (\d)/.exec(t))) fx.push({ k: 'reputation', set: +m[1] });
  else if ((m = /réputation ([+-]\d)/.exec(t))) fx.push({ k: 'reputation', v: +m[1] });
  // Proches
  if (/tous les liens à 5|liens à 5/.test(t)) fx.push({ k: 'liens', qui: 'tous', set: 5 });
  else if (/liens à 1(?!\d)/.test(t) && !/familiaux à 1/.test(t)) fx.push({ k: 'liens', qui: 'tous', set: 1 });
  if (/liens familiaux à 1/.test(t)) fx.push({ k: 'liens', qui: 'famille', set: 1 });
  if ((m = /(?:tous les )?liens familiaux ([+-]\d)|([+-]\d) liens avec toute la famille/.exec(t))) fx.push({ k: 'liens', qui: 'famille', v: +(m[1] || m[2]) });
  if ((m = /tous les liens ([+-]\d)|([+-]\d) lien avec tous les proches|([+-]\d) lien avec tous/.exec(t))) fx.push({ k: 'liens', qui: 'tous', v: +(m[1] || m[2] || m[3]) });
  else if ((m = /(\d) liens tombent à 0/.exec(t))) fx.push({ k: 'liens', qui: 'un', n: +m[1], set: 0 });
  else if (/lien à 0/.test(t)) fx.push({ k: 'liens', qui: 'un', set: 0 });
  else if (/lien à 1\b/.test(t)) fx.push({ k: 'liens', qui: 'un', set: 1 });
  else if ((m = /un lien perdu revient à (\d)/.exec(t))) fx.push({ k: 'liens', qui: 'perdu', set: +m[1] });
  else if ((m = /([+-]\d) liens? avec (?:un proche|ce proche)|([+-]\d) liens?\b(?! avec tou)|lien ([+-]\d)/.exec(t))) fx.push({ k: 'liens', qui: 'un', v: +(m[1] || m[2] || m[3]) });
  if (/[Cc]oup de foudre/.test(t)) fx.push({ k: 'proche', type: 'famille', lien: 4, quoi: 'partenaire' });
  else if ((m = /\+1 proche(?: (famille))? \(lien (\d)\)|\+1 proche à lien (\d)|nouveau proche avec un lien de (\d)|un proche à lien (\d)/.exec(t))) {
    fx.push({ k: 'proche', type: m[1] || /famille|amour|[Nn]aissance/.test(t) ? 'famille' : 'social', lien: +(m[2] || m[3] || m[4] || m[5]), quoi: /[Nn]aissance|adoption/.test(t) ? 'enfant' : /amour/.test(t) ? 'partenaire' : 'ami' });
  }
  if (/retirez-le|meurt brutalement/.test(t)) fx.push({ k: 'deces-proche' });
  if (/[Rr]êve réalisé/.test(t)) fx.push({ k: 'reve' });
  // Qui est visé quand un seul lien change : un ami ou un collègue, ou quelqu'un de la famille.
  const pref = /ami|collègue|copain|voisin/i.test(t) ? 'social' : /enfant|famille|parent|partenaire|divorce|garde/i.test(t) ? 'famille' : null;
  if (pref) fx.forEach(f => { if (f.k === 'liens' && f.qui === 'un') f.pref = pref; });
  return fx;
}

// ---------- Application à la fiche ----------
// ctx : { rnd, d (derive), echelle (0,5 / 1 / 2), age, pnj(sexe) }. Renvoie des lignes lisibles.
export function appliquer(me, fx, ctx) {
  const rnd = ctx.rnd || Math.random;
  const ech = ctx.echelle ?? 1;
  const J = me.jauges;
  const lignes = [];
  const proches = (me.proches ||= []);
  const vivants = () => proches.filter(p => (+p.lien || 0) > 0);
  const pick = l => l[Math.floor(rnd() * l.length)];
  const nomP = p => (p.nom === 'Mère' ? 'votre mère' : p.nom === 'Père' ? 'votre père' : p.nom);
  const echelle = n => (n === 0 ? 0 : Math.sign(n) * Math.max(1, Math.round(Math.abs(n) * ech)));
  for (const f of fx) {
    switch (f.k) {
      case 'argent': {
        const base = Math.max(1, me.revenuJour || 1);
        const n = echelle(f.signe * lancer(f.expr, rnd) * f.mult);
        const x = Math.round(n * base);
        J.argent += x;
        lignes.push(`Argent ${x >= 0 ? '+' : '−'}${R.chf(Math.abs(x))} (${Math.abs(n)} jours de revenu)`);
        break;
      }
      case 'jauge': {
        const n = echelle(f.signe * lancer(f.expr, rnd));
        const avant = J[f.jauge] ?? 0;
        J[f.jauge] = Math.max(0, f.jauge === 'etincelle' ? Math.min(5, avant + n) : avant + n);
        const lab = { sante: 'Santé', moral: 'Moral', temps: 'Temps libre', etincelle: 'Étincelle' }[f.jauge];
        const reel = J[f.jauge] - avant;
        if (reel) lignes.push(`${lab} ${reel >= 0 ? '+' : '−'}${Math.abs(reel)} (${avant} → ${J[f.jauge]})`);
        else lignes.push(`${lab} déjà ${n < 0 ? 'à zéro' : 'au maximum'}`);
        if (f.jauge === 'sante' && n < 0) (me.blessures ||= []).push({ age: ctx.age, txt: ctx.cause || 'blessure', n: -n });
        break;
      }
      case 'carac':
        (me.caracVie ||= {})[f.carac] = (me.caracVie[f.carac] || 0) + f.v;
        lignes.push(`${f.carac} ${R.fmtMod(f.v)} définitif`);
        break;
      case 'chomage':
        if (me.metierId !== 'chomage') { ctx.changerMetier?.(MET.CHOMAGE); lignes.push('Perte de l\'emploi : sans revenu'); }
        break;
      case 'revenu': {
        const avant = me.revenuJour || 0;
        me.revenuJour = Math.round(avant * f.mult * 10) / 10;
        me.meilleurRevenu = Math.max(me.meilleurRevenu || 0, me.revenuJour);
        lignes.push(`Revenu ${R.chf(avant)} → ${R.chf(me.revenuJour)} par jour`);
        break;
      }
      case 'epargne': {
        const avant = J.argent;
        J.argent = Math.round(J.argent > 0 ? J.argent * f.mult : J.argent);
        lignes.push(`Patrimoine ${R.chf(avant)} → ${R.chf(J.argent)}`);
        break;
      }
      case 'dette':
        if (J.argent < 0) { lignes.push(`Dette de ${R.chf(-J.argent)} effacée`); J.argent = 0; }
        break;
      case 'soin': {
        const max = 10 + (ctx.d?.mods?.FOR || 0);
        if (J.sante < max) { lignes.push(`Santé ${J.sante} → ${max}`); J.sante = max; }
        break;
      }
      case 'competence': {
        const c = ctx.ajouterCompetence?.();
        if (c) lignes.push(`Nouvelle compétence : ${c}`);
        break;
      }
      case 'reputation': {
        const avant = me.reputation || 0;
        me.reputation = Math.max(0, Math.min(5, f.set != null ? f.set : avant + echelle(f.v)));
        lignes.push(`Réputation ${avant} → ${me.reputation}`);
        break;
      }
      case 'liens': {
        let cibles = f.qui === 'tous' ? vivants() : f.qui === 'famille' ? vivants().filter(p => p.type === 'famille')
          : f.qui === 'perdu' ? proches.filter(p => (+p.lien || 0) === 0).slice(0, 1) : [];
        if (f.qui === 'un') { const tous = vivants(); const l = f.pref && tous.some(p => p.type === f.pref) ? tous.filter(p => p.type === f.pref) : [...tous]; for (let i = 0; i < (f.n || 1) && l.length; i++) cibles.push(l.splice(Math.floor(rnd() * l.length), 1)[0]); }
        for (const p of cibles) {
          const avant = +p.lien || 0;
          p.lien = Math.max(0, Math.min(5, f.set != null ? f.set : avant + echelle(f.v)));
          if (p.lien !== avant) lignes.push(`Lien avec ${nomP(p)} ${avant} → ${p.lien}`);
        }
        break;
      }
      case 'proche': {
        const quoi = f.quoi === 'enfant' ? 'Enfant' : f.quoi === 'partenaire' ? 'Partenaire' : f.type === 'famille' ? 'Famille' : 'Ami';
        const nom = ctx.pnj ? ctx.pnj() : quoi;
        proches.push({ nom, type: f.type, lien: f.lien, role: quoi.toLowerCase(), depuis: ctx.age });
        lignes.push(`Nouveau proche : ${nom} (${quoi.toLowerCase()}, lien ${f.lien})`);
        break;
      }
      case 'deces-proche': {
        const l = vivants();
        if (!l.length) break;
        const p = pick(l);
        p.lien = 0; p.decede = ctx.age;
        lignes.push(`Décès de ${nomP(p)}`);
        break;
      }
      case 'reve':
        if (!me.reveAccompli) { me.reveAccompli = { age: ctx.age, comment: ctx.cause || 'un coup du destin' }; lignes.push('Rêve accompli'); }
        break;
    }
  }
  return lignes;
}

// ---------- Effets ordinaires d'une situation (hors critiques) ----------
// Par domaine et par issue. La réponse prudente divise par deux, l'audacieuse double.
const ISSUES = {
  Travail: { nette: '+2 Moral, +1d6 × 3 j de revenu', reussite: '+1 Moral', prix: '-1 Moral, -1 Temps', echec: '-2 Moral' },
  Argent: { nette: '+1d6 × 5 j de revenu', reussite: '+1d6 × 2 j de revenu', prix: '-1d6 × 2 j de revenu', echec: '-1d6 × 5 j de revenu, -1 Moral' },
  'Santé': { nette: '+2 Santé, +1 Moral', reussite: '+1 Santé', prix: '-1 Santé', echec: '-1d6 Santé, -1 Moral' },
  Relations: { nette: '+1 lien, +2 Moral', reussite: '+1 lien, +1 Moral', prix: '-1 Moral', echec: '-1 lien, -2 Moral' },
  'Démarches': { nette: '+1 Moral, +1d6 j de revenu', reussite: '+1 Moral', prix: '-1d6 j de revenu', echec: '-1d6 × 2 j de revenu, -1 Moral' },
};
// Ce qui change en plus selon la situation précise.
const OK = ['chance', 'nette', 'reussite'];
function propres(sit, out, niveau) {
  const ok = OK.includes(out);
  switch (sit.id) {
    case 'augmentation': return ok ? (niveau === 'audacieuse' ? 'revenu + 20 %' : niveau === 'prudente' ? '+1d6 × 5 j de revenu' : 'revenu + 10 %') : '';
    case 'rencontre': return ok ? `+1 proche à lien ${out === 'nette' || niveau === 'audacieuse' ? 4 : 3} (amour)` : '';
    case 'parent': return out !== 'echec' ? 'Naissance : +1 proche famille (lien 5)' : '';
    case 'grandparent': return ok ? '+1 lien avec toute la famille' : '';
    case 'ami': return ok ? '+1 lien' : '';
    case 'reconcil': return ok ? 'Réconciliation : un lien perdu revient à 3' : '';
    case 'couple': return out === 'echec' ? '-2 liens avec ce proche' : '';
    case 'deuil': return 'un proche meurt brutalement';
    case 'maladie': case 'bilan': case 'chronique': case 'rechute': return out === 'echec' ? '-1d6 Santé' : '';
    case 'accident': return out === 'echec' ? '-2d6 Santé' : out === 'prix' ? '-1d6 Santé' : '';
    case 'placement': return out === 'nette' ? '+1d6 × 20 j de revenu' : out === 'echec' ? '-1d6 × 20 j de revenu' : '';
    case 'heritage': return ok ? '+1d6 × 30 j de revenu' : '';
    case 'famine': case 'guerre': case 'exode': return out === 'echec' ? '-1d6 Santé, -1d6 Moral' : '';
    case 'coup': return ok ? (niveau === 'prudente' ? '' : '+1d6 × 10 j de revenu') : out === 'echec' && niveau !== 'prudente' ? '-1d6 Santé, réputation -1, -1d6 × 10 j de revenu' : '';
    case 'soulevement': return ok && niveau !== 'prudente' ? 'réputation +1' : out === 'echec' ? '-1d6 Santé' : '';
    case 'policePolitique': return out === 'echec' ? '-1d6 Santé, -2 Moral' : '';
    case 'criseLocale': return out === 'echec' ? 'épargne divisée par 2' : '';
    default: return '';
  }
}
export function effetsSituation(sit, out, niveau) {
  if (out === 'chance' || out === 'galere') return []; // les critiques passent par leurs tables
  const base = ISSUES[sit.dom]?.[out] || '';
  return lireEffets([base, propres(sit, out, niveau)].filter(Boolean).join(', '));
}
export const echelleReponse = niveau => (niveau === 'prudente' ? 0.5 : niveau === 'audacieuse' ? 2 : 1);

// Événements de fin de chapitre (rules.EVENEMENTS, index 1 à 20) : effets lisibles par la fiche.
export const EFFETS_EVENEMENT = [null,
  'revenu à 0', '-2 Temps, -1d6 × 3 j de revenu', '-1d6 × 5 j de revenu', '-1d6 × 12 j de revenu', '-1 lien, -2 Moral', '-2 Santé',
  '-1d6 × 3 j de revenu', '-1 Moral', '', '', '', '', '-1d6 j de revenu, +1 Moral', '', '+1 proche (lien 2)',
  '+1d6 × 3 j de revenu', '+1 Étincelle, +1 Moral', '+1 proche (lien 2)', 'promotion', '+1d6 × 30 j de revenu'];

// ---------- Rêve accompli ----------
// Vérifié après chaque changement : métier exercé, argent, famille, réputation, âge.
export function verifierReve(me, d) {
  if (me.reveAccompli || !d.reve) return null;
  const metiers = MET.REVE_PAR_METIER[d.reve];
  const job = me.metierId;
  const proches = me.proches || [];
  const distincts = new Set((me.metierHist || []).map(x => x.id).filter(id => id && id !== 'chomage'));
  let comment = null;
  if (metiers?.includes(job)) comment = `en devenant ${d.metier?.lab?.toLowerCase() || 'ce qu\'il fallait'}`;
  else switch (d.reve) {
    case 'Changer de métier': if (distincts.size >= 2) comment = 'en changeant de métier'; break;
    case 'Devenir riche': if ((me.jauges?.argent || 0) >= 1e6 || (me.meilleurRevenu || 0) >= 300) comment = 'en faisant fortune'; break;
    case 'Devenir propriétaire': if ((me.jauges?.argent || 0) >= Math.max(20000, (me.revenuJour || 0) * 365 * 3)) comment = 'en achetant son logement'; break;
    case 'Fonder une famille': if (proches.some(p => p.role === 'enfant')) comment = 'avec la naissance d\'un enfant'; break;
    case 'Trouver le grand amour': if (proches.some(p => p.role === 'partenaire' && p.lien >= 5)) comment = 'en trouvant le grand amour'; break;
    case 'Devenir célèbre': if ((me.reputation || 0) >= 5) comment = 'en devenant célèbre'; break;
    case 'Laisser une trace : que son nom reste': if ((me.reputation || 0) >= 4) comment = 'en laissant un nom'; break;
    case 'Décrocher un diplôme prestigieux': if ((d.etudesIdx ?? 0) >= 4) comment = 'en obtenant un master'; break;
    case 'Sortir sa famille de la pauvreté': if (d.origine && (me.revenuJour || 0) >= d.origine.base * 2.5 && d.origine.court !== 'Aisé') comment = 'en gagnant bien plus que ses parents'; break;
    case 'Une retraite paisible au bord de la mer': if ((me.age || 0) >= 65 && (me.jauges?.argent || 0) > 0) comment = 'en prenant sa retraite au calme'; break;
  }
  if (!comment) return null;
  me.reveAccompli = { age: me.age, comment };
  return comment;
}
// Une réussite dans la situation « Une occasion liée à votre rêve » fait avancer le rêve ; deux pas le réalisent.
export function avancerReve(me, out, niveau) {
  if (me.reveAccompli || !OK.includes(out)) return null;
  me.reveProgres = (me.reveProgres || 0) + (out === 'chance' ? 2 : out === 'nette' || niveau === 'audacieuse' ? 2 : 1);
  if (me.reveProgres >= 2) { me.reveAccompli = { age: me.age, comment: 'en saisissant l\'occasion qui se présentait' }; return 'accompli'; }
  return 'progres';
}

// ---------- Mort : causes détaillées ----------
// Causes de décès des adultes, pondérées par groupe de revenu du pays (ordres de grandeur OMS, Global Health Estimates 2019).
const C = (k, lab, w, txt, o = {}) => ({ k, lab, w, txt, ...o });
const CAUSES_ADULTE = [
  C('infarctus', 'Infarctus du myocarde (cardiopathie ischémique)', { F: 10, II: 16, IS: 18, E: 16 }, 'Le cœur lâche : une artère coronaire se bouche, le muscle cardiaque manque d\'oxygène.', { fragile: 'FOR' }),
  C('avc', 'Accident vasculaire cérébral', { F: 8, II: 12, IS: 14, E: 7 }, 'Un vaisseau du cerveau se bouche ou se rompt ; la paralysie gagne en quelques minutes.'),
  C('bpco', 'Bronchopneumopathie chronique obstructive', { F: 4, II: 6, IS: 7, E: 5 }, 'Des années de fumée (cigarette, fourneau, pollution) ont usé les poumons ; le souffle finit par manquer.'),
  C('poumon', 'Cancer du poumon', { F: 1, II: 3, IS: 5, E: 6 }, 'Une tumeur découverte trop tard, qui s\'est déjà propagée.', { de: 1930 }),
  C('cancer', 'Cancer (côlon, sein, prostate, foie ou estomac)', { F: 4, II: 7, IS: 10, E: 14 }, 'Un cancer qui progresse malgré les traitements disponibles à cette époque et dans ce pays.'),
  C('demence', 'Maladie d\'Alzheimer ou autre démence', { F: 1, II: 3, IS: 4, E: 10 }, 'La mémoire s\'efface peu à peu, puis le corps suit ; la fin arrive après des années de dépendance.', { min: 70 }),
  C('diabete', 'Complications du diabète', { F: 3, II: 5, IS: 5, E: 3 }, 'Le diabète, mal soigné ou découvert tard, abîme les reins, le cœur et les vaisseaux.'),
  C('rein', 'Insuffisance rénale', { F: 2, II: 3, IS: 3, E: 3 }, 'Les reins cessent de filtrer le sang ; sans dialyse accessible, l\'issue est rapide.'),
  C('pneumonie', 'Pneumonie', { F: 9, II: 6, IS: 4, E: 5 }, 'Une infection des poumons qui s\'aggrave en quelques jours sur un organisme affaibli.'),
  C('diarrhee', 'Maladie diarrhéique (eau contaminée)', { F: 6, II: 3, IS: 0.5, E: 0.1 }, 'Une eau contaminée, une déshydratation que personne n\'a pu enrayer à temps.'),
  C('tuberculose', 'Tuberculose', { F: 5, II: 3, IS: 1, E: 0.1 }, 'Une toux qui dure des mois, un traitement trop long, trop cher ou interrompu.'),
  C('paludisme', 'Paludisme', { F: 5, II: 1, IS: 0.2, E: 0 }, 'Une piqûre de moustique, des accès de fièvre, puis la forme grave.', { regions: ['Afrique', 'Asie', 'Océanie', 'Amériques'] }),
  C('sida', 'Sida (VIH)', { F: 4, II: 1.5, IS: 0.5, E: 0.1 }, 'Le virus a détruit les défenses du corps ; une infection banale devient mortelle.', { de: 1982, a: 2030 }),
  C('route', 'Accident de la route', { F: 2, II: 2, IS: 1.5, E: 0.7 }, 'Une route, un instant d\'inattention ou la faute d\'un autre conducteur.', { de: 1910 }),
  C('chute', 'Chute à domicile', { F: 0.5, II: 1, IS: 2, E: 3 }, 'Une chute dans l\'escalier ou la salle de bain, une fracture du col du fémur, puis les complications.', { min: 70 }),
  C('covid', 'COVID-19', { F: 3, II: 4, IS: 5, E: 5 }, 'Le virus de la pandémie atteint les poumons ; l\'hôpital est saturé.', { de: 2020, a: 2022 }),
  C('grippe', 'Grippe espagnole', { F: 30, II: 30, IS: 30, E: 30 }, 'La pandémie de grippe de 1918 emporte les malades en quelques jours.', { de: 1918, a: 1920 }),
];
// Moins de 5 ans (UNICEF/OMS : prématurité, asphyxie, pneumonie, diarrhée, paludisme, malnutrition, rougeole).
const CAUSES_ENFANT = [
  C('premature', 'Complications d\'une naissance prématurée', { F: 18, II: 18, IS: 18, E: 18 }, 'Né trop tôt, le bébé n\'a pas eu accès à une couveuse ni aux soins dont il avait besoin.', { ageMax: 0 }),
  C('asphyxie', 'Asphyxie à la naissance', { F: 12, II: 11, IS: 9, E: 6 }, 'L\'accouchement se passe mal, sans sage-femme formée ni secours à proximité.', { ageMax: 0 }),
  C('pneumonie', 'Pneumonie', { F: 15, II: 14, IS: 10, E: 8 }, 'Une infection respiratoire que des antibiotiques auraient pu soigner.'),
  C('diarrhee', 'Diarrhée et déshydratation', { F: 10, II: 9, IS: 4, E: 1 }, 'L\'eau du puits ou du robinet n\'était pas potable ; quelques jours suffisent.'),
  C('paludisme', 'Paludisme', { F: 10, II: 2, IS: 0.3, E: 0 }, 'Une fièvre qui monte, une forme grave sans traitement à temps.', { regions: ['Afrique', 'Asie', 'Océanie', 'Amériques'] }),
  C('malnutrition', 'Malnutrition', { F: 8, II: 5, IS: 1, E: 0.2 }, 'Trop peu à manger, trop longtemps : le corps n\'a plus de défenses.'),
  C('rougeole', 'Rougeole', { F: 4, II: 3, IS: 1, E: 0.3 }, 'L\'épidémie passe dans le quartier ; l\'enfant n\'était pas vacciné.', { a: 2030 }),
  C('malformation', 'Malformation congénitale', { F: 6, II: 7, IS: 10, E: 14 }, 'Une malformation du cœur ou d\'un autre organe, présente dès la naissance.'),
  C('accident', 'Accident (noyade, chute, brûlure)', { F: 4, II: 4, IS: 4, E: 4 }, 'Un instant sans surveillance : la rivière, le feu de cuisine ou une fenêtre ouverte.', { ageMin: 1 }),
];
function tirerCause(liste, { rev, region, annee, age }, rnd) {
  const l = liste.filter(c => (c.min == null || age >= c.min) && (c.ageMax == null || age <= c.ageMax) && (c.ageMin == null || age >= c.ageMin)
    && (!c.regions || c.regions.includes(region)) && (c.de == null || (annee ?? 2000) >= c.de) && (c.a == null || (annee ?? 2000) <= c.a))
    .map(c => {
      let w = c.w[rev] ?? 1;
      const infect = ['pneumonie', 'diarrhee', 'tuberculose', 'paludisme', 'rougeole', 'malnutrition'].includes(c.k);
      if (annee != null && annee < 1950 && infect) w *= 2.5;
      if (annee != null && annee < 1950 && ['cancer', 'demence', 'diabete', 'malformation'].includes(c.k)) w *= 0.5;
      return { c, w };
    }).filter(x => x.w > 0);
  let x = rnd() * l.reduce((a, b) => a + b.w, 0);
  for (const e of l) if ((x -= e.w) < 0) return e.c;
  return l[l.length - 1].c;
}

// Ce qui a pesé dans la mort : tout ce que la fiche sait du personnage.
function facteurs(me, d, age, source) {
  const f = [];
  const niv = d.origine?.court;
  const rev = d.lieu?.pays?.rev;
  if (niv === 'Extrême pauvreté') f.push('Né' + (d.naissance?.sexe === 'Femme' ? 'e' : '') + ' dans l\'extrême pauvreté : soins rares, alimentation pauvre, travail physique dès le plus jeune âge.');
  if (rev === 'F') f.push(`Pays à faible revenu (${d.lieu.pays.nom}) : hôpitaux loin, médicaments chers.`);
  else if (rev === 'E' && source !== 'enfance') f.push(`Des soins de bonne qualité dans le pays (${d.lieu?.pays?.nom}), qui ont sans doute retardé l'échéance.`);
  if (source === 'enfance') return f;
  const forMod = d.mods?.FOR ?? 0;
  if (forMod <= -1) f.push(`Une constitution fragile (Forme ${d.caracs?.FOR}, ${R.fmtMod(forMod)}).`);
  if (forMod >= 2) f.push(`Une solide constitution (Forme ${d.caracs?.FOR}), qui n\'a pas suffi.`);
  const J = me.jauges || {};
  if ((J.sante ?? 10) <= 3) f.push(`Une santé déjà très entamée (Santé ${J.sante}).`);
  if ((J.moral ?? 10) <= 2) f.push(`Un moral au plus bas depuis longtemps (Moral ${J.moral}).`);
  if ((J.argent ?? 0) < 0) f.push('Des dettes qui empêchaient de bien se soigner.');
  const vus = new Set();
  const bl = (me.blessures || []).filter(b => b.n >= 3).map(b => `${b.txt.split(' :')[0].toLowerCase()} à ${b.age} ans`).filter(x => !vus.has(x) && vus.add(x)).slice(-4);
  if (bl.length) f.push('Antécédents de santé : ' + bl.join(', ') + '.');
  if (d.travailPrecoce) f.push(`A travaillé dès ${d.travailPrecoce.age} ans (${d.travailPrecoce.lab.toLowerCase()}).`);
  const job = d.metier?.lab;
  if (job && /Manœuvre|Maçon|Ouvri|Mine|Porteu|Pêcheu|Soldat|Pompier|Routi|routi/.test(job)) f.push(`Un métier usant ou dangereux : ${job.toLowerCase()}.`);
  return f;
}

// Construit me.mort avec la cause, le récit et les facteurs.
// source : 'enfance' | 'vieillesse' | 'critique' | 'sante'. info : { age, jet, critique, situation }.
export function enregistrerMort(me, d, party, source, info = {}, rnd = Math.random) {
  const age = info.age ?? me.age ?? R.AGE_DEPART;
  const annee = party?.annee ? party.annee + age : null;
  const pays = d.lieu?.pays?.nom || d.naissance?.region || 'son pays';
  const rev = d.lieu?.pays?.rev || 'II';
  const ctx = { rev, region: d.lieu?.region, annee, age };
  const e = d.naissance?.sexe === 'Femme' ? 'e' : '';
  let cause, recit;
  if (source === 'critique') {
    const t = R.critTexte(info.critique || '');
    cause = t.split(' :')[0];
    recit = `${t}.${info.situation ? ` C'est arrivé pendant « ${info.situation} ».` : ''}`;
  } else if (source === 'sante') {
    const dernier = (me.blessures || []).slice(-1)[0];
    cause = 'Défaillance de l\'organisme après une santé à bout';
    recit = `La jauge de Santé est tombée à zéro${dernier ? ` après « ${dernier.txt.split(' :')[0]} »` : ''} : l'hospitalisation d'urgence n'a pas suffi.`;
  } else {
    const c = tirerCause(source === 'enfance' ? CAUSES_ENFANT : CAUSES_ADULTE, ctx, rnd);
    cause = c.lab;
    recit = c.txt;
  }
  me.mort = {
    age, annee, source, cause, recit, pays,
    lieu: `${pays}${annee ? ', en ' + annee : ''}`,
    jet: info.jet || null,
    facteurs: facteurs(me, d, age, source),
    titre: source === 'enfance' ? `Mort${e} à ${age === 0 ? 'quelques mois' : age + ' an' + (age > 1 ? 's' : '')}` : `Mort${e} à ${age} ans`,
  };
  return me.mort;
}

// Nom d'un nouveau proche, tiré dans la culture du pays.
export function nomPnj(me, d, party) {
  try { const c = SC.contexte(me, d, party); return c.pnj(); } catch { return 'Un proche'; }
}
