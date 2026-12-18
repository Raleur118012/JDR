import * as MONDE from './monde.js';
import * as MET from './metiers.js';
import * as CTX from './contexte.js';
export { MET };
export { MONDE };
export { CTX };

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

// ---------- Monnaie : le franc suisse (CHF) ----------
// Les calculs restent en dollars internationaux (PPA, Banque mondiale) pour garder les ordres de grandeur mondiaux ;
// l'affichage convertit en francs suisses au facteur de parité de pouvoir d'achat de la Suisse (environ 1,1 CHF par dollar PPA).
export const CHF_PAR_DOLLAR = 1.1;
export const enCHF = n => Math.round((n ?? 0) * CHF_PAR_DOLLAR * 10) / 10;
export const chf = n => {
  const x = (n ?? 0) * CHF_PAR_DOLLAR;
  return (Math.abs(x) < 100 ? Math.round(x * 10) / 10 : Math.round(x)).toLocaleString('fr-CH') + ' CHF';
};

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
  'Extrême pauvreté (moins de 3 CHF / jour)': { court: 'Extrême pauvreté', base: 2, ep: 5, bonus: ['SFR'] },
  'Revenu modeste (3 à 33 CHF / jour)': { court: 'Revenu modeste', base: 10, ep: 50, choix: ['FOR', 'INT'] },
  'Confortable (plus de 33 CHF / jour)': { court: 'Confortable', base: 60, ep: 500, choix: ['ESP', 'CHA'] },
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

// Références suisses : école obligatoire, puis secondaire II (apprentissage CFC ou maturité), puis haute école (HES, HEP, université, EPF).
export const ETUDES = ['Sans diplôme post-obligatoire', 'CFC (apprentissage)', 'Maturité', 'Bachelor', 'Master'];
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
  { lab: 'Agriculture et pêche', ex: 'Paysan, ouvrier agricole, pêcheur', comp: 'Jardinage', mult: 0.6 },
];
// Année de naissance de la partie, connue de l'application (elle change les métiers possibles).
let anneePartie = null;
export const setAnneePartie = a => { anneePartie = a ?? null; };

// Compétences au choix : chacune demande une caractéristique (score minimum) et parfois une époque,
// un niveau d'études, une particularité ou un don. Seules celles que la fiche permet sont proposées.
const C_ = (nom, carac, min = 10, x = {}) => ({ nom, carac, min, ...x });
export const COMPS = [
  C_('Sport', 'FOR'), C_('Natation', 'FOR'), C_('Self-défense', 'FOR', 11), C_('Travail de force', 'FOR', 12), C_('Randonnée et endurance', 'FOR', 9),
  C_('Cuisine', 'ADR', 9), C_('Conduite', 'ADR', 9, { de: 1920, pas: ['Épilepsie', 'Dyspraxie'] }), C_('Bricolage', 'ADR', 9), C_('Couture', 'ADR', 10, { pas: ['Dyspraxie'] }),
  C_('Mécanique', 'ADR', 11, { de: 1915 }), C_('Musique', 'ADR', 10, { don: ['Oreille musicale', 'Voix remarquable'] }), C_('Dessin', 'ADR', 10, { don: ['Talent pour le dessin'] }),
  C_('Danse', 'ADR', 11), C_('Jardinage', 'ADR', 8),
  C_('Informatique', 'ESP', 11, { de: 1975 }), C_('Programmation', 'ESP', 13, { de: 1985, etudes: 2 }), C_('Langue étrangère', 'ESP', 11, { don: ['Facilité pour les langues'] }),
  C_('Paperasse', 'ESP', 10, { pas: ['Dyslexie'] }), C_('Comptabilité', 'ESP', 11, { pas: ['Dyscalculie'], don: ['Calcul mental'] }), C_('Pédagogie', 'ESP', 11),
  C_('Droit', 'ESP', 12, { etudes: 2 }), C_('Sciences', 'ESP', 12, { etudes: 2 }), C_('Culture générale', 'ESP', 11), C_('Bonne mémoire des noms', 'ESP', 10, { don: ['Mémoire des visages'] }),
  C_('Débrouille', 'INT', 9), C_('Orientation et survie', 'INT', 10, { don: ['Sens de l\'orientation'] }), C_('Lire les gens', 'INT', 12, { don: ['Empathie'] }),
  C_('Flair pour les affaires', 'INT', 12, { don: ['Sens des affaires'] }), C_('Premiers secours', 'INT', 10), C_('Créativité', 'INT', 11),
  C_('Négociation', 'CHA', 11), C_('Réseaux sociaux', 'CHA', 10, { de: 2005 }), C_('Prise de parole', 'CHA', 12, { pas: ['Bégaiement'] }), C_('Séduction', 'CHA', 12),
  C_('Vente', 'CHA', 10, { don: ['Sens du contact'] }), C_('Leadership', 'CHA', 13), C_('Humour', 'CHA', 10, { don: ['Sens de l\'humour'] }),
  C_('Gestion du stress', 'SFR', 11, { don: ['Sang-froid naturel'] }), C_('Patience', 'SFR', 10), C_('Méditation', 'SFR', 11), C_('Diplomatie', 'SFR', 12),
];
export const COMPETENCES = COMPS.map(c => c.nom);
// Pour chaque compétence : accessible ou non, et pourquoi. Un don lié rend la compétence accessible malgré la caractéristique.
export function competencesPossibles(ch, d) {
  const an = ch.annee ?? anneePartie;
  const neuro = d.naissance?.neuro, don = d.naissance?.don;
  const out = COMPS.map(c => {
    const score = d.caracs[c.carac] ?? 0;
    const parDon = c.don && c.don.includes(don);
    let raison = null;
    if (c.pas?.includes(neuro)) raison = neuro;
    else if (c.de && an != null && an + AGE_DEPART < c.de) raison = `pas avant ${c.de}`;
    else if (c.etudes && (d.etudesIdx ?? 0) < c.etudes) raison = 'demande la maturité';
    else if (score < c.min && !parDon) raison = `${c.carac} ${c.min} requis`;
    return { ...c, ok: !raison, raison, parDon, ecart: score < c.min && !parDon && raison === `${c.carac} ${c.min} requis` ? c.min - score : null };
  });
  // Fiche très faible : on ouvre les compétences les plus proches pour en avoir au moins 5 au choix.
  const manque = 5 - out.filter(x => x.ok && !(ch.compsInnees || []).includes(x.nom)).length;
  if (manque > 0) out.filter(x => x.ecart != null).sort((a, b) => a.ecart - b.ecart).slice(0, manque).forEach(x => { x.ok = true; x.raison = null; x.parDefaut = true; });
  return out;
}

export const QUALITES = [null, 'Généreux', 'Patient', 'Drôle', 'Loyal', 'Organisé', 'Curieux', 'Courageux', 'Optimiste', 'Travailleur', 'Empathique'];
export const DEFAUTS = [null, 'Dépensier', 'Procrastinateur', 'Susceptible', 'Jaloux', 'Maniaque', 'Distrait', 'Têtu', 'Naïf', 'Accro au téléphone', 'Incapable de dire non'];
export const REVES = [null, 'Devenir propriétaire', 'Fonder une famille', 'Changer de métier', 'Faire le tour du monde', 'Devenir célèbre',
  'Ouvrir son propre commerce', 'Vivre à l\'étranger', 'Devenir riche', 'Écrire un livre', 'Sortir sa famille de la pauvreté',
  'Diriger une entreprise', 'Décrocher un diplôme prestigieux', 'S\'engager pour une cause', 'Vivre au calme près de la nature', 'Monter sur scène',
  'Devenir champion dans un sport', 'Construire sa maison de ses mains', 'Trouver le grand amour', 'Une retraite paisible au bord de la mer', 'Laisser une trace : que son nom reste'];

// ---------- Naissance : tables basées sur des probabilités réelles (sources dans les règles) ----------
// Chaque table : liste de [valeur maximale du dé, résultat]. Sur d100, 100 se lit « 00 ».
const pick = (table, n) => table.find(([max]) => n <= max)?.[1] ?? null;
export const NAISSANCE = {
  sexe: { lab: 'Sexe', dice: '1d20', t: [[10, 'Femme'], [20, 'Homme']] },
  region: { lab: 'Région de naissance', dice: '1d100', t: MONDE.REGIONS },
  pays: { lab: 'Pays de naissance', dice: '1d100', special: 'pays' },
  nationalite: { lab: 'Nationalité', dice: '1d100', special: 'nationalite' },
  origineRegion: { lab: 'Région d\'origine des parents', dice: '1d100', t: MONDE.REGIONS, when: d => d.parentsEtrangers },
  originePays: { lab: 'Pays d\'origine des parents', dice: '1d100', special: 'originePays', when: d => d.parentsEtrangers },
  niveau: { lab: 'Niveau de vie de la famille', dice: '1d20', special: 'niveau' },
  religion: { lab: 'Religion de la famille', dice: '1d100', special: 'religion' },
  // Prévalences approchées (OMS, CDC, études de population) ; un seul tirage, même si elles se cumulent souvent.
  neuro: { lab: 'Particularité neurologique', dice: '1d100', t: [[1, 'Autisme'], [5, 'TDAH'], [12, 'Dyslexie'], [15, 'Dyscalculie'], [18, 'Dyspraxie'],
    [19, 'Syndrome de Gilles de la Tourette'], [20, 'Bégaiement'], [22, 'Haut potentiel intellectuel'], [25, 'Synesthésie'], [26, 'Épilepsie'], [100, 'Aucune']] },
  // Table de jeu : 60 % sans don, 19 dons à 2 % chacun, 2 % deux dons.
  don: { lab: 'Don inné (table de jeu)', dice: '1d100', t: [[60, 'Aucun don particulier'], ...['Oreille musicale', 'Mémoire visuelle', 'Endurance hors norme',
    'Facilité pour les langues', 'Sens du contact', 'Habileté manuelle', 'Sens de l\'orientation', 'Calcul mental', 'Talent pour le dessin', 'Talent sportif',
    'Voix remarquable', 'Mémoire des visages', 'Sens de l\'humour', 'Sens des affaires', 'Empathie', 'Sang-froid naturel', 'Résistance à la douleur',
    'Petit dormeur', 'Odorat et goût très fins'].map((x, i) => [62 + 2 * i, x]), [100, 'Deux dons : relancez deux fois']] },
};
export const NEURO_EFFETS = {
  Autisme: 'Avantage sur une passion choisie, désavantage dans les situations sociales floues',
  TDAH: 'Avantage en situation d\'urgence, désavantage aux tâches longues et répétitives',
  Dyslexie: 'Désavantage à la lecture et à la paperasse, −1 aux études ; avantage pour trouver une solution inattendue',
  Dyscalculie: 'Désavantage aux calculs et au budget, −1 aux études',
  Dyspraxie: 'Désavantage aux gestes précis et à la conduite',
  'Syndrome de Gilles de la Tourette': 'Tics visibles : désavantage aux premières impressions, avantage pour encaisser le regard des autres',
  'Bégaiement': 'Désavantage aux prises de parole sous pression',
  'Haut potentiel intellectuel': '+2 aux études, avantage pour apprendre vite, désavantage face à l\'ennui et à la routine',
  'Synesthésie': 'Avantage pour mémoriser (les chiffres ou les sons ont des couleurs)',
  'Épilepsie': 'Crises possibles : désavantage aux jets de conduite et de travail en hauteur',
};
export const NEURO_ETUDES = { Dyslexie: -1, Dyscalculie: -1, 'Haut potentiel intellectuel': 2 };
export const DON_EFFET = 'Avantage aux jets où ce don sert vraiment';
// Lieu et famille : chaque tirage dépend des précédents (région → pays → nationalité → niveau de vie, religion).
export function lieu(ch) {
  const r = k => ch.rolls?.[k]?.v ?? null;
  const region = MONDE.regionDe(r('region'));
  const pays = region ? MONDE.paysDe(region, r('pays')) : null;
  const nat = MONDE.nationaliteDe(r('nationalite'));
  const parentsEtrangers = nat === 'etrangere' || nat === 'double';
  const oRegion = parentsEtrangers ? MONDE.regionDe(r('origineRegion')) : null;
  const origine = oRegion && pays ? MONDE.paysDe(oRegion, r('originePays'), pays.nom) : null;
  const famille = nat === 'pays' ? pays : origine; // pays d'où vient la famille (religion, noms)
  return { region, pays, nat, parentsEtrangers, origine, famille };
}
export function naissanceResult(key, n, ch) {
  const t = NAISSANCE[key];
  if (n == null) return null;
  if (!t.special) return pick(t.t, n);
  const L = lieu(ch);
  switch (t.special) {
    case 'pays': return L.pays ? L.pays.nom : null;
    case 'nationalite':
      if (!L.pays) return null;
      if (L.nat === 'pays') return L.pays.nom;
      if (!L.origine) return L.nat === 'double' ? 'Double nationalité (tirez l\'origine des parents)' : 'Étrangère (tirez l\'origine des parents)';
      return L.nat === 'double' ? `${L.pays.nom} et ${L.origine.nom}` : `${L.origine.nom} (parents immigrés)`;
    case 'originePays': return L.origine ? L.origine.nom : null;
    case 'niveau': return L.pays ? pick(MONDE.NIVEAU_PAR_REVENU[CTX.revenuA(L.pays, ch.annee ?? anneePartie)], n) : null;
    case 'religion': return L.famille ? pick(MONDE.PROFILS_RELIGION[L.famille.rel], n) : null;
  }
  return null;
}
// Ce qu'il faut tirer avant un jet de naissance qui dépend d'un autre.
export const PREALABLE = { pays: 'la région', nationalite: 'le pays', originePays: 'la région d\'origine', niveau: 'le pays', religion: 'la nationalité' };

// Nom proposé dès que sexe, nationalité et religion sont connus.
export function nomPossible(ch) {
  const L = lieu(ch);
  const sexe = naissanceResult('sexe', ch.rolls?.sexe?.v, ch);
  const religion = naissanceResult('religion', ch.rolls?.religion?.v, ch);
  if (!sexe || !L.famille || !religion) return null;
  return { sexe, religion, cultPrenom: (L.nat === 'double' ? L.pays : L.famille).cult, cultNom: L.famille.cult };
}
export const genererNom = (ch, rnd) => { const p = nomPossible(ch); return p ? MONDE.genererNom(p, rnd) : null; };

// ---------- Enfance : le milieu de naissance pèse sur chaque jet ----------
// Modificateur de niveau de vie, ajouté aux jets d'enfance, de scolarité et d'études (valeur de jeu).
export const NIV_MOD = { 'Extrême pauvreté': -3, 'Revenu modeste': 0, 'Confortable': 2, 'Aisé': 3 };

// Mortalité avant 5 ans : un d100 inférieur ou égal au seuil = décès dans la petite enfance.
// Seuils pour 100 naissances, d'après l'ONU (UN IGME 2025, données 2024) : pays à faible revenu 6,9 %,
// revenu intermédiaire inférieur 4,4 %, supérieur environ 1,3 %, élevé 0,5 % (arrondi à 1, minimum d'un d100).
export const SURVIE_ENFANT = { 'Extrême pauvreté': 7, 'Revenu modeste': 4, 'Confortable': 1, 'Aisé': 1 };

// UNESCO (2024) : environ 10 % des enfants en âge du primaire et 31 % des jeunes en âge du lycée sont hors de l'école.
// Une sortie de l'école est définitive : plus d'études possibles, l'enfant prend une autre voie (travail, rue, bande…).
export const SCOLARITE = [[2, { txt: 'Jamais scolarisé', etudes: -6, sortie: true }], [6, { txt: 'Sortie de l\'école avant le secondaire II', etudes: -3, sortie: true }], [20, { txt: 'Scolarité complète', etudes: 0 }]];
// Le jet de scolarité dépend aussi du pays à l'époque : l'école obligatoire est bien appliquée dans les pays riches.
export const SCOLARITE_REV = { F: -1, II: 2, IS: 4, E: 6 };

// ---------- Hors de l'école : ce que devient l'enfant ----------
// Le d20 (+ niveau de vie) choisit dans l'échelle des voies possibles, de la plus dure à la moins dure ;
// chaque voie y occupe une part proportionnelle à sa fréquence selon le pays, l'époque et le contexte.
// OIT-UNICEF (2021) : 160 millions d'enfants au travail ; UNICEF : 12 millions de mariages d'enfants par an ;
// ONU : des dizaines de milliers d'enfants soldats dans les conflits armés.
const V_ = (k, lab, fx, w) => ({ k, lab, ...fx, w });
export const VOIES_HORS_ECOLE = [
  V_('soldat', 'Enfant soldat dans une armée ou une milice : +1 FOR, -2 SFR, compétence Self-défense', { carac: { FOR: 1, SFR: -2 }, comp: 'Self-défense', soldat: true },
    x => (x.types.has('guerre') ? 2.5 : 0)),
  V_('bande', 'Une bande du quartier : vols et petits trafics, compétence Débrouille', { carac: { SFR: 1 }, comp: 'Débrouille', crime: true },
    x => ({ F: 0.8, II: 1.2, IS: 1.5, E: 1.5 }[x.rev] * (x.types.has('crise') || x.types.has('guerre') ? 1.5 : 1) * (x.femme ? 0.4 : 1))),
  V_('rue', 'La rue : mendicité et débrouille, -1 FOR, compétence Débrouille', { carac: { FOR: -1 }, comp: 'Débrouille', rue: true },
    x => ({ F: 1.5, II: 1.2, IS: 0.8, E: 0.4 }[x.rev] * (x.types.has('guerre') || x.types.has('famine') ? 1.5 : 1) * (x.niveau === 'Extrême pauvreté' ? 2 : 1))),
  V_('mariage', 'Mariée très jeune par la famille : un conjoint imposé (lien 2), -1 SFR', { carac: { SFR: -1 }, proche: { nom: 'Conjoint', type: 'famille', lien: 2 }, mariage: true },
    x => (x.femme ? ({ F: 3, II: 2, IS: 0.8, E: 0.1 }[x.rev]) * (x.annee < 1950 ? 2 : 1) : 0)),
  V_('maison', 'Tâches de la maison et soin des plus petits, compétence Cuisine', { comp: 'Cuisine' },
    x => ({ F: 2, II: 2, IS: 1, E: 0.5 }[x.rev] * (x.femme ? 3 : 0.5))),
  V_('campagne', 'Envoyé travailler aux champs par le régime : +1 FOR, compétence Jardinage', { carac: { FOR: 1 }, comp: 'Jardinage', travail: 'eChamps' },
    x => (x.types.has('revolution') ? 1.5 : 0)),
  V_('travail', 'Travail des enfants : un premier travail se tire ensuite, compétence Débrouille', { comp: 'Débrouille', travail: true },
    x => ({ F: 6, II: 5, IS: 3, E: 2 }[x.rev] * (x.annee < 1950 ? 1.5 : 1))),
];
export function voiesHorsEcole(x) {
  return VOIES_HORS_ECOLE.map(o => ({ ...o, poids: o.w(x) })).filter(o => o.poids > 0);
}
export function choisirVoie(liste, score) {
  const total = liste.reduce((a, o) => a + o.poids, 0);
  const cible = Math.max(0.5, Math.min(19.5, score - 0.5)) / 20 * total;
  let cum = 0;
  for (const o of liste) { cum += o.poids; if (cible < cum) return o; }
  return liste[liste.length - 1];
}
// Hors de l'école, les événements scolaires deviennent des événements de la vie hors de l'école.
export const SANS_ECOLE = {
  'Harcèlement à l\'école': E_('Brimades des plus grands : -1 CHA', { carac: { CHA: -1 } }),
  'Enseignant marquant': E_('Un aîné vous apprend à lire et à compter : +1 ESP', { carac: { ESP: 1 } }),
  'Bourse ou école d\'excellence': E_('Un patron vous prend sous son aile : compétence Négociation', { comp: 'Négociation' }),
  'Décrochage scolaire': E_('Premiers ennuis avec la police : -1 SFR', { carac: { SFR: -1 } }),
  'Excellent élève': E_('Autodidacte : +1 ESP', { carac: { ESP: 1 } }),
  'Un mentor': E_('Un mentor : compétence Leadership', { comp: 'Leadership' }),
};
function E_(txt, fx = {}) { return { txt, ...fx }; }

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
  { id: 'naissance', titre: 'Naissance', age: 0, aide: 'Probabilités mondiales réelles : sur un d20 une face vaut 5 %, sur un d100 une face vaut 1 % (100 = « 00 »). Les 3d6 de caractéristiques sont le potentiel de départ ; l\'enfance les fera bouger. Tirez dans l\'ordre : région, pays, nationalité, puis niveau de vie et religion, qui dépendent du pays.',
    slots: [...Object.entries(NAISSANCE).map(([key, t]) => ({ key, lab: t.lab, dice: t.dice, when: t.when })),
      ...CARACS.map(c => ({ key: c.k, lab: `${c.nom} (${c.k})`, dice: '3d6', noJoker: true, carac: true }))] },
  { id: 'petite', titre: 'Petite enfance (0 à 5 ans)', age: 5, aide: 'Le jet de survie se fait au d100 selon le niveau de vie. L\'événement se lance au d20, plus le modificateur de niveau de vie.',
    slots: [{ key: 'survieEnfant', lab: 'Survie jusqu\'à 5 ans', dice: '1d100', noJoker: true }, { key: 'evPetite', lab: 'Événement de la petite enfance', dice: '1d20', niv: true, ctx: 'petite', event: true }] },
  { id: 'enfance', titre: 'Enfance (6 à 11 ans)', age: 11, aide: 'Scolarité et événement : d20 plus le modificateur de niveau de vie.',
    slots: [{ key: 'scolarite', lab: 'Scolarité', dice: '1d20', niv: true, ctx: 'enfance', ecole: true }, { key: 'qualite', lab: 'Qualité', dice: '1d10' }, { key: 'evEnfance', lab: 'Événement de l\'enfance', dice: '1d20', niv: true, ctx: 'enfance', event: true },
      { key: 'horsEcole', lab: 'Hors de l\'école : ce que devient l\'enfant', dice: '1d20', niv: true, when: d => d.horsEcole?.etape === 'enfance' },
      { key: 'travailEnfance', lab: 'Travail des enfants', dice: '1d20', noJoker: true, when: d => !d.horsEcole && d.precEnfance?.length >= 2 },
      { key: 'metierEnfance', lab: 'Premier travail', dice: '1d20', when: d => d.travailEnfant && typeof d.voieHE?.travail !== 'string' }] },
  { id: 'ado', titre: 'Adolescence (12 à 17 ans)', age: 17, aide: 'Le corps et le caractère se fixent. Le niveau en fin de secondaire II se tire en dernier : 1d20 + ESP + niveau de vie + scolarité + événements + particularité. 6 à 10 : CFC (apprentissage) ; 11 et plus : maturité.',
    slots: [app('taille'), app('silhouette'), app('cheveux'), app('style'), app('signe'), { key: 'defaut', lab: 'Défaut', dice: '1d10' }, { key: 'reve', lab: 'Rêve', dice: '1d20' },
      { key: 'evAdo', lab: 'Événement de l\'adolescence', dice: '1d20', niv: true, ctx: 'ado', event: true },
      { key: 'horsEcoleAdo', lab: 'Hors de l\'école : ce que devient l\'adolescent', dice: '1d20', niv: true, when: d => d.horsEcole?.etape === 'ado' && !d.horsEcole.voieForcee && !d.travailEnfant },
      { key: 'travailAdo', lab: 'Travail avant 18 ans', dice: '1d20', noJoker: true, when: d => !d.travailEnfant && !d.horsEcole && d.precAdo?.length >= 2 },
      { key: 'metierAdo', lab: 'Premier travail', dice: '1d20', when: d => d.travailAdoOk && typeof d.voieHE?.travail !== 'string' },
      { key: 'etudes', lab: 'Fin du secondaire II (apprentissage ou gymnase)', dice: '1d20', ctx: 'ado', when: d => !d.horsEcole }] },
  { id: 'adulte', titre: 'Entrée dans la vie adulte (18 ans)', age: 18, aide: 'Le niveau de vie de naissance fixe l\'épargne de départ (dollars internationaux, PPA). Avec la maturité, un d20 décide entre travail et haute école (HES, HEP, université, EPF). Choisissez d\'abord 3 compétences : le métier précis se tire ensuite, au moment où le personnage commence à travailler, d\'après ses compétences, ses études, son rêve et toute sa fiche ; il changera selon les situations.',
    slots: [{ key: 'epargne', lab: 'Épargne (1d6 × le montant du niveau de vie)', dice: '1d6' },
      { key: 'voie', lab: 'Après la maturité : haute école ou travail', dice: '1d20', when: d => d.lyceeIdx === 2 },
      { key: 'metier', lab: 'Métier (d\'après vos compétences, vos études et votre rêve)', dice: '1d20', when: d => d.travail18 && d.compsChoisies }] },
];
export const ALL_SLOTS = STEPS.flatMap(s => s.slots);

const v = (ch, k) => ch.rolls?.[k]?.v ?? null;

// Après la maturité (table de jeu) : score ≤ 9 travail, 10–15 études courtes, 16 et plus études longues.
export const VOIES = [
  { max: 9, k: 'travail', lab: 'Entrée directe dans le travail' },
  { max: 15, k: 'courtes', lab: 'Bachelor en haute école (HES, HEP ou université, premier emploi à 21 ans)', idx: 3, fin: 21 },
  { max: Infinity, k: 'longues', lab: 'Master à l\'université ou à l\'EPF (premier emploi à 23 ans)', idx: 4, fin: 23 },
];
// Événements qui comptent comme facteurs de précarité pour le travail des enfants.
const EV_PRECAIRES = /Malnutrition|Perte d'un parent|Exil|Travail des enfants|pauvreté du foyer|Petit boulot|Parent à 16|Décrochage/;
// Tout ce qui pèse sur le choix d'un métier : pays (et sa richesse à l'époque), époque, études, caractéristiques, compétences, don, parcours hors de l'école.
export function facteursMetier(ch, d, age, extra = {}) {
  const an = ch.annee ?? anneePartie;
  const anneeTravail = an != null ? an + age : 2000;
  return { rev: d.lieu.famille ? CTX.revenuA(d.lieu.famille, anneeTravail) : 'II', anneeTravail, etudes: d.etudesIdx ?? 0, mods: d.mods,
    comps: [...(ch.compsInnees || []), ...(ch.comps || [])], don: naissanceResult('don', v(ch, 'don'), ch),
    famillePrecedente: d.travailPrecoce?.job.fam, reve: v(ch, 'reve') ? REVES[v(ch, 'reve')] : null,
    horsEcole: !!d.horsEcole, crime: !!d.voieHE?.crime, soldat: !!d.voieHE?.soldat, ...extra };
}
// Sortie de l'école : par la scolarité (enfance), puis par un événement de l'adolescence ou le contexte du pays.
function sortieEcole(ch, d) {
  const sexe = naissanceResult('sexe', v(ch, 'sexe'), ch);
  if (d.scolarite?.sortie) {
    const jamais = d.scolarite.txt === 'Jamais scolarisé';
    d.horsEcole = { etape: 'enfance', age: jamais ? 6 : 9 + (v(ch, 'scolarite') % 3), cause: jamais ? 'jamais scolarisé' : 'sortie de l\'école avant le secondaire II' };
    return;
  }
  const ev = d.events.evAdo;
  if (!ev) return;
  if (ev.quitteEcole) d.horsEcole = { etape: 'ado', age: 14, cause: ev.quitteEcole, voieForcee: ev.voieForcee };
  else if (/^Décrochage scolaire/.test(ev.txt)) d.horsEcole = { etape: 'ado', age: 15, cause: 'décrochage scolaire' };
  else if (sexe === 'Femme' && d.ctx.ado.periodes.some(p => /talibans/.test(p.nom))) d.horsEcole = { etape: 'ado', age: 12, cause: 'école interdite aux filles par les talibans' };
}
// Contexte du tirage de la voie hors de l'école.
function voieHorsEcole(ch, d) {
  const he = d.horsEcole;
  if (!he) return;
  const an = ch.annee ?? anneePartie;
  const tr = d.ctx[he.etape];
  if (he.voieForcee) { d.voieHE = VOIES_HORS_ECOLE.find(o => o.k === he.voieForcee); d.voieHE = { ...d.voieHE, lab: d.voieHE.lab.split(' :')[0], carac: null, comp: null }; return; }
  const key = he.etape === 'enfance' ? 'horsEcole' : 'horsEcoleAdo';
  d.voiesPossibles = voiesHorsEcole({ rev: d.lieu.pays ? CTX.revenuA(d.lieu.pays, an != null ? an + he.age : null) : 'II', types: tr.types, femme: naissanceResult('sexe', v(ch, 'sexe'), ch) === 'Femme',
    annee: an != null ? an + he.age : 2000, niveau: d.origine?.court });
  if (v(ch, key) != null) { d.voieScore = v(ch, key) + d.nivMod; d.voieHE = choisirVoie(d.voiesPossibles, d.voieScore); }
}
// Travail des enfants : possible dès 2 facteurs de précarité réunis (dont guerre, famine ou révolution dans le pays), après la petite enfance ;
// obligatoire hors de l'école quand la voie tirée est le travail.
function travailPrecoce(ch, d) {
  const an = ch.annee ?? anneePartie;
  const base = { niveau: d.origine?.court, rev: d.lieu.pays ? CTX.revenuA(d.lieu.pays, an != null ? an + 6 : null) : d.lieu.famille?.rev, annee: an };
  const evs = k => (d.events[k] && EV_PRECAIRES.test(d.events[k].txt) ? [d.events[k].txt.split(' :')[0].toLowerCase()] : []);
  const he = d.horsEcole, vh = d.voieHE;
  if (d.scolarite && v(ch, 'evEnfance') != null) {
    d.precEnfance = MET.precarite({ ...base, scolarite: d.scolarite.txt, events: [...new Set([...d.ctx.petite.facteurs, ...d.ctx.enfance.facteurs]), ...evs('evPetite'), ...evs('evEnfance')] });
    d.seuilEnfance = MET.seuilTravail(d.precEnfance.length, false);
    if (he?.etape === 'enfance') d.travailEnfant = vh ? !!vh.travail : null;
    else if (v(ch, 'travailEnfance') != null) d.travailEnfant = v(ch, 'travailEnfance') <= d.seuilEnfance;
  }
  if (!d.travailEnfant && v(ch, 'evAdo') != null && d.precEnfance) {
    d.precAdo = [...d.precEnfance, ...d.ctx.ado.facteurs.filter(f => !d.precEnfance.includes(f)), ...evs('evAdo')];
    d.seuilAdo = MET.seuilTravail(d.precAdo.length, true);
    if (he?.etape === 'ado') d.travailAdoOk = vh ? !!vh.travail : null;
    else if (v(ch, 'travailAdo') != null) d.travailAdoOk = v(ch, 'travailAdo') <= d.seuilAdo;
  }
  const key = d.travailEnfant ? 'metierEnfance' : d.travailAdoOk ? 'metierAdo' : null;
  const sexe = naissanceResult('sexe', v(ch, 'sexe'), ch);
  if (!key) return;
  const age = he && vh?.travail ? Math.max(7, he.age) : d.travailEnfant ? 6 + (v(ch, 'travailEnfance') % 6) : 12 + (v(ch, 'travailAdo') % 6);
  // Emploi imposé par la voie (envoyé aux champs) ou tiré au d20.
  if (typeof vh?.travail === 'string') {
    const job = MET.emploi(vh.travail);
    d.travailPrecoce = { age, job, lab: MET.nomEmploi(job, sexe) };
  } else if (v(ch, key) != null) {
    const f = { rev: base.rev || 'II', anneeTravail: an != null ? an + age : 2000, mods: d.mods, comps: ch.compsInnees || [] };
    const job = MET.choisir(MET.candidats(f, { enfant: true }), v(ch, key));
    d.travailPrecoce = { age, job, lab: MET.nomEmploi(job, sexe) };
  }
}

// Calcule tout ce qui découle des jets d'un personnage.
export function derive(ch) {
  const d = { caracs: {}, mods: {}, complet: false };
  d.lieu = lieu(ch);
  d.parentsEtrangers = d.lieu.parentsEtrangers;
  const an = ch.annee ?? anneePartie;
  // Contexte du pays à chaque âge de l'enfance : guerres, révolutions, famines, crises, richesse à l'époque.
  d.ctx = CTX.creation(d.lieu.pays, d.lieu.region, an);
  const nivLab = v(ch, 'niveau') ? naissanceResult('niveau', v(ch, 'niveau'), ch) : null;
  const ori = nivLab ? NIVEAUX[nivLab] : null;
  d.origine = ori;
  const bonus = new Set(ori?.bonus || []);
  if (ori?.choix && ch.origineChoix && ori.choix.includes(ch.origineChoix)) bonus.add(ch.origineChoix);
  d.nivMod = ori ? NIV_MOD[ori.court] : 0;
  // Scolarité : niveau de vie + pays (école obligatoire appliquée ou non) + époque + guerre ou révolution.
  d.ecoleMod = d.lieu.pays ? SCOLARITE_REV[d.ctx.revNaissance] + d.ctx.ecoleEpoque + d.ctx.enfance.malus : 0;
  if (v(ch, 'scolarite') != null) d.scolarite = SCOLARITE.find(([max]) => clamp20(v(ch, 'scolarite') + d.nivMod + d.ecoleMod) <= max)[1];
  d.events = {};
  const evCarac = {}; let evEtudes = 0;
  const TR = { evPetite: 'petite', evEnfance: 'enfance', evAdo: 'ado' };
  const appliquer = eff => {
    for (const [k, x] of Object.entries(eff.carac || {})) evCarac[k] = (evCarac[k] || 0) + x;
    evEtudes += eff.etudes || 0;
  };
  for (const key of EVENT_KEYS) {
    if (v(ch, key) == null) continue;
    const tr = d.ctx[TR[key]];
    const face = clamp20(v(ch, key) + d.nivMod + tr.malus);
    let eff = CTX.evenementContexte(tr, key, face) || EVENEMENTS_ENFANCE[key][face];
    // Déjà hors de l'école : les événements scolaires prennent une autre forme.
    const dejaDehors = key === 'evEnfance' ? d.scolarite?.sortie : key === 'evAdo' ? d.horsEcole : false;
    if (dejaDehors && SANS_ECOLE[eff.txt.split(' :')[0]]) eff = SANS_ECOLE[eff.txt.split(' :')[0]];
    d.events[key] = eff;
    appliquer(eff);
    if (eff.choix && ch.evChoix?.[key]) evCarac[ch.evChoix[key]] = (evCarac[ch.evChoix[key]] || 0) + 1;
    if (key === 'evEnfance') { sortieEcole(ch, d); voieHorsEcole(ch, d); }
  }
  if (!d.horsEcole && d.scolarite) { sortieEcole(ch, d); voieHorsEcole(ch, d); }
  if (!d.horsEcole && d.events.evAdo) { sortieEcole(ch, d); voieHorsEcole(ch, d); }
  if (d.voieHE) appliquer(d.voieHE);
  for (const { k } of CARACS) {
    const base = v(ch, k);
    if (base == null) { d.caracs[k] = null; d.mods[k] = 0; continue; }
    let t = base + (bonus.has(k) ? 1 : 0) - (ori?.malus?.includes(k) ? 1 : 0) + (evCarac[k] || 0) + (ch.caracVie?.[k] || 0);
    t = Math.max(3, Math.min(18, t));
    d.caracs[k] = t;
    d.mods[k] = modOf(t);
  }
  d.bonusTexte = ori ? [...bonus].map(k => '+1 ' + k).concat((ori.malus || []).map(k => '-1 ' + k)).join(', ') : '';
  d.epargne = ori && v(ch, 'epargne') ? v(ch, 'epargne') * ori.ep : null;
  d.age = ch.age ?? AGE_DEPART;
  d.apparence = {};
  for (const [k, a] of Object.entries(APPARENCE)) d.apparence[k] = v(ch, k) ? a.t[v(ch, k)] : null;
  // Mortalité avant 5 ans : niveau de vie, époque, guerre et famine dans le pays.
  if (ori) {
    const tp = d.ctx.petite.types;
    d.seuilSurvie = Math.min(60, Math.max(d.ctx.surviePlancher, Math.round(SURVIE_ENFANT[ori.court] * d.ctx.survieMult)) + (tp.has('guerre') ? 3 : 0) + (tp.has('famine') ? 5 : 0));
  }
  if (v(ch, 'survieEnfant') != null && ori) d.mortEnfant = v(ch, 'survieEnfant') <= d.seuilSurvie;
  travailPrecoce(ch, d);
  d.etudesBonus = d.nivMod + (d.scolarite?.etudes || 0) + evEtudes + d.ctx.ado.malus + (d.travailEnfant ? -4 : d.travailAdoOk ? -2 : 0) + (NEURO_ETUDES[naissanceResult('neuro', v(ch, 'neuro'), ch)] || 0);
  // Hors de l'école : aucun diplôme, et plus aucune étude possible ensuite.
  if (d.horsEcole && (d.horsEcole.etape === 'enfance' || v(ch, 'evAdo') != null)) { d.lyceeIdx = 0; d.etudesIdx = 0; }
  if (!d.horsEcole && v(ch, 'etudes') != null && d.caracs.ESP != null) {
    d.etudesScore = v(ch, 'etudes') + d.mods.ESP + d.etudesBonus;
    d.lyceeIdx = Math.min(2, etudesIndex(d.etudesScore));
    d.etudesIdx = d.lyceeIdx;
  }
  // Guerre ou révolution entre 18 et 23 ans : les universités ferment ou se vident (fermées en Chine pendant la Révolution culturelle).
  const tj = d.ctx.jeune;
  d.voieCtx = tj.periodes.some(p => p.nom === 'la Révolution culturelle') ? -20 : (tj.types.has('guerre') ? -3 : 0) + (tj.types.has('revolution') ? -2 : 0);
  // Entrée dans la vie adulte : avec la maturité, 1d20 + ESP + niveau de vie + avance au lycée − travail précoce − pays pauvre.
  if (d.lyceeIdx === 2 && v(ch, 'voie') != null) {
    d.voieMod = d.mods.ESP + d.nivMod + Math.max(0, Math.floor((d.etudesScore - 11) / 2)) - (d.travailPrecoce ? 3 : 0) - (CTX.revenuA(d.lieu.famille, an != null ? an + 18 : null) === 'F' ? 2 : 0) + d.voieCtx;
    d.voieScore = v(ch, 'voie') + d.voieMod;
    d.voie = VOIES.find(x => d.voieScore <= x.max);
    if (d.voie.idx) { d.etudesIdx = d.voie.idx; d.finEtudes = d.voie.fin; }
  }
  if (d.etudesIdx != null) d.etudes = ETUDES[d.etudesIdx];
  d.travail18 = d.lyceeIdx != null && (d.lyceeIdx < 2 || d.voie?.k === 'travail');
  d.enEtudes = !!d.finEtudes && !ch.metierId;
  // Métier précis : tiré au premier emploi, puis remplacé par ch.metierId quand les situations le changent.
  d.job = ch.metierId ? MET.emploi(ch.metierId)
    : d.travail18 && v(ch, 'metier') != null ? MET.choisir(MET.candidats(facteursMetier(ch, d, AGE_DEPART)), v(ch, 'metier') + d.nivMod) : null;
  d.metier = d.job ? { ...METIERS[d.job.fam], lab: MET.nomEmploi(d.job, naissanceResult('sexe', v(ch, 'sexe'), ch)), famille: METIERS[d.job.fam].lab, mult: d.job.p } : null;
  // Revenu en $ par jour : base du niveau de vie × métier × études (0,8 sans diplôme à 1,2 avec un master) ; étudiant : 0,3 × base.
  if (ori && d.etudesIdx != null && (d.job || d.enEtudes)) {
    d.revenuJour = d.enEtudes ? Math.round(ori.base * 3) / 10 : MET.revenuJour(ori.base, d.job, d.etudesIdx);
    d.salaire = Math.round(d.revenuJour * 30);
  }
  d.qualite = v(ch, 'qualite') ? QUALITES[v(ch, 'qualite')] : null;
  d.defaut = v(ch, 'defaut') ? DEFAUTS[v(ch, 'defaut')] : null;
  d.reve = v(ch, 'reve') ? REVES[v(ch, 'reve')] : null;
  d.naissance = {};
  for (const key of Object.keys(NAISSANCE)) d.naissance[key] = naissanceResult(key, v(ch, key), ch);
  d.competences = [...new Set([d.metier?.comp, ...(ch.compsInnees || []), ...(ch.comps || [])].filter(Boolean))];
  d.besoinChoix = !!(ori?.choix && !ori.choix.includes(ch.origineChoix));
  d.besoinChoixEv = EVENT_KEYS.some(k => d.events[k]?.choix && !ch.evChoix?.[k]);
  d.compsChoisies = (ch.comps || []).length === 3;
  d.pretComps = v(ch, 'epargne') != null && d.lyceeIdx != null && (d.lyceeIdx !== 2 || v(ch, 'voie') != null);
  d.stageDone = STEPS.map(st => st.slots.every(sl => (sl.when && !sl.when(d)) || v(ch, sl.key) != null));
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

export function outcome(nat, total, dd, large = false) {
  if (nat === 20 || (large && nat === 19)) return { k: 'chance', lab: 'Réussite critique', txt: 'Réussite totale. Tirez 1d20 sur la table des réussites critiques du domaine.' };
  if (nat === 1 || (large && nat === 2)) return { k: 'galere', lab: 'Échec critique', txt: 'Échec grave. Tirez 1d20 sur la table des échecs critiques du domaine : les conséquences sont durables.' };
  if (total >= dd + 5) return { k: 'nette', lab: 'Réussite nette', txt: 'Sans contrepartie.' };
  if (total >= dd) return { k: 'reussite', lab: 'Réussite', txt: 'C\'est fait.' };
  if (total >= dd - 4) return { k: 'prix', lab: 'Réussite à un prix', txt: 'C\'est fait, mais ça coûte (temps, argent, Moral, une relation), ou échec simple au choix du joueur.' };
  return { k: 'echec', lab: 'Échec', txt: 'La situation empire.' };
}

// ---------- Critiques : conséquences crues et gros bonus (1d20 par domaine) ----------
// « j » = jours de revenu du personnage. 1 = le pire (échecs), 20 = le meilleur (réussites).
// Une entrée { t, mort: DD } déclenche un jet de survie immédiat : 1d20 + mod FOR contre DD.
// Série : 2e critique du même type dans le chapitre = deux tirages qui s'additionnent ;
// 3e et plus = tirage sur la table Spirale ou Ascension en plus du tirage du domaine.
export const DOMAINES = ['Travail', 'Argent', 'Santé', 'Relations', 'Démarches'];
export const CRITIQUES = {
  echec: {
    Travail: [null,
      { t: 'Accident grave sur le lieu de travail (chute, machine, route) : -3d6 Santé, invalidité possible', mort: 12 },
      'Licencié pour faute grave devant tout le monde : revenu à 0, aucune indemnité, le secteur entier est au courant',
      'Plainte de l\'employeur (vol, sabotage ou erreur lourde, vraie ou non) : procès, -1d6 × 20 j de revenu en frais d\'avocat',
      'Entreprise en faillite du jour au lendemain : revenu à 0, 2 mois de salaire jamais payés',
      'Burn-out : arrêt de 1d6 mois, -1d6 Moral, -1 SFR tant que vous ne changez pas de poste',
      'Harcèlement au travail qui dure des mois : -1d6 Moral par chapitre tant que vous restez, -1 lien avec un proche qui en a assez d\'en entendre parler',
      'Votre poste est remplacé par une machine ou délocalisé : revenu à 0, compétence du métier inutile dans ce pays',
      'Accident du travail : -1d6 Santé, arrêt de 1d4 mois, revenu divisé par 2 pendant ce temps',
      'Faute professionnelle filmée et diffusée sur les réseaux : réputation à 0, désavantage aux jets de travail pendant 2 ans',
      'Rétrogradé : revenu × 0,7',
      'Votre collègue s\'attribue votre travail et obtient votre promotion : -2 Moral, ennemi déclaré au bureau',
      'Erreur qui coûte cher à l\'employeur : retenue de 1d6 × 5 j de revenu, plus de prime pendant 1 an',
      'Mutation forcée à 3 heures de chez vous : -2 créneaux de temps libre par semaine, ou démission',
      'Contrat non renouvelé : revenu à 0 dans 1 mois',
      'Conflit ouvert avec la hiérarchie : mis au placard, désavantage aux jets de travail pendant 6 mois',
      'Heures supplémentaires jamais payées pendant 1 an : -1 créneau de temps libre par semaine, -1d6 Moral',
      'Engueulade en réunion devant toute l\'équipe : -2 Moral',
      'Blessure légère (dos, poignet, brûlure) : -2 Santé, désavantage physique 1 mois',
      'Avertissement écrit dans le dossier : le prochain échec au travail = licenciement',
      'Gros raté gênant, sans suite officielle : -1 Moral, tout le monde en parle pendant un mois'],
    Argent: [null,
      'Ruine totale : épargne à 0, dettes de 1d6 × 50 j de revenu, saisie de tout ce qui a de la valeur',
      'Expulsé de votre logement : à la rue ou chez un proche pendant 1d6 mois, -1d6 Santé, -1d6 Moral',
      'Arnaque sentimentale ou financière : perte de toute l\'épargne, et honte de le dire à quiconque (-2 Moral)',
      'Dette auprès de mauvaises personnes : 1d6 × 20 j de revenu à rembourser avant la fin du chapitre, sinon violences (-2d6 Santé)',
      'Usurpation d\'identité : comptes vidés, crédits ouverts à votre nom, 1d6 mois de démarches pour le prouver',
      'Pari ou investissement désastreux : perte de la moitié de l\'épargne, dépendance au jeu si vous recommencez',
      'Surendettement : dossier en commission, aucun crédit pendant 5 ans, budget imposé',
      'Incendie ou inondation du logement, mal assuré : -1d6 × 30 j de revenu, tout est à racheter',
      'Dette contractée en urgence à taux énorme : -1d6 × 10 j de revenu et 10 % de plus chaque chapitre tant qu\'elle court',
      'Contrôle fiscal : redressement de 1d6 × 10 j de revenu',
      'Panne majeure (voiture, toit, chauffage) : -1d6 × 5 j de revenu tout de suite',
      'Fiché mauvais payeur : aucune location ni crédit pendant 1 an',
      'Cambriolage : -1d6 × 5 j de revenu, -1 Moral, plus jamais tranquille chez vous',
      'Compte bloqué 1 mois : impossible de payer le loyer, pénalités de retard',
      'Amende salée : -1d6 × 3 j de revenu',
      'Un proche vous emprunte de l\'argent et ne le rendra jamais : -1d6 × 5 j de revenu, -1 lien',
      'Abonnements oubliés et frais bancaires : -1d6 j de revenu',
      'Achat compulsif regretté : -1d6 × 2 j de revenu',
      'Portefeuille perdu : -1d6 j de revenu, papiers à refaire',
      'Mois serré : pas de sortie ni de cadeau, -1 Moral'],
    Santé: [null,
      { t: 'Accident de la route ou crise cardiaque : réanimation, séquelles lourdes si vous survivez (-2 FOR définitif)', mort: 15 },
      { t: 'Overdose, intoxication ou tentative de trop : hospitalisation en urgence', mort: 13 },
      'Maladie grave diagnostiquée (cancer, diabète, maladie chronique) : -1 FOR définitif, frais médicaux de 1d6 × 10 j de revenu par chapitre',
      'Dépendance installée (alcool, drogue, jeu, médicaments) : -1 Santé et -1 Moral par chapitre jusqu\'à une cure réussie (SFR DD 15)',
      'Dépression sévère : -2d6 Moral, aucun jet de travail réussi tant que le Moral est sous 5',
      'Agression dans la rue : -2d6 Santé, peur de sortir le soir (désavantage social 6 mois)',
      'Opération ratée ou erreur médicale : -1d6 Santé, douleur chronique',
      'Séquelle durable (dos, articulation, audition) : -1 ADR définitif',
      'Infection mal soignée : hospitalisation, 1d4 semaines perdues, -1d6 × 5 j de revenu',
      'Fracture : -1d6 Santé, plâtre et arrêt de 2 mois',
      'Insomnie chronique : -1 créneau de temps libre par semaine, désavantage aux jets d\'INT pendant 6 mois',
      'Prise ou perte de poids brutale : -1 Moral, -1 Santé',
      'Épuisement : -2 Santé, -1d6 Moral',
      'Frais dentaires ou médicaux imprévus : -1d6 × 5 j de revenu',
      'Allergie ou intolérance découverte à la dure : -2 Santé',
      'Petite blessure qui traîne : désavantage physique 1 mois',
      'Grosse grippe au pire moment : une semaine perdue, -1 Santé',
      'Mauvaise habitude prise (tabac, sucre, écrans) : -1 Santé à chaque chapitre tant qu\'elle dure',
      'Gueule de bois légendaire : un jour perdu, -1 Moral',
      'Frayeur médicale sans suite : -1 Moral le temps des examens'],
    Relations: [null,
      'Un proche meurt brutalement (accident, maladie, violence) : retirez-le, -2d6 Moral, frais d\'obsèques de 1d6 × 5 j de revenu',
      'Divorce ou rupture brutale : le partenaire part avec la moitié de l\'épargne, -2d6 Moral, garde des enfants contestée',
      'Trahison majeure (infidélité, vol, secret honteux révélé) : 2 liens tombent à 0',
      'Violence dans le couple ou la famille : -1d6 Santé, -2d6 Moral, il faut partir ou porter plainte',
      'Un enfant ou un proche coupe tout contact pour des années : lien à 0, -1d6 Moral',
      'Scandale public sur les réseaux : réputation à 0, désavantage aux jets de CHA pendant 1 an',
      'Rupture avec la famille (héritage, religion, choix de vie) : tous les liens familiaux -2',
      'Un proche tombe dans la drogue ou la maladie et dépend de vous : -2 créneaux de temps libre par semaine, -1d6 × 5 j de revenu par chapitre',
      'Votre meilleur ami vous trahit pour de l\'argent ou un poste : lien à 0, ennemi juré',
      'Dispute familiale à un mariage ou un enterrement : -1 lien avec tous les proches présents',
      'Rumeur humiliante dans votre cercle : désavantage aux jets de CHA dans ce cercle pendant 6 mois',
      'Un proche déménage à l\'autre bout du monde : lien -2',
      'Rendez-vous catastrophique qui devient une histoire que tout le monde raconte : -2 Moral',
      'Vous oubliez un moment important (naissance, anniversaire, enterrement) : -2 liens avec ce proche',
      'Colocation ou voisinage infernal : -1 Moral par mois jusqu\'au départ de l\'un des deux',
      'Isolement : plus aucune aide de proche ce chapitre, -2 Moral',
      'Message envoyé à la mauvaise personne : -1 lien, explications gênantes',
      'Dispute bête qui dure : -1 lien',
      'Vous êtes ghosté : -1 Moral',
      'Silence gênant à table pendant des semaines : -1 Moral'],
    Démarches: [null,
      'Prison : 1d6 ans de détention (pour une erreur, une injustice ou une vraie faute). Revenu à 0, tous les liens -2, -2d6 Moral',
      'Expulsion du pays, ou perte du titre de séjour ou de la nationalité : tout recommencer ailleurs',
      'Casier judiciaire : désavantage à tous les jets de travail et de logement pour le reste de la vie',
      'Garde à vue de 48 heures qui tourne mal : -1d6 Moral, -1d6 Santé, avocat à payer (1d6 × 10 j de revenu)',
      'Perte de la garde des enfants, ou enfant placé : lien à 1, -2d6 Moral',
      'Permis de conduire retiré 2 ans : désavantage aux jets de travail si le métier en dépend',
      'Procès perdu : -1d6 × 30 j de revenu',
      'Aides ou droits supprimés pendant 1d6 mois, avec remboursement de 1d6 × 10 j de revenu',
      'Diplôme ou titre non reconnu : le métier qui en dépend est interdit dans ce pays',
      'Dossier perdu par l\'administration : 1d6 mois de retard, revenu bloqué pendant ce temps',
      'Convocation au tribunal comme témoin ou accusé : 1 mois de stress, -2 Moral',
      'Sanction administrative : -1d6 × 3 j de revenu',
      'Contrôle de police humiliant : -2 Moral, désavantage aux démarches pendant 1 mois',
      'Erreur sur votre état civil : vous êtes déclaré mort ou marié par erreur, 1d6 mois pour corriger',
      'Logement social, crèche ou école refusé : 1 an d\'attente de plus',
      'Mauvaise réputation au guichet : désavantage aux démarches pendant 6 mois',
      'Papiers périmés au pire moment : voyage ou embauche annulé',
      'Pénalité de retard : -1d6 j de revenu',
      'Formulaire à refaire trois fois : -1 créneau de temps libre cette semaine',
      'File d\'attente de 6 heures pour rien : -1 Moral'],
  },
  reussite: {
    Travail: [null,
      'Petit compliment du chef : +1 Moral',
      'Bonne évaluation : avantage au prochain jet de travail',
      'Collègue qui devient un allié : +1 proche (lien 2)',
      'Formation payée par l\'employeur : +1 compétence en fin de chapitre',
      'Prime : +1d6 × 3 j de revenu',
      'Horaires aménagés : +1 créneau de temps libre par semaine',
      'Augmentation : revenu × 1,1',
      'CDI ou titularisation : on ne peut plus vous licencier sur un échec simple',
      'Un mentor vous prend sous son aile : +1 compétence, avantage aux jets de travail 6 mois',
      'Prime exceptionnelle : +1d6 × 10 j de revenu',
      'Chasseur de têtes : offre dans le métier de votre choix au même niveau d\'études',
      'Promotion : revenu × 1,5',
      'Projet réussi qui fait parler de vous : réputation +2',
      'Vous montez votre entreprise et elle tient : revenu × 1,5, liberté totale d\'horaires',
      'Expatriation dans un pays plus riche avec contrat : revenu × 2',
      'Promotion de deux échelons d\'un coup : revenu × 2',
      'Prix, brevet ou invention à votre nom : +1d6 × 30 j de revenu, réputation à 5',
      'Votre entreprise est rachetée : +1d6 × 100 j de revenu',
      'Poste de direction : revenu × 3',
      'Le métier de votre rêve vous tombe dessus : rêve réalisé (+5 à la note finale), revenu × 2'],
    Argent: [null,
      'Billet trouvé dans une vieille veste : +1d6 j de revenu',
      'Remboursement oublié : +1d6 × 2 j de revenu',
      'Bonne affaire sur un achat : dépenses -10 % ce chapitre',
      'Dette effacée ou annulée',
      'Revente gagnante : +1d6 × 5 j de revenu',
      'Logement bien moins cher : dépenses -20 % pendant 1 an',
      'Petit revenu complémentaire durable : revenu + 10 %',
      'Placement réussi : épargne + 25 %',
      'Très bonne affaire : +1d6 × 10 j de revenu',
      'Revenu complémentaire durable : revenu + 20 %',
      'Achat immobilier au bon moment : épargne doublée en fin de chapitre',
      'Placement très réussi : épargne + 50 %',
      'Héritage d\'un parent éloigné : +1d6 × 30 j de revenu',
      'Indemnisation d\'un vieux litige : +1d6 × 30 j de revenu',
      'Investissement précoce qui explose (entreprise, crypto, terrain) : épargne × 3',
      'Gros héritage : +1d6 × 100 j de revenu',
      'Gain au loto ou pari fou : +1d6 × 200 j de revenu',
      'Propriétaire sans crédit : plus de loyer pour le reste de la vie',
      'Fortune familiale inattendue : niveau de vie +1 pour le reste de la vie',
      'Jackpot : +1d6 × 500 j de revenu, plus aucun souci d\'argent'],
    Santé: [null,
      'Bonne nuit de sommeil enfin : +1 Moral',
      'Rhume évité : +1 Santé',
      'Bilan de santé parfait : +1 Moral',
      'Bonne habitude installée : avantage aux jets de santé pendant 6 mois',
      '+1d6 Santé',
      'Vous arrêtez une mauvaise habitude pour de bon : +2 Santé',
      'Excellent médecin trouvé : soins rapides et gratuits pendant 1 an',
      '+1d6 Santé et +1d6 Moral',
      'Énergie débordante : +1 créneau de temps libre par semaine pendant 1 an',
      'Guérison complète de tous les maux en cours',
      'Dépendance vaincue : retirez-la, +1d6 Moral',
      'Sport pratiqué à haut niveau amateur : +1 FOR définitif',
      'Maladie détectée très tôt : le prochain échec critique de santé est annulé',
      'Forme exceptionnelle : +1 FOR définitif, +1d6 Santé',
      'Rémission miraculeuse d\'une maladie grave',
      'Vous survivez à un accident qui aurait dû vous tuer : +1 Étincelle, +1d6 Moral',
      'Hygiène de vie parfaite : avantage à tous les jets de survie',
      'Nouveau traitement ou chirurgie réussie : une séquelle définitive disparaît',
      'Corps de fer : +1 FOR et +1 ADR définitifs',
      'Génétique en or : le seuil des jets de survie baisse de 2 pour le reste de la vie'],
    Relations: [null,
      'Message gentil inattendu : +1 Moral',
      'Bon dîner entre amis : +1 lien avec un proche',
      'Voisin serviable : +1 proche (lien 1)',
      'Vieil ami qui reprend contact : +1 proche (lien 2)',
      'Réconciliation : un lien perdu revient à 2',
      '+1 lien avec tous les proches',
      'Soutien de la famille : +1d6 Moral et +1d6 × 5 j de revenu',
      'Contact influent : avantage pour un service demandé',
      'Ami pour la vie : nouveau proche avec un lien de 5',
      'Réconciliation profonde : un lien perdu revient à 4',
      'Un proche vous offre un toit, un prêt ou un emploi',
      'Coup de foudre réciproque',
      'Mariage heureux ou union solide : +1d6 Moral à chaque chapitre tant qu\'il dure',
      'Naissance ou adoption désirée : +1 proche famille (lien 5)',
      'Réseau en or : avantage à tous les jets de CHA pendant 1 an',
      'Votre famille entière se réunit et se soude : +2 liens avec toute la famille',
      'Vous devenez une figure respectée de votre communauté : réputation à 5',
      'Votre conjoint réussit et vous porte : revenu du foyer × 2',
      'Célébrité locale ou en ligne : réputation à 5, +1d6 × 30 j de revenu',
      'Famille et amis soudés pour la vie : tous les liens à 5'],
    Démarches: [null,
      'Dossier accepté du premier coup : +1 Moral',
      'Agent aimable : avantage à la prochaine démarche',
      'Erreur en votre faveur : +1d6 × 2 j de revenu',
      'Dossier traité en un temps record',
      'Aide accordée : +1d6 × 5 j de revenu',
      'Amende annulée',
      'Contact dans l\'administration : avantage aux démarches pendant 1 an',
      'Bourse ou subvention : +1d6 × 10 j de revenu',
      'Logement social ou place en crèche obtenu',
      'Diplôme étranger reconnu : le métier correspondant devient possible',
      'Statut obtenu (titre de séjour, naturalisation, statut protégé)',
      'Casier effacé ou réhabilitation',
      'Procès gagné : +1d6 × 30 j de revenu',
      'Visa pour un pays plus riche, avec droit de travailler',
      'Erreur administrative énorme en votre faveur : +1d6 × 50 j de revenu',
      'Élu ou nommé à un poste public : réputation +3, revenu × 1,5',
      'Double nationalité obtenue : avantage à tous les jets de démarches pour la vie',
      'Indemnisation de l\'État pour une injustice : +1d6 × 100 j de revenu',
      'Loi votée grâce à votre combat : réputation à 5, +1d6 Moral',
      'Vous changez de pays avec tout réglé d\'avance : niveau de vie +1, revenu × 2'],
  },
};

// Série de critiques du même type dans un chapitre : à partir du 3e, la vie bascule.
export const SPIRALE = [null,
  { t: 'Tout s\'effondre : à la rue, sans revenu, sans proche joignable. -2d6 Santé, -2d6 Moral', mort: 12 },
  'Prison : 1d6 × 2 ans de détention. Revenu à 0, liens à 1, épargne à 0',
  { t: 'Dépendance dure (héroïne, alcool, jeu) : -2 Santé et -2 Moral par chapitre jusqu\'à une cure (SFR DD 18)', mort: 10 },
  'Fuite : vous quittez le pays sans rien. Nouveau pays de niveau de vie -1, revenu divisé par 2, aucun proche sur place',
  'Le foyer explose : divorce, enfants partis, maison vendue. Épargne divisée par 2, liens familiaux à 1',
  'Ruine et dettes : épargne à 0, dettes de 1d6 × 100 j de revenu, revenu saisi à moitié jusqu\'au remboursement',
  'Effondrement psychique : hospitalisation de 1d6 mois, -1 SFR définitif, revenu à 0 pendant ce temps',
  'Paria : réputation à 0, désavantage à tous les jets de CHA et de travail pour 5 ans',
  'Engrenage criminel : vous travaillez pour des gens dangereux. Revenu × 2, mais chaque échec critique suivant mène à la prison',
  'Accident qui laisse handicapé : -2 FOR et -1 ADR définitifs, revenu divisé par 2',
  'Dernier sursaut : vous tombez très bas mais une personne vous tend la main. Revenu à 0, un proche à lien 5',
  'Le choc de trop : on perd tout, mais on change. -2d6 Moral, puis avantage à tous les jets de SFR pour le reste de la vie'];
export const ASCENSION = [null,
  'Bonne étoile : +1 Étincelle et +1d6 Moral',
  'Changement de classe sociale : niveau de vie +1 pour le reste de la vie',
  'Vous devenez riche : +1d6 × 300 j de revenu',
  'Carrière fulgurante : revenu × 3',
  'Grand amour, famille heureuse : +1 proche à lien 5, tous les liens familiaux +2',
  'Célébrité nationale : réputation à 5, revenu × 2, plus de vie privée (-1 créneau de temps libre par semaine)',
  'Votre entreprise ou votre œuvre change votre secteur : +1d6 × 500 j de revenu',
  'Pouvoir : élu, dirigeant ou notable influent. Avantage à tous les jets de démarches et de CHA pour 10 ans',
  'Santé de fer à vie : avantage à tous les jets de survie',
  'Rêve réalisé : +5 à la note finale, +2d6 Moral',
  'Vous tirez toute votre famille vers le haut : tous les liens à 5, niveau de vie +1',
  'Vie de légende : revenu × 5, réputation à 5, rêve réalisé'];

export const critTexte = e => (typeof e === 'string' ? e : e?.t || '');
// Étapes de tirage selon le rang dans la série (1er, 2e, 3e+ critique du même type ce chapitre).
export function etapesCritique(type, domaine, rang) {
  const dom = { spec: '1d20', table: CRITIQUES[type][domaine] || CRITIQUES[type].Travail, nom: domaine };
  if (rang <= 1) return [dom];
  if (rang === 2) return [dom, { ...dom }];
  return [{ spec: '1d12', table: type === 'echec' ? SPIRALE : ASCENSION, nom: type === 'echec' ? 'Spirale' : 'Ascension' }, dom];
}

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
// Le premier chapitre adulte va toujours de 18 à 25 ans, quelle que soit la longueur de la partie.
export const PREMIER_CHAPITRE = { de: 18, a: 25 };
export const dureeChapitre = (longueur, age) => (age != null && age < PREMIER_CHAPITRE.a ? PREMIER_CHAPITRE.a - age : (LONGUEURS[longueur] || LONGUEURS.normale).ans);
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
