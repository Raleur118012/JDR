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

// Étapes de création, dans l'ordre. Chaque emplacement se tire avec `dice`.
export const STEPS = [
  { titre: 'Naissance', aide: 'Probabilités mondiales réelles : sur un d20 une face vaut 5 %, sur un d100 une face vaut 1 % (100 = « 00 »). Tirez le sexe avant le daltonisme.',
    slots: Object.entries(NAISSANCE).map(([key, t]) => ({ key, lab: t.lab, dice: t.dice })) },
  { titre: 'Caractéristiques', aide: 'Lancez 3d6 pour chacune. Le total donne un modificateur ajouté aux jets de d20.',
    slots: CARACS.map(c => ({ key: c.k, lab: `${c.nom} (${c.k})`, dice: '3d6' })) },
  { titre: 'Patrimoine', aide: 'Le niveau de vie de naissance donne un bonus et fixe l\'épargne de départ, en dollars internationaux (PPA).',
    slots: [{ key: 'epargne', lab: 'Épargne (1d6 × le montant du niveau de vie)', dice: '1d6' }] },
  { titre: 'Âge et situation', aide: 'Âge : 16 + 2d10 ans.',
    slots: [{ key: 'age', lab: 'Âge (16 + 2d10)', dice: '2d10' }, { key: 'famille', lab: 'Situation familiale', dice: '1d6' }] },
  { titre: 'Apparence', aide: 'Un jet par ligne ; décrivez librement le reste.',
    slots: Object.entries(APPARENCE).map(([key, a]) => ({ key, lab: a.lab, dice: a.dice })) },
  { titre: 'Études et métier', aide: 'Études : 1d20 + modificateur d\'Esprit.',
    slots: [{ key: 'etudes', lab: 'Études (1d20 + ESP)', dice: '1d20' }, { key: 'metier', lab: 'Famille de métier', dice: '1d12' }] },
  { titre: 'Personnalité et rêve', aide: 'Une qualité, un défaut et un rêve, moteur du personnage.',
    slots: [{ key: 'qualite', lab: 'Qualité', dice: '1d10' }, { key: 'defaut', lab: 'Défaut', dice: '1d10' }, { key: 'reve', lab: 'Rêve', dice: '1d6' }] },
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
  for (const { k } of CARACS) {
    const base = v(ch, k);
    if (base == null) { d.caracs[k] = null; d.mods[k] = 0; continue; }
    let t = base + (bonus.has(k) ? 1 : 0) - (ori?.malus?.includes(k) ? 1 : 0);
    t = Math.max(3, Math.min(18, t));
    d.caracs[k] = t;
    d.mods[k] = modOf(t);
  }
  d.bonusTexte = ori ? [...bonus].map(k => '+1 ' + k).concat((ori.malus || []).map(k => '-1 ' + k)).join(', ') : '';
  d.epargne = ori && v(ch, 'epargne') ? v(ch, 'epargne') * ori.ep : null;
  d.age = v(ch, 'age') ? 16 + v(ch, 'age') : null;
  d.famille = v(ch, 'famille') ? FAMILLE[v(ch, 'famille')] : null;
  d.apparence = {};
  for (const [k, a] of Object.entries(APPARENCE)) d.apparence[k] = v(ch, k) ? a.t[v(ch, k)] : null;
  if (v(ch, 'etudes') != null && d.caracs.ESP != null) {
    d.etudesScore = v(ch, 'etudes') + d.mods.ESP;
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
  d.competences = [d.metier?.comp, ...(ch.comps || [])].filter(Boolean);
  d.besoinChoix = !!(ori?.choix && !ori.choix.includes(ch.origineChoix));
  d.complet = ALL_SLOTS.every(s => v(ch, s.key) != null) && !d.besoinChoix && (ch.comps || []).length === 3;
  return d;
}

export function jaugesInitiales(d) {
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
  if (nat === 20) return { k: 'chance', lab: 'Coup de chance', txt: 'Réussite éclatante, plus un bonus inattendu.' };
  if (nat === 1) return { k: 'galere', lab: 'Galère', txt: 'Échec spectaculaire, avec une conséquence qui lance une nouvelle situation.' };
  if (total >= dd + 5) return { k: 'nette', lab: 'Réussite nette', txt: 'Sans contrepartie.' };
  if (total >= dd) return { k: 'reussite', lab: 'Réussite', txt: 'C\'est fait.' };
  if (total >= dd - 4) return { k: 'prix', lab: 'Réussite à un prix', txt: 'C\'est fait, mais ça coûte (temps, argent, Moral, une gaffe), ou échec simple au choix du joueur.' };
  return { k: 'echec', lab: 'Échec', txt: 'La situation empire un peu.' };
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
