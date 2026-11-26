// Règles de « Vies Ordinaires » v0.1 : tables et calculs, sans interface.

export const CARACS = [
  { k: 'FOR', nom: 'Forme' },
  { k: 'ADR', nom: 'Adresse' },
  { k: 'ESP', nom: 'Esprit' },
  { k: 'INT', nom: 'Intuition' },
  { k: 'CHA', nom: 'Charme' },
  { k: 'SFR', nom: 'Sang-froid' },
];
const TOUTES = CARACS.map(c => c.k);

export function modOf(total) {
  if (total <= 3) return -3;
  if (total <= 5) return -2;
  if (total <= 8) return -1;
  if (total <= 12) return 0;
  if (total <= 15) return 1;
  if (total <= 17) return 2;
  return 3;
}
export const fmtMod = m => (m >= 0 ? '+' : '') + m;

// ---------- Dés ----------
export function die(sides) {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return 1 + (a[0] % sides);
}
export function parseDice(spec) {
  const m = /^(\d+)d(\d+)$/.exec(spec);
  return { n: +m[1], s: +m[2] };
}
export function rollSpec(spec) {
  const { n, s } = parseDice(spec);
  const dice = Array.from({ length: n }, () => die(s));
  return { dice, total: dice.reduce((a, b) => a + b, 0) };
}
export function rangeOf(spec) {
  const { n, s } = parseDice(spec);
  return [n, n * s];
}

// ---------- Tables de création ----------
// Économie mondiale : tout l'argent est en dollars internationaux (PPA), l'unité de la Banque mondiale.
// Le niveau de vie de naissance (table N3) remplace l'ancienne origine sociale en euros.
export const NIVEAUX = {
  'Extrême pauvreté (moins de 3 $ / jour)': { court: 'Extrême pauvreté', base: 2, ep: 5, bonus: ['SFR'] },
  'Revenu modeste (3 à 30 $ / jour)': { court: 'Revenu modeste', base: 10, ep: 50, choix: ['FOR', 'INT'] },
  'Confortable (plus de 30 $ / jour)': { court: 'Confortable', base: 60, ep: 500, choix: ['ESP', 'CHA'] },
  'Aisé (les 5 % les plus riches)': { court: 'Aisé', base: 150, ep: 3000, bonus: ['CHA'] },
};
export const FAMILLE = [null, 'Célibataire', 'Célibataire', 'En couple récent', 'En couple installé',
  'En couple avec enfant(s)', 'Séparé(e) ou divorcé(e)'];

export const APPARENCE = {
  taille: { lab: 'Taille', dice: '1d6', t: [null, 'Petit', 'Moyen', 'Moyen', 'Grand', 'Grand', 'Très grand'] },
  silhouette: { lab: 'Silhouette', dice: '1d6', t: [null, 'Mince', 'Sportive', 'Moyenne', 'Moyenne', 'Ronde', 'Imposante'] },
  cheveux: { lab: 'Cheveux', dice: '1d8', t: [null, 'Rasés', 'Courts', 'Bouclés', 'Longs', 'Colorés', 'En bataille', 'Tressés', 'Dégarnis'] },
  style: { lab: 'Style', dice: '1d8', t: [null, 'Négligé', 'Sportswear', 'Classique', 'Tendance', 'Vintage', 'Professionnel', 'Alternatif', 'Très soigné'] },
  signe: { lab: 'Signe distinctif', dice: '1d10', t: [null, 'Tatouage', 'Lunettes', 'Cicatrice', 'Barbe ou maquillage marqué', 'Piercing', 'Voix grave ou aiguë', 'Rire contagieux', 'Tic de langage', 'Taches de rousseur', 'Toujours un accessoire fétiche'] },
};

export const ETUDES = ['Sans diplôme', 'CAP/BEP', 'Bac', 'Bac+2/3', 'Bac+5'];
export function etudesIndex(score) {
  if (score <= 5) return 0;
  if (score <= 10) return 1;
  if (score <= 14) return 2;
  if (score <= 18) return 3;
  return 4;
}

export const METIERS = [null,
  { lab: 'Sans emploi / en recherche', ex: 'Chômeur, étudiant, entre deux contrats', comp: 'Débrouille', mult: 0.3 },
  { lab: 'Commerce et vente', ex: 'Caissier, vendeur, commercial', comp: 'Négociation', mult: 0.9 },
  { lab: 'Restauration et hôtellerie', ex: 'Serveur, cuisinier, réceptionniste', comp: 'Cuisine', mult: 0.8 },
  { lab: 'Bâtiment et artisanat', ex: 'Maçon, électricien, boulanger', comp: 'Bricolage', mult: 1.0 },
  { lab: 'Transport et logistique', ex: 'Livreur, chauffeur, cariste', comp: 'Conduite', mult: 0.9 },
  { lab: 'Santé et social', ex: 'Aide-soignant, infirmier, éducateur', comp: 'Premiers secours', mult: 1.1 },
  { lab: 'Bureau et administration', ex: 'Assistant, comptable, RH', comp: 'Paperasse', mult: 1.1 },
  { lab: 'Numérique', ex: 'Développeur, graphiste, support', comp: 'Informatique', mult: 1.6 },
  { lab: 'Éducation et recherche', ex: 'Professeur, animateur, chercheur', comp: 'Pédagogie', mult: 1.2 },
  { lab: 'Fonction publique et sécurité', ex: 'Policier, pompier, agent municipal', comp: 'Sang-froid sous pression', mult: 1.2 },
  { lab: 'Arts, culture et médias', ex: 'Musicien, journaliste, influenceur', comp: 'Créativité', mult: 1.0 },
  { lab: 'Cadre ou indépendant', ex: 'Manager, avocat, chef d\'entreprise', comp: 'Leadership', mult: 2.2 },
];

export const COMPETENCES = ['Cuisine', 'Conduite', 'Informatique', 'Sport', 'Bricolage', 'Langue étrangère', 'Musique',
  'Réseaux sociaux', 'Jardinage', 'Bonne mémoire des noms', 'Premiers secours', 'Débrouille', 'Négociation',
  'Paperasse', 'Pédagogie', 'Créativité', 'Leadership'];

export const QUALITES = [null, 'Généreux', 'Patient', 'Drôle', 'Loyal', 'Organisé', 'Curieux', 'Courageux', 'Optimiste', 'Travailleur', 'Empathique'];
export const DEFAUTS = [null, 'Dépensier', 'Procrastinateur', 'Susceptible', 'Jaloux', 'Maniaque', 'Distrait', 'Têtu', 'Naïf', 'Accro au téléphone', 'Incapable de dire non'];
export const REVES = [null, 'Devenir propriétaire', 'Fonder une famille', 'Changer de métier', 'Faire le tour du monde', 'Devenir célèbre', 'Ouvrir son propre commerce'];

// ---------- Naissance : tables basées sur des probabilités réelles (sources dans les règles) ----------
// Chaque table : liste de [valeur maximale du dé, résultat]. Sur d100, 100 se lit « 00 ».
const pick = (table, n) => table.find(([max]) => n <= max)?.[1] ?? null;
export const NAISSANCE = {
  sexe: { lab: 'Sexe', dice: '1d20', t: [[10, 'Femme'], [20, 'Homme']] },
  region: { lab: 'Région de naissance', dice: '1d100', t: [[58, 'Asie'], [77, 'Afrique'], [90, 'Amériques'], [99, 'Europe'], [100, 'Océanie']] },
  niveau: { lab: 'Niveau de vie de la famille', dice: '1d20', t: [[2, 'Extrême pauvreté (moins de 3 $ / jour)'], [16, 'Revenu modeste (3 à 30 $ / jour)'], [19, 'Confortable (plus de 30 $ / jour)'], [20, 'Aisé (les 5 % les plus riches)']] },
  religion: { lab: 'Religion de la famille', dice: '1d100', t: [[29, 'Chrétienne'], [55, 'Musulmane'], [79, 'Sans religion'], [94, 'Hindoue'], [98, 'Bouddhiste'], [100, 'Autre (dont juive)']] },
  lateralite: { lab: 'Latéralité', dice: '1d20', t: [[2, 'Gaucher'], [20, 'Droitier']] },
  daltonisme: { lab: 'Daltonisme', dice: '1d100', special: 'daltonisme' },
  neuro: { lab: 'Particularité neurologique', dice: '1d100', t: [[1, 'Autisme'], [4, 'TDAH'], [100, 'Aucune']] },
  internet: { lab: 'Accès à Internet', dice: '1d20', t: [[15, 'Connecté'], [20, 'Hors ligne']] },
  don: { lab: 'Don inné (table de jeu)', dice: '1d20', t: [[14, 'Aucun don particulier'], [15, 'Oreille musicale'], [16, 'Mémoire visuelle'], [17, 'Endurance hors norme'], [18, 'Facilité pour les langues'], [19, 'Sens du contact'], [20, 'Deux dons au choix']] },
};
export const NEURO_EFFETS = {
  Autisme: 'Avantage sur une passion choisie, désavantage dans les situations sociales floues',
  TDAH: 'Avantage en situation d\'urgence, désavantage aux tâches longues et répétitives',
};
export function naissanceResult(key, n, ch) {
  const t = NAISSANCE[key];
  if (n == null) return null;
  if (t.special === 'daltonisme') {
    const sexe = ch.rolls?.sexe?.v;
    if (sexe == null) return null;
    const homme = sexe > 10;
    return (homme ? n <= 8 : n <= 1) ? 'Daltonien (rouge / vert)' : 'Vision des couleurs normale';
  }
  return pick(t.t, n);
}

// ---------- Enfance : le milieu de naissance pèse sur chaque jet ----------
// Modificateur de niveau de vie, ajouté aux jets d'enfance, de scolarité et d'études (valeur de jeu).
export const NIV_MOD = { 'Extrême pauvreté': -3, 'Revenu modeste': 0, 'Confortable': 2, 'Aisé': 3 };

// Mortalité avant 5 ans : un d100 inférieur ou égal au seuil = décès dans la petite enfance.
// Seuils pour 100 naissances, d'après l'ONU (UN IGME 2025, données 2024) : pays à faible revenu 6,9 %,
// revenu intermédiaire inférieur 4,4 %, supérieur environ 1,3 %, élevé 0,5 % (arrondi à 1, minimum d'un d100).
export const SURVIE_ENFANT = { 'Extrême pauvreté': 7, 'Revenu modeste': 4, 'Confortable': 1, 'Aisé': 1 };

// UNESCO (2024) : environ 10 % des enfants en âge du primaire et 31 % des jeunes en âge du lycée sont hors de l'école.
export const SCOLARITE = [[2, { txt: 'Jamais scolarisé', etudes: -6 }], [6, { txt: 'Sortie de l\'école avant le lycée', etudes: -3 }], [20, { txt: 'Scolarité complète', etudes: 0 }]];

const E = (txt, fx = {}) => ({ txt, ...fx });
export const EVENEMENTS_ENFANCE = {
  evPetite: [null,
    E('Maladie grave : -1 FOR définitif', { carac: { FOR: -1 } }),
    E('Malnutrition : -1 FOR, -1 ESP', { carac: { FOR: -1, ESP: -1 } }),
    E('Perte d\'un parent : -1 SFR, le père ou la mère disparaît', { carac: { SFR: -1 }, perteParent: true }),
    E('Exil ou déménagement forcé : -1 SFR, +1 INT', { carac: { SFR: -1, INT: 1 } }),
    E('Parents séparés : lien avec un parent -1', { lienParent: -1 }),
    E('Petite enfance sans histoire'), E('Petite enfance sans histoire'), E('Petite enfance sans histoire'), E('Petite enfance sans histoire'), E('Petite enfance sans histoire'),
    E('Petite enfance sans histoire'), E('Petite enfance sans histoire'), E('Petite enfance sans histoire'), E('Petite enfance sans histoire'),
    E('Grands-parents très présents : nouveau proche (lien 4)', { proche: { nom: 'Grand-parent', type: 'famille', lien: 4 } }),
    E('Éveil précoce : +1 ESP', { carac: { ESP: 1 } }),
    E('Famille unie : liens avec les parents +1', { lienParent: 1 }),
    E('Enfant très actif : +1 FOR', { carac: { FOR: 1 } }),
    E('Élevé dans deux langues : compétence Langue étrangère', { comp: 'Langue étrangère' }),
    E('Environnement très stimulant : +1 à une caractéristique au choix', { choix: true }),
  ],
  evEnfance: [null,
    E('Travail des enfants : +1 FOR, -2 aux études', { carac: { FOR: 1 }, etudes: -2 }),
    E('Harcèlement à l\'école : -1 CHA', { carac: { CHA: -1 } }),
    E('Accident : -1 ADR définitif', { carac: { ADR: -1 } }),
    E('La pauvreté du foyer s\'aggrave : -2 aux études', { etudes: -2 }),
    E('Conflit familial grave : liens avec les parents -1', { lienParent: -1 }),
    E('Enfance sans histoire'), E('Enfance sans histoire'), E('Enfance sans histoire'), E('Enfance sans histoire'), E('Enfance sans histoire'),
    E('Enfance sans histoire'), E('Enfance sans histoire'), E('Enfance sans histoire'), E('Enfance sans histoire'),
    E('Meilleur ami d\'enfance : nouveau proche (lien 4)', { proche: { nom: 'Ami d\'enfance', type: 'social', lien: 4 } }),
    E('Enseignant marquant : +2 aux études', { etudes: 2 }),
    E('Club de sport : +1 ADR', { carac: { ADR: 1 } }),
    E('Talent repéré : compétence Musique', { comp: 'Musique' }),
    E('Voyage marquant : +1 INT', { carac: { INT: 1 } }),
    E('Bourse ou école d\'excellence : +4 aux études', { etudes: 4 }),
  ],
  evAdo: [null,
    E('Parent à 16 ans : un enfant (lien 3), -4 aux études', { proche: { nom: 'Enfant', type: 'famille', lien: 3 }, etudes: -4 }),
    E('Décrochage scolaire : -4 aux études', { etudes: -4 }),
    E('Ennuis avec la police : -1 SFR, réputation entachée', { carac: { SFR: -1 } }),
    E('Dépression : -1 SFR, -1 CHA', { carac: { SFR: -1, CHA: -1 } }),
    E('Petit boulot imposé : compétence Débrouille, -2 aux études', { comp: 'Débrouille', etudes: -2 }),
    E('Adolescence ordinaire'), E('Adolescence ordinaire'), E('Adolescence ordinaire'), E('Adolescence ordinaire'), E('Adolescence ordinaire'),
    E('Adolescence ordinaire'), E('Adolescence ordinaire'), E('Adolescence ordinaire'), E('Adolescence ordinaire'),
    E('Premier amour : nouveau proche (lien 3)', { proche: { nom: 'Premier amour', type: 'social', lien: 3 } }),
    E('Engagement associatif : +1 CHA', { carac: { CHA: 1 } }),
    E('Passion trouvée : compétence Sport', { comp: 'Sport' }),
    E('Excellent élève : +3 aux études', { etudes: 3 }),
    E('Un mentor : +2 aux études, compétence Leadership', { etudes: 2, comp: 'Leadership' }),
    E('Révélation : +1 à une caractéristique au choix', { choix: true }),
  ],
};
export const EVENT_KEYS = Object.keys(EVENEMENTS_ENFANCE);
// Résultat effectif d'un jet modifié par le niveau de vie, borné à 1–20.
export const clamp20 = n => Math.max(1, Math.min(20, n));

// Étapes de vie, dans l'ordre : chaque étape se débloque quand la précédente est tirée.
const app = k => ({ key: k, lab: APPARENCE[k].lab, dice: APPARENCE[k].dice });
export const STEPS = [
  { id: 'naissance', titre: 'Naissance', age: 0, aide: 'Probabilités mondiales réelles : sur un d20 une face vaut 5 %, sur un d100 une face vaut 1 % (100 = « 00 »). Les 3d6 de caractéristiques sont le potentiel de départ ; l\'enfance les fera bouger. Tirez le sexe avant le daltonisme.',
    slots: [...Object.entries(NAISSANCE).map(([key, t]) => ({ key, lab: t.lab, dice: t.dice })),
      ...CARACS.map(c => ({ key: c.k, lab: `${c.nom} (${c.k})`, dice: '3d6' }))] },
  { id: 'petite', titre: 'Petite enfance (0 à 5 ans)', age: 5, aide: 'Le jet de survie se fait au d100 selon le niveau de vie. L\'événement se lance au d20, plus le modificateur de niveau de vie.',
    slots: [{ key: 'survieEnfant', lab: 'Survie jusqu\'à 5 ans', dice: '1d100', noJoker: true }, { key: 'evPetite', lab: 'Événement de la petite enfance', dice: '1d20', niv: true, event: true }] },
  { id: 'enfance', titre: 'Enfance (6 à 11 ans)', age: 11, aide: 'Scolarité et événement : d20 plus le modificateur de niveau de vie.',
    slots: [{ key: 'scolarite', lab: 'Scolarité', dice: '1d20', niv: true }, { key: 'qualite', lab: 'Qualité', dice: '1d10' }, { key: 'evEnfance', lab: 'Événement de l\'enfance', dice: '1d20', niv: true, event: true }] },
  { id: 'ado', titre: 'Adolescence (12 à 17 ans)', age: 17, aide: 'Le corps et le caractère se fixent. Le niveau d\'études final se tire en dernier : 1d20 + ESP + niveau de vie + scolarité + événements.',
    slots: [app('taille'), app('silhouette'), app('cheveux'), app('style'), app('signe'), { key: 'defaut', lab: 'Défaut', dice: '1d10' }, { key: 'reve', lab: 'Rêve', dice: '1d6' },
      { key: 'evAdo', lab: 'Événement de l\'adolescence', dice: '1d20', niv: true, event: true }, { key: 'etudes', lab: 'Niveau d\'études atteint', dice: '1d20' }] },
  { id: 'adulte', titre: 'Entrée dans la vie adulte (18 ans)', age: 18, aide: 'Le niveau de vie de naissance fixe l\'épargne de départ (dollars internationaux, PPA). Le métier se tire, puis choisissez 3 compétences.',
    slots: [{ key: 'epargne', lab: 'Épargne (1d6 × le montant du niveau de vie)', dice: '1d6' }, { key: 'metier', lab: 'Famille de métier', dice: '1d12' }] },
];
export const ALL_SLOTS = STEPS.flatMap(s => s.slots);

const v = (ch, k) => ch.rolls?.[k]?.v ?? null;

// Calcule tout ce qui découle des jets d'un personnage.
export function derive(ch) {
  const d = { caracs: {}, mods: {}, complet: false };
  const nivLab = v(ch, 'niveau') ? naissanceResult('niveau', v(ch, 'niveau'), ch) : null;
  const ori = nivLab ? NIVEAUX[nivLab] : null;
  d.origine = ori;
  const bonus = new Set(ori?.bonus || []);
  if (ori?.choix && ch.origineChoix && ori.choix.includes(ch.origineChoix)) bonus.add(ch.origineChoix);
  d.nivMod = ori ? NIV_MOD[ori.court] : 0;
  d.events = {};
  const evCarac = {}; let evEtudes = 0;
  for (const key of EVENT_KEYS) {
    if (v(ch, key) == null) continue;
    const eff = EVENEMENTS_ENFANCE[key][clamp20(v(ch, key) + d.nivMod)];
    d.events[key] = eff;
    for (const [k, x] of Object.entries(eff.carac || {})) evCarac[k] = (evCarac[k] || 0) + x;
    if (eff.choix && ch.evChoix?.[key]) evCarac[ch.evChoix[key]] = (evCarac[ch.evChoix[key]] || 0) + 1;
    evEtudes += eff.etudes || 0;
  }
  for (const { k } of CARACS) {
    const base = v(ch, k);
    if (base == null) { d.caracs[k] = null; d.mods[k] = 0; continue; }
    let t = base + (bonus.has(k) ? 1 : 0) - (ori?.malus?.includes(k) ? 1 : 0) + (evCarac[k] || 0);
    t = Math.max(3, Math.min(18, t));
    d.caracs[k] = t;
    d.mods[k] = modOf(t);
  }
  d.bonusTexte = ori ? [...bonus].map(k => '+1 ' + k).concat((ori.malus || []).map(k => '-1 ' + k)).join(', ') : '';
  d.epargne = ori && v(ch, 'epargne') ? v(ch, 'epargne') * ori.ep : null;
  d.age = ch.age ?? AGE_DEPART;
  d.apparence = {};
  for (const [k, a] of Object.entries(APPARENCE)) d.apparence[k] = v(ch, k) ? a.t[v(ch, k)] : null;
  if (v(ch, 'scolarite') != null) d.scolarite = SCOLARITE.find(([max]) => clamp20(v(ch, 'scolarite') + d.nivMod) <= max)[1];
  d.etudesBonus = d.nivMod + (d.scolarite?.etudes || 0) + evEtudes;
  if (v(ch, 'survieEnfant') != null && ori) d.mortEnfant = v(ch, 'survieEnfant') <= SURVIE_ENFANT[ori.court];
  if (v(ch, 'etudes') != null && d.caracs.ESP != null) {
    d.etudesScore = v(ch, 'etudes') + d.mods.ESP + d.etudesBonus;
    d.etudesIdx = etudesIndex(d.etudesScore);
    d.etudes = ETUDES[d.etudesIdx];
  }
  d.metier = v(ch, 'metier') ? METIERS[v(ch, 'metier')] : null;
  // Revenu en $ par jour : base du niveau de vie × métier × études (0,8 sans diplôme à 1,2 à bac+5).
  if (ori && d.metier && d.etudesIdx != null) {
    const parJour = ori.base * d.metier.mult * (0.8 + 0.1 * d.etudesIdx);
    d.revenuJour = Math.round(parJour * 10) / 10;
    d.salaire = Math.round(parJour * 30);
  }
  d.qualite = v(ch, 'qualite') ? QUALITES[v(ch, 'qualite')] : null;
  d.defaut = v(ch, 'defaut') ? DEFAUTS[v(ch, 'defaut')] : null;
  d.reve = v(ch, 'reve') ? REVES[v(ch, 'reve')] : null;
  d.naissance = {};
  for (const key of Object.keys(NAISSANCE)) d.naissance[key] = naissanceResult(key, v(ch, key), ch);
  d.competences = [...new Set([d.metier?.comp, ...(ch.compsInnees || []), ...(ch.comps || [])].filter(Boolean))];
  d.besoinChoix = !!(ori?.choix && !ori.choix.includes(ch.origineChoix));
  d.besoinChoixEv = EVENT_KEYS.some(k => d.events[k]?.choix && !ch.evChoix?.[k]);
  d.stageDone = STEPS.map(st => st.slots.every(sl => v(ch, sl.key) != null));
  if (ch.age == null) d.age = STEPS.filter((st, i) => d.stageDone[i]).reduce((a, st) => Math.max(a, st.age), 0);
  d.complet = d.stageDone.every(Boolean) && !d.besoinChoix && !d.besoinChoixEv && (ch.comps || []).length === 3 && !d.mortEnfant;
  return d;
}

export function jaugesInitiales(d) {
  // Argent = patrimoine en $ PPA.
  return { sante: 10 + d.mods.FOR, moral: 10 + d.mods.SFR, argent: d.epargne ?? 0, temps: 7, etincelle: 3 };
}

// ---------- Résolution ----------
export const DIFFICULTES = [
  { dd: 5, lab: 'Facile' }, { dd: 10, lab: 'Normal' }, { dd: 13, lab: 'Exigeant' },
  { dd: 16, lab: 'Difficile' }, { dd: 20, lab: 'Très difficile' }, { dd: 25, lab: 'Quasi impossible' },
];

// Le dé gardé selon avantage / désavantage.
export function keptDie(dice, adv) {
  if (dice.length < 2 || adv === 'normal') return dice[0];
  return adv === 'avantage' ? Math.max(...dice) : Math.min(...dice);
}

export function outcome(nat, total, dd) {
  if (nat === 20) return { k: 'chance', lab: 'Réussite critique', txt: 'Réussite totale. Tirez 1d6 sur la table des réussites critiques du domaine.' };
  if (nat === 1) return { k: 'galere', lab: 'Échec critique', txt: 'Échec grave. Tirez 1d6 sur la table des échecs critiques du domaine : les conséquences sont durables.' };
  if (total >= dd + 5) return { k: 'nette', lab: 'Réussite nette', txt: 'Sans contrepartie.' };
  if (total >= dd) return { k: 'reussite', lab: 'Réussite', txt: 'C\'est fait.' };
  if (total >= dd - 4) return { k: 'prix', lab: 'Réussite à un prix', txt: 'C\'est fait, mais ça coûte (temps, argent, Moral, une relation), ou échec simple au choix du joueur.' };
  return { k: 'echec', lab: 'Échec', txt: 'La situation empire.' };
}

// ---------- Critiques : conséquences lourdes et gros bonus (1d6 par domaine) ----------
// « j » = jours de revenu du personnage.
export const DOMAINES = ['Travail', 'Argent', 'Santé', 'Relations', 'Démarches'];
export const CRITIQUES = {
  echec: {
    Travail: [null, 'Licenciement immédiat : revenu à 0 jusqu\'à un nouvel emploi', 'Faute grave : retenue de 1d6 × 5 j de revenu et avertissement écrit', 'Accident du travail : -1d6 Santé, arrêt de 1d4 semaines', 'Réputation ruinée dans le métier : désavantage aux jets de travail pendant 6 mois', 'Conflit ouvert avec la hiérarchie : -2 Moral, mutation ou placard', 'Erreur coûteuse pour l\'employeur : plus de prime ni d\'augmentation pendant 1 an'],
    Argent: [null, 'Arnaque : perte de la moitié de l\'épargne', 'Dette contractée : -1d6 × 10 j de revenu', 'Amende ou pénalité : -1d6 × 3 j de revenu', 'Compte bloqué 1 mois : impossible de payer quoi que ce soit', 'Achat raté ou panne majeure : -1d6 × 5 j de revenu', 'Fiché comme mauvais payeur : aucun crédit ni location pendant 1 an'],
    Santé: [null, 'Hospitalisation : -2d6 Santé, 1d4 semaines perdues', 'Séquelle durable : -1 FOR définitif', 'Blessure : -1d6 Santé et désavantage physique 1 mois', 'Épuisement : -2 Santé, -1d6 Moral', 'Frais médicaux imprévus : -1d6 × 5 j de revenu', 'Dépendance naissante (alcool, jeu, écrans…) : nouveau défaut'],
    Relations: [null, 'Rupture définitive avec un proche : lien à 0', 'Trahison ou secret révélé : -2 liens, -1d6 Moral', 'Dispute publique : -1 lien avec tous les proches présents', 'Rumeur : désavantage aux jets de Charme dans ce cercle pendant 1 mois', 'Un proche coupe les ponts et part', 'Isolement : -2 Moral, plus aucune aide de proche ce mois-ci'],
    Démarches: [null, 'Poursuites judiciaires ou plainte contre le personnage', 'Droits ou aides supprimés pendant 1d6 mois', 'Dossier perdu : tout recommencer, 1d4 mois de retard', 'Convocation ou garde à vue', 'Sanction administrative : -1d6 × 3 j de revenu', 'Mauvaise réputation auprès de l\'administration : désavantage aux démarches 6 mois'],
  },
  reussite: {
    Travail: [null, 'Promotion : revenu × 1,5', 'Offre d\'emploi dans le métier de votre choix', 'Prime exceptionnelle : +1d6 × 10 j de revenu', 'Un mentor vous prend sous son aile : +1 compétence', 'Réputation : avantage aux jets de travail pendant 6 mois', 'Une porte s\'ouvre vers votre rêve'],
    Argent: [null, 'Héritage ou gain : +1d6 × 30 j de revenu', 'Très bonne affaire : +1d6 × 10 j de revenu', 'Placement réussi : épargne + 50 %', 'Dette annulée ou remboursement inattendu', 'Logement bien moins cher : dépenses -20 % pendant 1 an', 'Revenu complémentaire durable : revenu + 20 %'],
    Santé: [null, 'Forme exceptionnelle : +1 FOR définitif', 'Guérison complète de tous les maux en cours', '+1d6 Santé et +1d6 Moral', 'Bonne habitude installée : avantage aux jets de santé pendant 6 mois', 'Excellent médecin trouvé : soins gratuits ou rapides pendant 1 an', 'Énergie débordante : +1 créneau de temps libre par semaine pendant 3 mois'],
    Relations: [null, 'Coup de foudre réciproque', 'Ami pour la vie : nouveau proche avec un lien de 5', 'Réconciliation : un lien perdu revient à 3', 'Contact influent : avantage pour un service demandé', '+1 lien avec tous les proches', 'Soutien de la famille : +1d6 Moral et +1d6 × 5 j de revenu'],
    Démarches: [null, 'Procès ou litige gagné : +1d6 × 30 j de revenu', 'Statut obtenu (titre de séjour, diplôme reconnu, logement social…)', 'Aide ou bourse accordée : +1d6 × 10 j de revenu', 'Erreur en votre faveur : +1d6 × 5 j de revenu', 'Dossier traité en un temps record', 'Contact dans l\'administration : avantage aux démarches pendant 1 an'],
  },
};

// ---------- Meneur ----------
export const EVENEMENTS = [null,
  'Licenciement ou fin de contrat', 'Un proche tombe malade et a besoin d\'aide', 'Cambriolage ou vol de téléphone',
  'Hausse de loyer : 1d6 jours de revenu en plus chaque mois', 'Rupture ou grosse dispute', 'Grippe : -2 Santé, une semaine perdue',
  'Panne d\'un appareil essentiel', 'Grève des transports', 'Mois calme : rien de spécial', 'Mois calme : rien de spécial',
  'Mois calme : rien de spécial', 'Mois calme : rien de spécial', 'Invitation à un mariage (coût : 1d6 jours de revenu, +1 Moral)',
  'Nouveau voisin envahissant ou sympathique (1d6 : 1–3 envahissant)', 'Rencontre intéressante (ami ou amour potentiel)',
  'Prime ou remboursement inattendu : 1d6 × 3 jours de revenu', 'Opportunité de formation ou de reconversion',
  'Un vieil ami reprend contact', 'Proposition de promotion ou de nouveau poste',
  'Gros coup de chance : 1d6 × 30 jours de revenu, ou une occasion liée au rêve'];

export const SITUATIONS = [
  { titre: 'Entretien d\'embauche', jet: 'CHA (+ compétence du métier)', dd: 13, carac: 'CHA' },
  { titre: 'Panne de voiture sur l\'autoroute', jet: 'ADR (Bricolage) ou INT', dd: 14, carac: 'ADR' },
  { titre: 'Premier rendez-vous amoureux', jet: 'CHA, avantage si point commun', dd: 12, carac: 'CHA' },
  { titre: 'Déclaration d\'impôts', jet: 'ESP (Paperasse)', dd: 11, carac: 'ESP' },
  { titre: 'Résister à une soirée la veille d\'un examen', jet: 'SFR', dd: 13, carac: 'SFR' },
  { titre: 'Dispute avec un colocataire sur la vaisselle', jet: 'Opposition CHA ou SFR', dd: 12, carac: 'CHA' },
];

// ---------- Vie entière : chapitres, vieillissement, mort ----------
export const AGE_DEPART = 18;

// Année de naissance : tirée automatiquement à la création de la partie,
// commune à tous les joueurs (ou propre au joueur en partie solo).
export const ANNEE_MIN = 1900;
export const anneeMax = () => new Date().getFullYear();
export function tirerAnnee() {
  const n = anneeMax() - ANNEE_MIN + 1;
  const a = new Uint32Array(1); crypto.getRandomValues(a);
  return ANNEE_MIN + (a[0] % n);
}
export const anneeA = (annee, age) => (annee ? annee + (age || 0) : null);

// Générations (bornes du Pew Research Center ; Alpha et Bêta selon McCrindle, prolongeant Pew).
// Ce sont des repères nés aux États-Unis et en Occident, utilisés partout dans le jeu.
export const GENERATIONS = [
  { de: 1883, a: 1900, nom: 'Génération perdue' },
  { de: 1901, a: 1927, nom: 'Plus grande génération' },
  { de: 1928, a: 1945, nom: 'Génération silencieuse' },
  { de: 1946, a: 1964, nom: 'Baby-boomers' },
  { de: 1965, a: 1980, nom: 'Génération X' },
  { de: 1981, a: 1996, nom: 'Millennials (génération Y)' },
  { de: 1997, a: 2012, nom: 'Génération Z' },
  { de: 2013, a: 2024, nom: 'Génération Alpha' },
  { de: 2025, a: 2039, nom: 'Génération Bêta' },
];
export const generation = annee => GENERATIONS.find(g => annee >= g.de && annee <= g.a) || null;
export const DUREE_CHAPITRE = 5; // années, partie normale
// Trois longueurs de partie : seule la durée des chapitres de la vie adulte change.
export const LONGUEURS = {
  courte: { lab: 'Courte', ans: 10, scenes: '1 scène par joueur et par chapitre', idee: 'une vie en une soirée' },
  normale: { lab: 'Normale', ans: 5, scenes: '2 à 3 scènes par joueur et par chapitre', idee: 'une vie en deux ou trois soirées' },
  longue: { lab: 'Longue', ans: 2, scenes: '3 à 4 scènes par joueur et par chapitre', idee: 'une campagne au long cours' },
};
export const dureeChapitre = longueur => (LONGUEURS[longueur] || LONGUEURS.normale).ans;
// Âges de contrôle de survie franchis entre deux âges : tous les 5 ans dès 50 ans, quelle que soit la longueur.
export function controlesSurvie(avant, apres) {
  const out = [];
  for (let a = Math.ceil((avant + 1) / 5) * 5; a <= apres; a += 5) if (a >= 50) out.push(a);
  return out;
}
export const TAUX_EPARGNE = 0.1; // part du revenu mise de côté (valeur de jeu)

// Jet de survie en fin de chapitre à partir de 50 ans : 1d20 + mod FOR >= DD.
// Calibré pour qu'un personnage moyen meure vers 70-75 ans (espérance de vie mondiale ≈ 73 ans).
export function survieDD(age, niveauCourt) {
  if (age < 50) return null;
  const table = [[50, 2], [55, 3], [60, 4], [65, 6], [70, 8], [75, 10], [80, 12], [85, 14], [90, 16], [95, 18]];
  let dd = 20;
  for (const [a, x] of table) if (age >= a) dd = x;
  if (age >= 100) dd = 20;
  if (niveauCourt === 'Extrême pauvreté') dd += 2;
  if (niveauCourt === 'Aisé') dd -= 2;
  return dd;
}

export function epargneChapitre(revenuJour, ans = DUREE_CHAPITRE) {
  return Math.round(revenuJour * 365 * ans * TAUX_EPARGNE);
}

// ---------- Note de fin de vie : réussite dans la société mondialisée (/100) ----------
const palier = (x, paliers) => { let p = paliers[0][1]; for (const [seuil, pts] of paliers) if (x >= seuil) p = pts; return p; };
export const PALIERS_CARRIERE = [[0, 2], [3, 6], [10, 11], [30, 15], [60, 19], [150, 22], [300, 25]]; // meilleur revenu, $ / jour
export const PALIERS_ARGENT = [[-Infinity, 0], [0, 2], [1000, 6], [10000, 11], [50000, 15], [100000, 20], [1000000, 25]]; // patrimoine final, $

export function noteDeVie(me) {
  const proches = me.proches || [];
  const somme = type => proches.filter(p => p.type === type).reduce((a, p) => a + (+p.lien || 0), 0);
  const carriere = palier(me.meilleurRevenu ?? me.revenuJour ?? 0, PALIERS_CARRIERE);
  const argent = palier(me.jauges?.argent ?? 0, PALIERS_ARGENT);
  const famille = Math.min(25, somme('famille'));
  const social = Math.min(25, somme('social') + (+me.reputation || 0));
  const reve = me.reveAccompli ? 5 : 0;
  return { carriere, argent, famille, social, reve, total: Math.min(100, carriere + argent + famille + social + reve) };
}

// ---------- Sans meneur : situations tirées par chaque joueur (d20 selon l'âge) ----------
const S_ = (txt, dom, carac, dd, comp) => ({ txt, dom, carac, dd, comp });
export const SITUATIONS_VIE = {
  jeune: { lab: 'Jeune adulte (18 à 39 ans)', t: [null,
    S_('Entretien d\'embauche pour un meilleur poste', 'Travail', 'CHA', 14, 'métier'),
    S_('Examen ou concours décisif', 'Démarches', 'ESP', 15),
    S_('Trouver un logement correct', 'Argent', 'CHA', 13),
    S_('Premier rendez-vous avec quelqu\'un qui compte', 'Relations', 'CHA', 12),
    S_('Heures supplémentaires imposées pendant des semaines', 'Travail', 'SFR', 13),
    S_('Fin de mois impossible à boucler', 'Argent', 'SFR', 14),
    S_('Demander une augmentation', 'Travail', 'CHA', 16, 'Négociation'),
    S_('Papiers, visa ou demande d\'aide à monter', 'Démarches', 'ESP', 14, 'Paperasse'),
    S_('Partage des tâches qui tourne au conflit à la maison', 'Relations', 'SFR', 12),
    S_('Accident de la route évité de justesse', 'Santé', 'ADR', 13, 'Conduite'),
    S_('Lancer un projet personnel', 'Travail', 'INT', 15),
    S_('Conflit avec un collègue', 'Travail', 'SFR', 13),
    S_('Fête la veille d\'un jour important', 'Santé', 'SFR', 13),
    S_('Arnaque en ligne bien ficelée', 'Argent', 'INT', 14, 'Informatique'),
    S_('Devenir parent', 'Relations', 'SFR', 14),
    S_('Épidémie ou mauvaise grippe', 'Santé', 'FOR', 12),
    S_('Négocier un achat important', 'Argent', 'CHA', 14, 'Négociation'),
    S_('Reprendre des études en travaillant', 'Démarches', 'ESP', 16),
    S_('Un ami proche en détresse', 'Relations', 'INT', 12),
    S_('Une occasion liée à votre rêve', 'Travail', 'CHA', 15),
  ] },
  mur: { lab: 'Âge mûr (40 ans et plus)', t: [null,
    S_('Restructuration dans l\'entreprise', 'Travail', 'SFR', 15),
    S_('Bilan de santé inquiétant', 'Santé', 'FOR', 14),
    S_('Enfant ou neveu en pleine crise', 'Relations', 'CHA', 14),
    S_('Parent âgé devenu dépendant', 'Relations', 'SFR', 14),
    S_('Emprunt pour un logement', 'Argent', 'ESP', 15, 'Paperasse'),
    S_('Reconversion professionnelle', 'Travail', 'ESP', 16),
    S_('Crise de couple', 'Relations', 'CHA', 15),
    S_('Poste de direction à décrocher', 'Travail', 'CHA', 16, 'Leadership'),
    S_('Douleurs chroniques', 'Santé', 'FOR', 13, 'Sport'),
    S_('Héritage disputé dans la famille', 'Argent', 'CHA', 14),
    S_('Préparer ses vieux jours', 'Argent', 'ESP', 13),
    S_('Litige avec un voisin', 'Démarches', 'SFR', 12),
    S_('Nouvelle technologie imposée au travail', 'Travail', 'ESP', 14, 'Informatique'),
    S_('Deuil d\'un proche', 'Relations', 'SFR', 13),
    S_('Placement tentant mais risqué', 'Argent', 'INT', 15),
    S_('Chute ou accident domestique', 'Santé', 'ADR', 12),
    S_('Vieux amis perdus de vue', 'Relations', 'CHA', 12),
    S_('Dossier de retraite ou de pension', 'Démarches', 'ESP', 14, 'Paperasse'),
    S_('Devenir grand-parent', 'Relations', 'CHA', 11),
    S_('Réaliser son rêve : maintenant ou jamais', 'Travail', 'CHA', 15),
  ] },
};
export const tableSituations = age => (age >= 40 ? SITUATIONS_VIE.mur : SITUATIONS_VIE.jeune);
export const SCENES_MAX = { courte: 1, normale: 3, longue: 4 };
