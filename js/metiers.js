// Métiers précis : fixés quand le personnage commence à travailler, d'après toute sa fiche,
// puis modifiés par les situations (promotion, licenciement, reconversion).
// Familles = METIERS de rules.js (1 à 13). p = multiplicateur de revenu (et rang dans l'échelle).
// w = fréquence selon le groupe de revenu du pays (F faible, II intermédiaire inférieur, IS supérieur, E élevé).
// Ordres de grandeur : OIT, emploi par secteur (2023) ; l'agriculture pèse environ 60 % des emplois
// dans les pays à faible revenu et moins de 3 % dans les pays à revenu élevé ; 70 % du travail des enfants est agricole.

const J = (id, nom, f, fam, et, p, w = {}, o = {}) => ({ id, nom, f: f || nom, fam, et, p, w: { F: 1, II: 1, IS: 1, E: 1, ...w }, ...o });

export const EMPLOIS = [
  // Agriculture et pêche
  J('ouvAgri', 'Ouvrier agricole', 'Ouvrière agricole', 13, [0, 2], 0.5, { F: 6, II: 4, IS: 1.5, E: 0.3 }, { carac: 'FOR' }),
  J('paysan', 'Petit paysan', 'Petite paysanne', 13, [0, 2], 0.6, { F: 10, II: 5, IS: 1.5, E: 0.2 }, { carac: 'FOR' }),
  J('pecheur', 'Pêcheur', 'Pêcheuse', 13, [0, 1], 0.7, { F: 1.5, II: 1.5, IS: 0.7, E: 0.2 }, { carac: 'FOR' }),
  J('exploitant', 'Agriculteur exploitant', 'Agricultrice exploitante', 13, [1, 3], 1.1, { F: 0.3, II: 0.6, IS: 0.8, E: 0.6 }, { carac: 'INT' }),
  J('agronome', 'Ingénieur agronome', 'Ingénieure agronome', 13, [4, 4], 1.9, { F: 0.3, II: 0.5, IS: 0.6, E: 0.4 }, { carac: 'ESP' }),
  // Commerce et vente
  J('ambulant', 'Vendeur ambulant', 'Vendeuse ambulante', 2, [0, 1], 0.5, { F: 4, II: 3, IS: 1, E: 0.1 }, { carac: 'CHA' }),
  J('caissier', 'Caissier', 'Caissière', 2, [0, 2], 0.8, { F: 0.2, II: 0.8, IS: 2, E: 2.5 }, { carac: 'SFR', de: 1930 }),
  J('vendeur', 'Vendeur en boutique', 'Vendeuse en boutique', 2, [0, 2], 0.9, { F: 0.6, II: 1.5, IS: 2.5, E: 2.5 }, { carac: 'CHA' }),
  J('commercant', 'Commerçant', 'Commerçante', 2, [0, 3], 1.2, { F: 1.5, II: 1.5, IS: 1, E: 0.7 }, { carac: 'CHA' }),
  J('commercial', 'Commercial', 'Commerciale', 2, [2, 4], 1.5, { F: 0.2, II: 0.6, IS: 1, E: 1.5 }, { carac: 'CHA' }),
  // Restauration et hôtellerie
  J('plongeur', 'Plongeur', 'Plongeuse', 3, [0, 1], 0.6, { E: 1.2 }, { carac: 'FOR' }),
  J('serveur', 'Serveur', 'Serveuse', 3, [0, 2], 0.8, { F: 0.6, IS: 1.5, E: 1.8 }, { carac: 'CHA' }),
  J('cuisinier', 'Cuisinier', 'Cuisinière', 3, [0, 2], 0.9, { IS: 1.3, E: 1.3 }, { carac: 'ADR', comp: 'Cuisine' }),
  J('receptionniste', 'Réceptionniste d\'hôtel', null, 3, [2, 3], 1.0, { F: 0.3, II: 0.7, IS: 1, E: 1 }, { carac: 'CHA' }),
  // Bâtiment, artisanat et industrie
  J('manoeuvre', 'Manœuvre de chantier', null, 4, [0, 1], 0.7, { F: 2, II: 2.5, IS: 1.5, E: 0.8 }, { carac: 'FOR' }),
  J('macon', 'Maçon', 'Maçonne', 4, [0, 2], 0.9, { F: 1, II: 1.5, IS: 1.5, E: 1 }, { carac: 'FOR' }),
  J('couturier', 'Couturier', 'Couturière', 4, [0, 2], 0.7, { F: 2, II: 3, IS: 1, E: 0.2 }, { carac: 'ADR' }),
  J('ouvrier', 'Ouvrier d\'usine', 'Ouvrière d\'usine', 4, [0, 2], 0.9, { F: 0.4, II: 2, IS: 3, E: 1.5 }, { carac: 'ADR' }),
  J('boulanger', 'Boulanger', 'Boulangère', 4, [1, 2], 1.0, { F: 0.5, II: 0.8, IS: 1, E: 1 }, { carac: 'ADR' }),
  J('electricien', 'Électricien', 'Électricienne', 4, [1, 3], 1.1, { F: 0.3, II: 0.7, IS: 1, E: 1.2 }, { carac: 'ADR', de: 1910 }),
  J('mecanicien', 'Mécanicien', 'Mécanicienne', 4, [1, 2], 1.0, { F: 0.7, II: 1, IS: 1.2, E: 1 }, { carac: 'ADR', de: 1915 }),
  // Transport et logistique
  J('porteur', 'Porteur au marché', 'Porteuse au marché', 5, [0, 1], 0.5, { F: 2, II: 1.5, IS: 0.3, E: 0.05 }, { carac: 'FOR' }),
  J('taxi', 'Chauffeur de taxi', 'Chauffeuse de taxi', 5, [0, 2], 0.8, { F: 1.2, II: 1.5, IS: 1, E: 0.6 }, { carac: 'ADR', de: 1915 }),
  J('livreur', 'Livreur', 'Livreuse', 5, [0, 2], 0.8, { IS: 1.2, E: 1.2 }, { carac: 'FOR' }),
  J('routier', 'Chauffeur routier', 'Chauffeuse routière', 5, [1, 2], 1.0, { F: 0.5, II: 0.8, IS: 1.2, E: 1 }, { carac: 'SFR', de: 1925 }),
  J('cariste', 'Cariste en entrepôt', null, 5, [1, 2], 0.9, { F: 0.1, II: 0.4, IS: 1, E: 1.3 }, { carac: 'ADR', de: 1950 }),
  // Santé et social
  J('domestique', 'Employé de maison', 'Employée de maison', 6, [0, 1], 0.6, { F: 2, II: 2.5, IS: 1.5, E: 0.5 }, { carac: 'SFR' }),
  J('aideSoignant', 'Aide-soignant', 'Aide-soignante', 6, [1, 2], 1.0, { F: 0.3, II: 0.6, IS: 1, E: 1.5 }, { carac: 'SFR' }),
  J('infirmier', 'Infirmier', 'Infirmière', 6, [3, 3], 1.3, { F: 0.4, II: 0.7, IS: 1, E: 1.3 }, { carac: 'SFR' }),
  J('educateur', 'Éducateur spécialisé', 'Éducatrice spécialisée', 6, [3, 3], 1.1, { F: 0.2, II: 0.4, IS: 0.8, E: 1 }, { carac: 'CHA' }),
  J('medecin', 'Médecin', null, 6, [4, 4], 2.8, { F: 0.3, II: 0.5, IS: 0.8, E: 1 }, { carac: 'ESP' }),
  // Bureau et administration
  J('accueil', 'Agent d\'accueil', 'Agente d\'accueil', 7, [2, 2], 1.0, { F: 0.3, II: 0.7, IS: 1, E: 1.2 }, { carac: 'CHA' }),
  J('secretaire', 'Secrétaire', null, 7, [2, 3], 1.1, { F: 0.3, II: 0.7, IS: 1, E: 1.2 }, { carac: 'ADR', a: 2015 }),
  J('assistantAdmin', 'Assistant administratif', 'Assistante administrative', 7, [2, 3], 1.1, { F: 0.3, II: 0.7, IS: 1, E: 1.2 }, { carac: 'ADR', de: 1990 }),
  J('comptable', 'Comptable', null, 7, [3, 4], 1.4, { F: 0.3, II: 0.6, IS: 1, E: 1.2 }, { carac: 'ESP' }),
  J('banque', 'Conseiller bancaire', 'Conseillère bancaire', 7, [3, 4], 1.5, { F: 0.2, II: 0.5, IS: 0.9, E: 1 }, { carac: 'CHA' }),
  J('juriste', 'Juriste', null, 7, [4, 4], 1.8, { F: 0.2, II: 0.4, IS: 0.8, E: 1 }, { carac: 'ESP' }),
  // Numérique
  J('saisie', 'Opérateur de saisie', 'Opératrice de saisie', 8, [2, 2], 1.0, { F: 0.2, II: 0.6, IS: 1, E: 1 }, { carac: 'ADR', de: 1960, a: 2000 }),
  J('techInfo', 'Technicien informatique', 'Technicienne informatique', 8, [2, 3], 1.4, { F: 0.2, II: 0.6, IS: 1, E: 1.2 }, { carac: 'ESP', de: 1975, enLigne: true }),
  J('graphiste', 'Graphiste', null, 8, [3, 3], 1.2, { F: 0.1, II: 0.4, IS: 0.8, E: 1 }, { carac: 'ADR', de: 1988, enLigne: true }),
  J('developpeur', 'Développeur', 'Développeuse', 8, [3, 4], 1.8, { F: 0.1, II: 0.5, IS: 0.9, E: 1.3 }, { carac: 'ESP', de: 1980, enLigne: true }),
  J('data', 'Spécialiste des données', null, 8, [4, 4], 2.2, { F: 0.05, II: 0.3, IS: 0.6, E: 1 }, { carac: 'ESP', de: 2010, enLigne: true }),
  // Éducation et recherche
  J('animateur', 'Animateur', 'Animatrice', 9, [2, 3], 0.9, { F: 0.3, II: 0.6, IS: 1, E: 1 }, { carac: 'CHA' }),
  J('instituteur', 'Instituteur', 'Institutrice', 9, [3, 3], 1.2, { F: 0.8, II: 1, IS: 1, E: 1 }, { carac: 'CHA' }),
  J('professeur', 'Professeur', null, 9, [4, 4], 1.4, { F: 0.5, II: 0.8, IS: 1, E: 1 }, { carac: 'ESP' }),
  J('chercheur', 'Chercheur', 'Chercheuse', 9, [4, 4], 1.7, { F: 0.1, II: 0.2, IS: 0.4, E: 0.6 }, { carac: 'ESP' }),
  // Fonction publique et sécurité
  J('soldat', 'Soldat', null, 10, [0, 2], 0.9, { F: 1, II: 1, IS: 0.8, E: 0.5 }, { carac: 'FOR' }),
  J('agentMunicipal', 'Agent municipal', 'Agente municipale', 10, [1, 2], 1.0, { F: 0.4, II: 0.7, IS: 1, E: 1 }, { carac: 'SFR' }),
  J('policier', 'Policier', 'Policière', 10, [2, 3], 1.2, { F: 0.5, II: 0.8, IS: 1, E: 1 }, { carac: 'SFR' }),
  J('pompier', 'Pompier', null, 10, [2, 3], 1.2, { F: 0.2, II: 0.5, IS: 0.8, E: 0.8 }, { carac: 'FOR' }),
  J('fonctionnaire', 'Cadre de la fonction publique', null, 10, [4, 4], 1.6, { F: 0.4, II: 0.6, IS: 0.8, E: 0.8 }, { carac: 'ESP' }),
  // Arts, culture et médias
  J('musicien', 'Musicien', 'Musicienne', 11, [0, 4], 0.9, { F: 0.4, II: 0.4, IS: 0.4, E: 0.4 }, { carac: 'ADR', don: ['Oreille musicale', 'Voix remarquable'] }),
  J('artisanArt', 'Artisan d\'art', null, 11, [1, 3], 0.9, { F: 0.5, II: 0.5, IS: 0.5, E: 0.4 }, { carac: 'ADR' }),
  J('photographe', 'Photographe', null, 11, [2, 3], 1.0, { F: 0.1, II: 0.3, IS: 0.4, E: 0.5 }, { carac: 'INT', de: 1900 }),
  J('journaliste', 'Journaliste', null, 11, [3, 4], 1.3, { F: 0.1, II: 0.3, IS: 0.5, E: 0.6 }, { carac: 'INT' }),
  J('influenceur', 'Créateur de contenu', 'Créatrice de contenu', 11, [2, 4], 1.2, { F: 0.05, II: 0.2, IS: 0.3, E: 0.3 }, { carac: 'CHA', de: 2008, enLigne: true }),
  // Cadre ou indépendant
  J('patron', 'Patron d\'une petite affaire', 'Patronne d\'une petite affaire', 12, [0, 3], 1.6, { F: 0.4, II: 0.6, IS: 0.6, E: 0.5 }, { carac: 'CHA' }),
  J('chefEquipe', 'Chef d\'équipe', 'Cheffe d\'équipe', 12, [2, 3], 1.5, { F: 0.3, II: 0.6, IS: 0.8, E: 0.8 }, { carac: 'CHA' }),
  J('ingenieur', 'Ingénieur', 'Ingénieure', 12, [4, 4], 2.2, { F: 0.2, II: 0.5, IS: 0.8, E: 1 }, { carac: 'ESP' }),
  J('manager', 'Manager', null, 12, [3, 4], 2.2, { F: 0.1, II: 0.4, IS: 0.7, E: 1 }, { carac: 'CHA' }),
  J('avocat', 'Avocat', 'Avocate', 12, [4, 4], 2.5, { F: 0.1, II: 0.3, IS: 0.5, E: 0.6 }, { carac: 'CHA' }),
  J('entrepreneur', 'Chef d\'entreprise', 'Cheffe d\'entreprise', 12, [2, 4], 2.8, { F: 0.05, II: 0.1, IS: 0.2, E: 0.3 }, { carac: 'CHA' }),
  // Sport (rare : il faut un vrai talent ou un entraînement sérieux)
  J('sportif', 'Sportif professionnel', 'Sportive professionnelle', 11, [0, 4], 1.4, { F: 0.03, II: 0.05, IS: 0.08, E: 0.1 }, { carac: 'FOR', don: ['Talent sportif', 'Endurance hors norme'] }),
  J('coach', 'Entraîneur sportif', 'Entraîneuse sportive', 9, [1, 3], 1.0, { F: 0.1, II: 0.3, IS: 0.6, E: 0.8 }, { carac: 'FOR' }),
  // Hors la loi : seulement pour qui a grandi dans une bande ou dans une milice.
  J('trafiquant', 'Petit trafiquant', 'Petite trafiquante', 2, [0, 1], 1.1, { F: 0.4, II: 0.6, IS: 0.8, E: 0.8 }, { carac: 'INT', crime: true }),
  J('receleur', 'Receleur', 'Receleuse', 2, [0, 1], 0.9, { F: 0.4, II: 0.5, IS: 0.6, E: 0.6 }, { carac: 'CHA', crime: true }),
  J('milicien', 'Milicien', 'Milicienne', 10, [0, 1], 0.7, { F: 1, II: 1, IS: 0.5, E: 0.1 }, { carac: 'FOR', soldat: true }),
];

// Compétences utiles à chaque métier : avoir l'une d'elles rend le métier bien plus probable,
// surtout quand on l'obtient par une réussite (embauche, promotion, reconversion).
export const COMPS_METIER = {
  ouvAgri: ['Travail de force', 'Jardinage'], paysan: ['Jardinage', 'Travail de force', 'Débrouille'], pecheur: ['Natation', 'Orientation et survie'],
  exploitant: ['Jardinage', 'Comptabilité', 'Flair pour les affaires'], agronome: ['Sciences', 'Jardinage'],
  trafiquant: ['Débrouille', 'Négociation', 'Lire les gens'], receleur: ['Débrouille', 'Vente'], milicien: ['Self-défense', 'Orientation et survie'],
  ambulant: ['Vente', 'Débrouille', 'Négociation'], caissier: ['Patience', 'Comptabilité'], vendeur: ['Vente', 'Négociation'],
  commercant: ['Vente', 'Flair pour les affaires', 'Comptabilité'], commercial: ['Vente', 'Négociation', 'Prise de parole'],
  plongeur: ['Travail de force', 'Patience'], serveur: ['Humour', 'Patience', 'Langue étrangère'], cuisinier: ['Cuisine', 'Gestion du stress'],
  receptionniste: ['Langue étrangère', 'Diplomatie', 'Paperasse'],
  manoeuvre: ['Travail de force'], macon: ['Travail de force', 'Bricolage'], couturier: ['Couture'], ouvrier: ['Mécanique', 'Travail de force'],
  boulanger: ['Cuisine'], electricien: ['Bricolage', 'Mécanique'], mecanicien: ['Mécanique', 'Bricolage', 'Conduite'],
  porteur: ['Travail de force', 'Randonnée et endurance'], taxi: ['Conduite', 'Orientation et survie'], livreur: ['Conduite', 'Sport'],
  routier: ['Conduite', 'Patience'], cariste: ['Conduite', 'Mécanique'],
  domestique: ['Cuisine', 'Patience'], aideSoignant: ['Premiers secours', 'Patience'], infirmier: ['Premiers secours', 'Sciences', 'Gestion du stress'],
  educateur: ['Pédagogie', 'Lire les gens', 'Patience'], medecin: ['Sciences', 'Premiers secours', 'Lire les gens'],
  accueil: ['Diplomatie', 'Langue étrangère'], secretaire: ['Paperasse', 'Informatique'], assistantAdmin: ['Paperasse', 'Informatique'],
  comptable: ['Comptabilité', 'Paperasse'], banque: ['Comptabilité', 'Vente', 'Flair pour les affaires'], juriste: ['Droit', 'Paperasse'],
  saisie: ['Informatique', 'Patience'], techInfo: ['Informatique', 'Programmation'], graphiste: ['Dessin', 'Informatique', 'Créativité'],
  developpeur: ['Programmation', 'Informatique'], data: ['Programmation', 'Sciences'],
  animateur: ['Pédagogie', 'Humour', 'Sport'], instituteur: ['Pédagogie', 'Patience'], professeur: ['Pédagogie', 'Culture générale', 'Prise de parole'],
  chercheur: ['Sciences', 'Culture générale'],
  soldat: ['Self-défense', 'Sport', 'Orientation et survie'], agentMunicipal: ['Paperasse', 'Diplomatie'], policier: ['Self-défense', 'Lire les gens', 'Conduite'],
  pompier: ['Premiers secours', 'Sport', 'Gestion du stress'], fonctionnaire: ['Droit', 'Paperasse', 'Leadership'],
  musicien: ['Musique', 'Danse'], artisanArt: ['Créativité', 'Dessin', 'Couture', 'Bricolage'], photographe: ['Créativité', 'Dessin'],
  journaliste: ['Culture générale', 'Prise de parole', 'Langue étrangère'], influenceur: ['Réseaux sociaux', 'Humour', 'Séduction'],
  patron: ['Flair pour les affaires', 'Comptabilité', 'Négociation'], chefEquipe: ['Leadership', 'Diplomatie'], ingenieur: ['Sciences', 'Programmation'],
  manager: ['Leadership', 'Négociation', 'Prise de parole'], avocat: ['Droit', 'Prise de parole', 'Négociation'],
  entrepreneur: ['Flair pour les affaires', 'Leadership', 'Négociation'],
  sportif: ['Sport', 'Natation', 'Randonnée et endurance'], coach: ['Sport', 'Pédagogie'],
};
EMPLOIS.forEach(j => { j.cs = COMPS_METIER[j.id] || []; });

// Rêves qui passent par un métier : le personnage vise ces métiers quand il décroche un poste par une réussite.
export const REVE_METIERS = {
  'Ouvrir son propre commerce': ['commercant', 'patron', 'boulanger'],
  'Diriger une entreprise': ['entrepreneur', 'manager', 'patron'],
  'Devenir célèbre': ['influenceur', 'musicien', 'sportif', 'journaliste'],
  'Monter sur scène': ['musicien'],
  'Devenir champion dans un sport': ['sportif', 'coach'],
  'Écrire un livre': ['journaliste', 'chercheur', 'professeur'],
  'S\'engager pour une cause': ['educateur', 'journaliste', 'fonctionnaire', 'infirmier'],
  'Vivre au calme près de la nature': ['exploitant', 'agronome', 'paysan', 'pecheur'],
  'Construire sa maison de ses mains': ['macon', 'electricien'],
  'Devenir riche': ['entrepreneur', 'avocat', 'medecin', 'banque'],
  'Décrocher un diplôme prestigieux': ['medecin', 'avocat', 'chercheur', 'ingenieur'],
  'Changer de métier': [],
};
// Rêves réalisés dès que le personnage exerce l'un de ces métiers.
export const REVE_PAR_METIER = {
  'Ouvrir son propre commerce': ['commercant', 'patron', 'boulanger'],
  'Diriger une entreprise': ['entrepreneur', 'manager', 'patron'],
  'Monter sur scène': ['musicien'],
  'Devenir champion dans un sport': ['sportif'],
  'Vivre au calme près de la nature': ['exploitant', 'paysan', 'pecheur'],
};
export const correspondances = (j, comps) => (j.cs || []).filter(c => comps?.includes(c));

// Travail des enfants (OIT-UNICEF 2021) : 160 millions d'enfants, 70 % dans l'agriculture, 20 % dans les services, 10 % dans l'industrie.
export const EMPLOIS_ENFANT = [
  J('eChamps', 'Aide aux champs de la famille', null, 13, [0, 4], 0.3, { F: 8, II: 6, IS: 3, E: 1 }, { carac: 'FOR' }),
  J('eTroupeau', 'Gardien de troupeau', 'Gardienne de troupeau', 13, [0, 4], 0.3, { F: 3, II: 2, IS: 1, E: 0.2 }, { carac: 'SFR' }),
  J('eRue', 'Petit vendeur des rues', 'Petite vendeuse des rues', 2, [0, 4], 0.35, { F: 2, II: 2, IS: 1.5, E: 0.5 }, { carac: 'CHA' }),
  J('eMaison', 'Petite bonne chez des voisins', null, 6, [0, 4], 0.3, { F: 2, II: 2, IS: 1, E: 0.3 }, { carac: 'SFR' }),
  J('eCireur', 'Cireur de chaussures', 'Cireuse de chaussures', 5, [0, 4], 0.3, { F: 1, II: 1, IS: 0.5, E: 0.2 }, { carac: 'CHA' }),
  J('eAtelier', 'Apprenti dans un atelier', 'Apprentie dans un atelier', 4, [0, 4], 0.35, { F: 1, II: 1.5, IS: 1, E: 0.5 }, { carac: 'ADR' }),
  J('eMine', 'Enfant à la mine ou à la carrière', null, 4, [0, 4], 0.4, { F: 0.6, II: 0.4, IS: 0.2, E: 0.1 }, { carac: 'FOR', danger: true }),
  J('eDechets', 'Ramasseur de déchets à recycler', 'Ramasseuse de déchets à recycler', 5, [0, 4], 0.25, { F: 1, II: 1, IS: 0.4, E: 0.05 }, { carac: 'FOR' }),
];
export const CHOMAGE = { id: 'chomage', nom: 'Sans emploi, en recherche', f: 'Sans emploi, en recherche', fam: 1, et: [0, 4], p: 0.3, w: {} };
const TOUS = [...EMPLOIS, ...EMPLOIS_ENFANT, CHOMAGE];
export const emploi = id => TOUS.find(j => j.id === id) || null;
export const nomEmploi = (j, sexe) => (j ? (sexe === 'Femme' ? j.f : j.nom) : null);

// Facteurs de précarité : plus il y en a, plus le travail précoce est probable (2 facteurs au minimum).
export function precarite(f) {
  const l = [];
  if (f.niveau === 'Extrême pauvreté') l.push('extrême pauvreté', 'extrême pauvreté');
  if (f.rev === 'F') l.push('pays à faible revenu');
  if (f.annee != null && f.annee < 1950) l.push('naissance avant 1950');
  if (f.scolarite === 'Jamais scolarisé') l.push('jamais scolarisé', 'jamais scolarisé');
  else if (f.scolarite === 'Sortie de l\'école avant le secondaire II') l.push('école quittée tôt');
  for (const e of f.events) l.push(e);
  return l;
}
// Seuil du d20 de travail précoce : 2 facteurs → 3 ou moins (15 %), puis +3 par facteur, plafonné à 15.
export const seuilTravail = (n, ado) => (n < 2 ? 0 : Math.min(15, 3 * (n - 1) + (ado ? 3 : 0)));

// Candidats et poids selon la fiche : études, pays, époque, caractéristiques, compétences, don.
export function candidats(f, { enfant = false, sauf = null, famille = null, etudesBonus = 0, reussite = false } = {}) {
  const liste = enfant ? EMPLOIS_ENFANT : EMPLOIS;
  const reves = REVE_METIERS[f.reve] || [];
  const out = [];
  for (const j of liste) {
    if (sauf && j.id === sauf) continue;
    if (famille != null && j.fam === famille) continue;
    if (!enfant && (f.etudes < j.et[0] || f.etudes > j.et[1] + etudesBonus)) continue;
    if (j.de && f.anneeTravail < j.de) continue;
    if (j.a && f.anneeTravail > j.a) continue;
    if (j.id === 'sportif' && !(f.comps?.includes('Sport') || (f.don && [].concat(j.don).includes(f.don)))) continue;
    if ((j.crime && !f.crime) || (j.soldat && !f.soldat)) continue;
    let w = j.w[f.rev] ?? 1;
    if (j.crime || j.soldat) w *= 4;
    const m = f.mods?.[j.carac] ?? 0;
    if (m >= 2) w *= 1.8; else if (m >= 1) w *= 1.3; else if (m <= -2) w *= 0.4; else if (m <= -1) w *= 0.7;
    if (j.comp && f.comps?.includes(j.comp)) w *= 2;
    if (j.don && f.don && [].concat(j.don).includes(f.don)) w *= 4;
    if (f.famillePrecedente && j.fam === f.famillePrecedente) w *= 2;
    // Compétences : chaque compétence utile au métier le rend plus probable.
    const nb = enfant ? 0 : correspondances(j, f.comps).length;
    w *= nb ? 1 + (reussite ? 3 : 1.5) * nb : (reussite ? 0.35 : 1);
    // Études : une réussite mène à un poste à la hauteur du diplôme, pas en dessous.
    if (!enfant && reussite && f.etudes >= 2 && j.et[1] < f.etudes) w *= 0.15;
    if (!enfant && reussite && j.et[0] >= Math.max(1, f.etudes - 1)) w *= 1.6;
    // Rêve : le personnage vise les métiers qui le rapprochent de son rêve.
    if (reves.includes(j.id)) w *= reussite ? 4 : 1.5;
    if (w > 0) out.push({ ...j, poids: w, nbComp: nb });
  }
  return out.sort((a, b) => a.p - b.p || a.id.localeCompare(b.id));
}
// Le d20 choisit dans l'échelle des métiers possibles, du moins bien payé au mieux payé,
// chaque métier occupant une part proportionnelle à sa fréquence réelle. Le score peut dépasser 1–20.
export function choisir(liste, score) {
  if (!liste.length) return CHOMAGE;
  const total = liste.reduce((a, j) => a + j.poids, 0);
  const cible = Math.max(0.5, Math.min(19.5, score - 0.5)) / 20 * total;
  let cum = 0;
  for (const j of liste) { cum += j.poids; if (cible < cum) return j; }
  return liste[liste.length - 1];
}
export const revenuJour = (base, j, etudesIdx) => Math.round(base * j.p * (0.8 + 0.1 * (etudesIdx ?? 0)) * 10) / 10;

// Évolution du métier après une situation de travail. Renvoie { type, job, txt } ou null.
const PROMO_IDS = ['embauche', 'augmentation', 'reve', 'techno', 'reconversion'];
export function evolution({ sit, out, niveau, kept, job, f }) {
  if (sit.dom !== 'Travail') return null;
  const ok = ['chance', 'nette', 'reussite'].includes(out);
  const sansEmploi = !job || job.id === 'chomage';
  if (sansEmploi) {
    if (!ok && out !== 'prix') return null;
    const j = choisir(candidats(f, { reussite: true }), kept + (out === 'chance' ? 6 : out === 'nette' ? 3 : 0));
    return j.id === 'chomage' ? null : { type: 'embauche', job: j, txt: 'Vous retrouvez un emploi' };
  }
  if (out === 'galere' || (sit.id === 'restructuration' && out === 'echec' && niveau !== 'prudente')) {
    return { type: 'perte', job: CHOMAGE, txt: 'Vous perdez votre emploi' };
  }
  if (sit.id === 'reconversion' && ok) {
    const j = choisir(candidats(f, { famille: job.fam, etudesBonus: 1, reussite: true }), kept + 2);
    return j.id === 'chomage' ? null : { type: 'reconversion', job: j, txt: 'Reconversion réussie' };
  }
  if (out === 'chance' || (ok && niveau === 'audacieuse' && PROMO_IDS.includes(sit.id))) {
    const plus = candidats({ ...f, famillePrecedente: job.fam }, { etudesBonus: 1, reussite: true }).filter(j => j.p > job.p);
    if (!plus.length) return null;
    // Les postes les plus en lien avec les compétences, les études et le rêve d'abord.
    const pool = [...plus].sort((a, b) => b.poids - a.poids).slice(0, 3).sort((a, b) => a.p - b.p);
    const j = pool[out === 'chance' ? pool.length - 1 : 0];
    return { type: 'promotion', job: j, txt: 'Promotion' };
  }
  return null;
}
