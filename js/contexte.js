// Contexte historique du pays : guerres, révolutions, dictatures, famines, crises et épidémies, année par année,
// et groupe de revenu du pays à l'époque. Sert à la création du personnage (tirages adaptés au pays et à la période)
// et aux situations de la vie adulte. Dates : ordres de grandeur des manuels d'histoire (UCDP/PRIO pour les conflits) ;
// les effets sur les jets sont des valeurs de jeu.

// type : guerre, revolution, dictature, famine, crise, epidemie, segregation.
// cible : { pays: [...] } ou { regions: [...], sauf: [...] } ; sans cible : le monde entier.
const P = (type, de, a, cible, nom, txt) => ({ type, de, a, ...(cible || {}), nom, txt });
const EST = ['Pologne', 'Tchéquie', 'Slovaquie', 'Hongrie', 'Roumanie', 'Bulgarie'];
const URSS = ['Russie', 'Ukraine', 'Biélorussie', 'Moldavie', 'Ouzbékistan'];
const NEUTRES = ['Suisse', 'Suède', 'Portugal', 'Espagne', 'Irlande'];
const YOUGO = ['Croatie', 'Bosnie-Herzégovine', 'Serbie', 'Slovénie'];

export const PERIODES = [
  // --- Guerres ---
  P('guerre', 1914, 1918, { regions: ['Europe'], sauf: [...NEUTRES, 'Norvège', 'Danemark', 'Pays-Bas'] }, 'la Grande Guerre', 'La Grande Guerre ravage l\'Europe : les hommes sont au front, les familles comptent leurs morts.'),
  P('guerre', 1910, 1920, { pays: ['Mexique'] }, 'la révolution mexicaine', 'La révolution mexicaine : les armées paysannes traversent le pays, les villages brûlent.'),
  P('guerre', 1917, 1922, { pays: URSS }, 'la guerre civile russe', 'La guerre civile entre Rouges et Blancs : réquisitions, typhus et exécutions.'),
  P('guerre', 1927, 1949, { pays: ['Chine'] }, 'la guerre civile et l\'invasion japonaise', 'Guerre civile puis invasion japonaise : la Chine est à feu et à sang.'),
  P('guerre', 1936, 1939, { pays: ['Espagne'] }, 'la guerre civile espagnole', 'La guerre d\'Espagne : bombardements, fusillades, familles divisées.'),
  P('guerre', 1939, 1945, { regions: ['Europe'], sauf: NEUTRES }, 'la Seconde Guerre mondiale', 'La Seconde Guerre mondiale : rationnement, bombardements, occupation.'),
  P('guerre', 1941, 1945, { pays: ['Japon', 'Philippines', 'Indonésie', 'Birmanie', 'Malaisie', 'Viêt Nam', 'Papouasie-Nouvelle-Guinée', 'Îles Salomon', 'Corée du Sud', 'Corée du Nord'] }, 'la guerre du Pacifique', 'La guerre du Pacifique : occupation, travail forcé, bombardements.'),
  P('guerre', 1939, 1945, { pays: ['Australie', 'Nouvelle-Zélande', 'Canada', 'États-Unis', 'Royaume-Uni'] }, 'la Seconde Guerre mondiale', 'La Seconde Guerre mondiale : les jeunes hommes partent se battre outre-mer.'),
  P('guerre', 1947, 1948, { pays: ['Inde', 'Pakistan', 'Bangladesh'] }, 'la partition', 'La partition de l\'Inde jette des millions de personnes sur les routes ; les massacres font des centaines de milliers de morts.'),
  P('guerre', 1950, 1953, { pays: ['Corée du Sud', 'Corée du Nord'] }, 'la guerre de Corée', 'La guerre de Corée coupe le pays en deux.'),
  P('guerre', 1946, 1975, { pays: ['Viêt Nam'] }, 'les guerres d\'Indochine et du Viêt Nam', 'Trente ans de guerre : villages bombardés, campagnes vidées.'),
  P('guerre', 1954, 1962, { pays: ['Algérie'] }, 'la guerre d\'Algérie', 'La guerre d\'indépendance : attentats, ratissages, camps de regroupement.'),
  P('guerre', 1960, 1996, { pays: ['Guatemala'] }, 'la guerre civile', 'La guerre civile : villages mayas rasés, disparitions.'),
  P('guerre', 1964, 2016, { pays: ['Colombie'] }, 'le conflit armé', 'Guérillas, paramilitaires et cartels : on enlève, on déplace, on tue.'),
  P('guerre', 1967, 1970, { pays: ['Nigeria'] }, 'la guerre du Biafra', 'La guerre du Biafra : blocus et famine dans le Sud-Est.'),
  P('guerre', 1971, 1971, { pays: ['Bangladesh'] }, 'la guerre de libération', 'La guerre de libération du Bangladesh : massacres et dix millions de réfugiés.'),
  P('guerre', 1961, 2002, { pays: ['Angola'] }, 'les guerres d\'Angola', 'Guerre d\'indépendance puis guerre civile : mines partout, villages vides.'),
  P('guerre', 1964, 1992, { pays: ['Mozambique'] }, 'les guerres du Mozambique', 'Guerre d\'indépendance puis guerre civile : enfants soldats, routes minées.'),
  P('guerre', 1974, 1991, { pays: ['Éthiopie'] }, 'la guerre civile', 'Guerre civile sous la junte : rafles, enrôlements forcés.'),
  P('guerre', 2020, 2022, { pays: ['Éthiopie'] }, 'la guerre du Tigré', 'La guerre du Tigré : blocus, massacres, famine organisée.'),
  P('guerre', 1979, 1992, { pays: ['Salvador'] }, 'la guerre civile', 'La guerre civile : escadrons de la mort et guérilla.'),
  P('guerre', 1978, 1990, { pays: ['Nicaragua'] }, 'la révolution et la Contra', 'La révolution sandiniste puis la guerre contre la Contra.'),
  P('guerre', 1980, 2000, { pays: ['Pérou'] }, 'le Sentier lumineux', 'Le Sentier lumineux et l\'armée se disputent les Andes.'),
  P('guerre', 1980, 1988, { pays: ['Iran', 'Irak'] }, 'la guerre Iran-Irak', 'La guerre Iran-Irak envoie toute une génération au front.'),
  P('guerre', 1979, 2021, { pays: ['Afghanistan'] }, 'quarante ans de guerre', 'Invasion soviétique, guerre civile, talibans, intervention occidentale : la guerre ne s\'arrête jamais.'),
  P('guerre', 1983, 2009, { pays: ['Sri Lanka'] }, 'la guerre civile', 'La guerre entre l\'armée et les Tigres tamouls.'),
  P('guerre', 1983, 2005, { pays: ['Soudan', 'Soudan du Sud'] }, 'la guerre du Soudan', 'La guerre entre le Nord et le Sud, puis le Darfour.'),
  P('guerre', 2013, 2020, { pays: ['Soudan du Sud'] }, 'la guerre civile', 'Le nouveau pays se déchire en guerre civile.'),
  P('guerre', 2023, 2030, { pays: ['Soudan'] }, 'la guerre civile', 'L\'armée et les paramilitaires se battent dans Khartoum ; des millions de déplacés.'),
  P('guerre', 1989, 2003, { pays: ['Liberia'] }, 'les guerres civiles', 'Les guerres civiles : enfants soldats drogués, pillages.'),
  P('guerre', 1991, 2002, { pays: ['Sierra Leone'] }, 'la guerre civile', 'La guerre des diamants : mains coupées, enfants soldats.'),
  P('guerre', 1991, 2030, { pays: ['Somalie'] }, 'la guerre civile', 'L\'État s\'effondre : milices, seigneurs de guerre, puis shebab.'),
  P('guerre', 1991, 2002, { pays: ['Algérie'] }, 'la décennie noire', 'La décennie noire : attentats et massacres de villages.'),
  P('guerre', 1991, 1995, { pays: YOUGO }, 'les guerres de Yougoslavie', 'Les guerres de Yougoslavie déchirent les voisins d\'hier.'),
  P('guerre', 1990, 1994, { pays: ['Rwanda'] }, 'la guerre et le génocide', 'Guerre civile puis génocide des Tutsi : cent jours d\'horreur.'),
  P('guerre', 1993, 2005, { pays: ['Burundi'] }, 'la guerre civile', 'La guerre civile entre milices hutu et armée.'),
  P('guerre', 1996, 2030, { pays: ['RD Congo'] }, 'les guerres du Congo', 'Les guerres du Congo : milices, viols de masse, villages pillés à l\'Est.'),
  P('guerre', 1979, 1986, { pays: ['Ouganda'] }, 'la guerre de brousse', 'La guerre de brousse après Amin Dada.'),
  P('guerre', 2003, 2017, { pays: ['Irak'] }, 'la guerre d\'Irak', 'Invasion, guerre civile puis État islamique : voitures piégées au marché.'),
  P('guerre', 2011, 2024, { pays: ['Syrie'] }, 'la guerre civile', 'La guerre civile syrienne détruit des villes entières et jette des millions de gens sur les routes.'),
  P('guerre', 2011, 2020, { pays: ['Libye'] }, 'la guerre civile', 'Après Kadhafi, milices rivales et guerre civile.'),
  P('guerre', 2014, 2030, { pays: ['Yémen'] }, 'la guerre du Yémen', 'Guerre civile et bombardements ; choléra et faim.'),
  P('guerre', 2012, 2030, { pays: ['Mali', 'Burkina Faso', 'Niger'] }, 'la guerre au Sahel', 'Les groupes djihadistes attaquent les villages ; écoles fermées par milliers.'),
  P('guerre', 2009, 2030, { pays: ['Nigeria'], }, 'Boko Haram', 'Boko Haram enlève des écolières et brûle des villages dans le Nord-Est.'),
  P('guerre', 2021, 2030, { pays: ['Birmanie'] }, 'la guerre civile', 'Après le coup d\'État, l\'armée bombarde ses propres villages.'),
  P('guerre', 2021, 2030, { pays: ['Haïti'] }, 'la guerre des gangs', 'Les gangs contrôlent la capitale : enlèvements, quartiers incendiés.'),
  P('guerre', 2014, 2021, { pays: ['Ukraine'] }, 'la guerre du Donbass', 'La guerre dans le Donbass : l\'Est du pays sous les obus.'),
  P('guerre', 2022, 2030, { pays: ['Ukraine', 'Russie'] }, 'la guerre en Ukraine', 'La guerre en Ukraine : sirènes, mobilisation, familles séparées.'),
  // --- Révolutions ---
  P('revolution', 1917, 1921, { pays: URSS }, 'la révolution russe', 'La révolution d\'Octobre : les soviets prennent le pouvoir, les possédants perdent tout.'),
  P('revolution', 1945, 1952, { pays: ['Chine'] }, 'la révolution communiste', 'La révolution communiste : réforme agraire, propriétaires jugés et exécutés.'),
  P('revolution', 1966, 1976, { pays: ['Chine'] }, 'la Révolution culturelle', 'La Révolution culturelle : on dénonce ses voisins, les écoles et universités ferment.'),
  P('revolution', 1952, 1953, { pays: ['Égypte', 'Bolivie'] }, 'la révolution', 'La révolution renverse l\'ancien régime : terres redistribuées, élites en fuite.'),
  P('revolution', 1953, 1962, { pays: ['Cuba'] }, 'la révolution cubaine', 'La révolution cubaine : guérilla, puis nationalisations et exil des classes aisées.'),
  P('revolution', 1974, 1975, { pays: ['Portugal'] }, 'la révolution des Œillets', 'La révolution des Œillets met fin à la dictature et aux guerres coloniales.'),
  P('revolution', 1974, 1977, { pays: ['Éthiopie'] }, 'la révolution', 'La junte renverse l\'empereur : « Terreur rouge » dans les villes.'),
  P('revolution', 1978, 1980, { pays: ['Iran'] }, 'la révolution islamique', 'La révolution islamique : le chah s\'enfuit, la société change de règles du jour au lendemain.'),
  P('revolution', 1983, 1987, { pays: ['Burkina Faso'] }, 'la révolution', 'La révolution de Sankara : campagnes d\'alphabétisation, mais aussi tribunaux populaires.'),
  P('revolution', 1986, 1986, { pays: ['Philippines'] }, 'la révolution du pouvoir du peuple', 'La foule chasse Marcos de Manille.'),
  P('revolution', 1989, 1990, { pays: [...EST, 'Allemagne'] }, 'les révolutions de 1989', 'Le mur tombe, le régime s\'effondre ; tout change très vite.'),
  P('revolution', 2004, 2004, { pays: ['Ukraine'] }, 'la révolution orange', 'La révolution orange : des semaines de manifestations dans le froid.'),
  P('revolution', 2013, 2014, { pays: ['Ukraine'] }, 'Maïdan', 'La révolution de Maïdan : barricades et snipers au centre de Kyiv.'),
  P('revolution', 2010, 2013, { pays: ['Égypte', 'Tunisie', 'Libye', 'Syrie', 'Yémen'] }, 'les printemps arabes', 'Les printemps arabes : la rue renverse les régimes, puis le chaos s\'installe parfois.'),
  P('revolution', 2018, 2019, { pays: ['Soudan', 'Algérie'] }, 'le soulèvement populaire', 'Des mois de manifestations font tomber le président.'),
  // --- Dictatures ---
  P('dictature', 1922, 1991, { pays: URSS }, 'le régime soviétique', 'Le régime soviétique : parti unique, police politique, goulag.'),
  P('dictature', 1945, 1989, { pays: EST }, 'le régime communiste', 'Le bloc de l\'Est : parti unique, files d\'attente, police politique.'),
  P('dictature', 1933, 1945, { pays: ['Allemagne', 'Autriche'] }, 'le régime nazi', 'Le régime nazi : persécutions, délation, guerre.'),
  P('dictature', 1922, 1943, { pays: ['Italie'] }, 'le fascisme', 'Le fascisme : chemises noires, parti unique.'),
  P('dictature', 1939, 1975, { pays: ['Espagne'] }, 'le franquisme', 'Le franquisme : censure, prisonniers politiques, Église toute-puissante.'),
  P('dictature', 1926, 1974, { pays: ['Portugal'] }, 'l\'Estado Novo', 'La dictature de Salazar : police politique et guerres coloniales.'),
  P('dictature', 1967, 1974, { pays: ['Grèce'] }, 'la dictature des colonels', 'La dictature des colonels : arrestations et exils.'),
  P('dictature', 1949, 2030, { pays: ['Chine'] }, 'le parti unique', 'Le parti communiste contrôle tout ; on ne critique pas le pouvoir.'),
  P('dictature', 1948, 2030, { pays: ['Corée du Nord'] }, 'le régime des Kim', 'Le régime des Kim : culte du chef, camps, frontières fermées.'),
  P('dictature', 1959, 2030, { pays: ['Cuba'] }, 'le régime castriste', 'Le régime castriste : parti unique, pénuries, départs en radeau.'),
  P('dictature', 1973, 1990, { pays: ['Chili'] }, 'la dictature de Pinochet', 'La dictature de Pinochet : stades transformés en prisons, disparitions.'),
  P('dictature', 1976, 1983, { pays: ['Argentine'] }, 'la dictature militaire', 'La dictature militaire fait disparaître des opposants.'),
  P('dictature', 1964, 1985, { pays: ['Brésil'] }, 'la dictature militaire', 'La dictature militaire : censure et torture.'),
  P('dictature', 1979, 2030, { pays: ['Iran'] }, 'la République islamique', 'La République islamique : police des mœurs, opposants pendus.'),
  P('dictature', 1979, 2003, { pays: ['Irak'] }, 'le régime de Saddam Hussein', 'Le régime de Saddam Hussein : terreur et gaz contre les Kurdes.'),
  P('dictature', 1970, 2024, { pays: ['Syrie'] }, 'le régime Assad', 'Le régime Assad : moukhabarat partout, prisons secrètes.'),
  P('dictature', 1962, 2011, { pays: ['Birmanie'] }, 'la junte', 'La junte militaire : isolement et répression.'),
  P('dictature', 1966, 1998, { pays: ['Indonésie'] }, 'l\'Ordre nouveau de Suharto', 'L\'Ordre nouveau de Suharto, né d\'un massacre de masse.'),
  P('dictature', 1972, 1986, { pays: ['Philippines'] }, 'la loi martiale de Marcos', 'La loi martiale de Marcos.'),
  P('dictature', 1961, 1987, { pays: ['Corée du Sud'] }, 'la dictature militaire', 'La dictature militaire : développement à marche forcée et répression.'),
  P('dictature', 1949, 1987, { pays: ['Taïwan'] }, 'la loi martiale', 'La loi martiale du Kuomintang : la « terreur blanche ».'),
  P('dictature', 1971, 1979, { pays: ['Ouganda'] }, 'le régime d\'Amin Dada', 'Le régime d\'Amin Dada : massacres et expulsions.'),
  P('dictature', 1965, 1997, { pays: ['RD Congo'] }, 'le régime de Mobutu', 'Le régime de Mobutu : parti unique et pillage de l\'État.'),
  P('dictature', 1969, 2011, { pays: ['Libye'] }, 'le régime de Kadhafi', 'Le régime de Kadhafi.'),
  P('dictature', 1991, 2016, { pays: ['Ouzbékistan'] }, 'le régime de Karimov', 'Le régime de Karimov : travail forcé dans le coton.'),
  P('dictature', 1994, 2030, { pays: ['Biélorussie'] }, 'le régime de Loukachenko', 'Le régime de Loukachenko : élections truquées, prisonniers politiques.'),
  P('dictature', 1996, 2001, { pays: ['Afghanistan'] }, 'les talibans', 'Le régime taliban : filles privées d\'école, musique interdite.'),
  P('dictature', 2021, 2030, { pays: ['Afghanistan'] }, 'le retour des talibans', 'Le retour des talibans : filles privées d\'école après 12 ans.'),
  // --- Ségrégation ---
  P('segregation', 1948, 1994, { pays: ['Afrique du Sud'] }, 'l\'apartheid', 'L\'apartheid sépare les quartiers, les écoles et les vies.'),
  // --- Famines ---
  P('famine', 1921, 1922, { pays: ['Russie', 'Ukraine'] }, 'la famine de la Volga', 'La famine de 1921 : cinq millions de morts.'),
  P('famine', 1932, 1933, { pays: ['Ukraine', 'Russie'] }, 'la grande famine', 'La grande famine (Holodomor) : les réquisitions affament les campagnes.'),
  P('famine', 1941, 1944, { pays: ['Grèce', 'Pays-Bas'] }, 'la famine de l\'occupation', 'La faim sous l\'occupation : on mange des bulbes de tulipe.'),
  P('famine', 1943, 1944, { pays: ['Inde', 'Bangladesh'] }, 'la famine du Bengale', 'La famine du Bengale : trois millions de morts.'),
  P('famine', 1945, 1945, { pays: ['Viêt Nam'] }, 'la famine de 1945', 'La famine de 1945 au Tonkin.'),
  P('famine', 1959, 1961, { pays: ['Chine'] }, 'le Grand Bond en avant', 'Le Grand Bond en avant provoque une famine terrible : des dizaines de millions de morts.'),
  P('famine', 1974, 1974, { pays: ['Bangladesh'] }, 'la famine de 1974', 'La famine de 1974 : inondations et prix du riz qui flambent.'),
  P('famine', 1983, 1985, { pays: ['Éthiopie'] }, 'la grande famine', 'La grande famine éthiopienne : sécheresse et guerre.'),
  P('famine', 1991, 1992, { pays: ['Somalie'] }, 'la famine', 'La famine de 1992 au milieu de la guerre.'),
  P('famine', 2011, 2011, { pays: ['Somalie'] }, 'la famine', 'La famine de 2011 : sécheresse et blocus des shebab.'),
  P('famine', 1994, 1998, { pays: ['Corée du Nord'] }, 'la « marche pénible »', 'La « marche pénible » : la famine tue des centaines de milliers de personnes.'),
  P('famine', 2005, 2005, { pays: ['Niger'] }, 'la crise alimentaire', 'Les criquets et la sécheresse vident les greniers.'),
  P('famine', 2016, 2030, { pays: ['Yémen'] }, 'la faim', 'La faim au Yémen : blocus et prix qui flambent.'),
  // --- Crises économiques ---
  P('crise', 1929, 1939, { regions: ['Amériques', 'Europe'] }, 'la Grande Dépression', 'La Grande Dépression : usines fermées, files d\'attente pour du pain.'),
  P('crise', 1973, 1975, null, 'le choc pétrolier', 'Le choc pétrolier fait flamber les prix et monter le chômage.'),
  P('crise', 1982, 1989, { regions: ['Amériques'], sauf: ['États-Unis', 'Canada'] }, 'la crise de la dette', 'La « décennie perdue » : dette, inflation, salaires qui fondent.'),
  P('crise', 1990, 1999, { pays: [...URSS, 'Roumanie', 'Bulgarie'] }, 'l\'effondrement post-soviétique', 'Les années 1990 : salaires impayés, inflation, mafias.'),
  P('crise', 1997, 1998, { pays: ['Thaïlande', 'Indonésie', 'Corée du Sud', 'Malaisie', 'Philippines'] }, 'la crise asiatique', 'La crise financière asiatique ruine épargnants et entreprises.'),
  P('crise', 2001, 2002, { pays: ['Argentine'] }, 'le corralito', 'Le corralito : comptes bloqués, la classe moyenne ruinée en un mois.'),
  P('crise', 2007, 2009, { pays: ['Zimbabwe'] }, 'l\'hyperinflation', 'L\'hyperinflation : un pain coûte des milliards de dollars zimbabwéens.'),
  P('crise', 2008, 2011, { regions: ['Amériques', 'Europe'] }, 'la crise de 2008', 'La crise financière de 2008 : saisies, licenciements, banques en faillite.'),
  P('crise', 2010, 2015, { pays: ['Grèce'] }, 'la crise de la dette grecque', 'La crise grecque : salaires et retraites coupés d\'un tiers.'),
  P('crise', 2014, 2030, { pays: ['Venezuela'] }, 'l\'effondrement vénézuélien', 'Hyperinflation et pénuries : un Vénézuélien sur quatre quitte le pays.'),
  P('crise', 2019, 2030, { pays: ['Liban', 'Sri Lanka'] }, 'la faillite de l\'État', 'L\'État fait faillite : plus d\'essence, plus de médicaments.'),
  // --- Épidémies ---
  P('epidemie', 1918, 1920, null, 'la grippe espagnole', 'La grippe espagnole tue des millions de personnes dans le monde.'),
  P('epidemie', 1985, 2005, { regions: ['Afrique'] }, 'le sida', 'Le sida frappe durement : presque chaque famille a un malade.'),
  P('epidemie', 2014, 2016, { pays: ['Guinée', 'Sierra Leone', 'Liberia'] }, 'Ebola', 'Ebola : villages en quarantaine, écoles fermées.'),
  P('epidemie', 2020, 2021, null, 'le Covid-19', 'La pandémie de Covid-19 : confinements, masques, hôpitaux saturés.'),
];
// Bandeau de scène uniquement (pas d'effet sur les jets).
export const REPERES = [
  { de: 1957, a: 1975, regions: ['Afrique'], txt: 'Les indépendances africaines : drapeaux neufs, espoirs immenses, États fragiles.' },
  { de: 1989, a: 1992, regions: ['Europe'], txt: 'Le mur de Berlin tombe, le bloc soviétique s\'effondre ; tout change très vite.' },
];

const concerne = (p, pays, region) => (!p.pays || p.pays.includes(pays)) && (!p.regions || p.regions.includes(region)) && !(p.sauf || []).includes(pays);
// Périodes en cours dans un pays, une année donnée, ou sur un intervalle d'années.
export function periodes(pays, region, de, a = de) {
  if (de == null || !pays) return [];
  return PERIODES.filter(p => p.de <= a && p.a >= de && concerne(p, pays, region));
}
const RANG = { guerre: 0, famine: 1, revolution: 2, epidemie: 3, crise: 4, segregation: 5, dictature: 6 };
export function repere(pays, region, annee) {
  const l = periodes(pays, region, annee).sort((x, y) => RANG[x.type] - RANG[y.type]);
  const r = REPERES.filter(p => annee >= p.de && annee <= p.a && concerne(p, pays, region));
  return l[0]?.txt || r.at(-1)?.txt || null;
}

// ---------- Groupe de revenu du pays à l'époque ----------
// Approximation du classement de la Banque mondiale (depuis 1987) et des séries de PIB par habitant de Maddison
// avant : la plupart des pays d'aujourd'hui étaient bien plus pauvres il y a cinquante ou cent ans.
const ORDRE = ['F', 'II', 'IS', 'E'];
// [jusqu'à l'année incluse, groupe] : exceptions au calcul général.
const HIST = {
  'Corée du Sud': [[1965, 'F'], [1979, 'II'], [1994, 'IS']], 'Taïwan': [[1962, 'F'], [1975, 'II'], [1990, 'IS']],
  'Chine': [[1999, 'F'], [2009, 'II']], 'Inde': [[2007, 'F']], 'Viêt Nam': [[2009, 'F']], 'Bangladesh': [[2014, 'F']],
  'Pakistan': [[2008, 'F']], 'Nigeria': [[2008, 'F']], 'Kenya': [[2014, 'F']], 'Ghana': [[2010, 'F']], 'Indonésie': [[1993, 'F'], [2019, 'II']],
  'Arabie saoudite': [[1950, 'F'], [1973, 'II']], 'Japon': [[1949, 'II'], [1965, 'IS']], 'Singapour': [[1965, 'II']],
  'Irlande': [[1960, 'IS']], 'Espagne': [[1955, 'II'], [1975, 'IS']], 'Portugal': [[1960, 'II'], [1990, 'IS']], 'Grèce': [[1955, 'II'], [1985, 'IS']],
  'Chili': [[2012, 'IS']], 'Russie': [[1949, 'II'], [2011, 'IS']], 'Pologne': [[1949, 'II'], [2008, 'IS']], 'Roumanie': [[1959, 'II'], [2018, 'IS']],
  'Hongrie': [[1949, 'II'], [2006, 'IS']], 'Bulgarie': [[1959, 'II'], [2023, 'IS']], 'Croatie': [[1959, 'II'], [2007, 'IS']], 'Slovaquie': [[1949, 'II'], [2006, 'IS']],
  'Tchéquie': [[1949, 'IS'], [2005, 'IS']], 'Slovénie': [[1959, 'II'], [1996, 'IS']],
  'Ukraine': [[1949, 'II'], [1990, 'IS'], [2010, 'II']], 'Biélorussie': [[1949, 'II'], [1990, 'IS'], [2007, 'II']], 'Moldavie': [[1949, 'II'], [1990, 'IS'], [2018, 'II']],
  'Serbie': [[1959, 'II'], [1990, 'IS'], [2006, 'II']], 'Bosnie-Herzégovine': [[1959, 'II'], [1990, 'IS'], [2007, 'II']], 'Albanie': [[2007, 'II']],
  'Argentine': [[1949, 'IS']], 'Venezuela': [[1929, 'II']], 'Afrique du Sud': [[1949, 'II']], 'Libye': [[1960, 'F']],
};
const MONDE_RICHE = ['États-Unis', 'Royaume-Uni', 'Canada', 'Australie', 'Nouvelle-Zélande', 'Suisse', 'Suède', 'Danemark', 'Norvège', 'Pays-Bas', 'Belgique', 'France', 'Allemagne', 'Autriche', 'Finlande', 'Italie'];
export function revenuA(pays, annee) {
  if (!pays) return 'II';
  const rev = pays.rev;
  if (annee == null) return rev;
  const h = HIST[pays.nom];
  let g;
  if (h && h.length) { const x = h.find(([y]) => annee <= y); g = x ? x[1] : rev; }
  else if (rev === 'E') g = MONDE_RICHE.includes(pays.nom) ? (annee < 1950 ? 'IS' : 'E') : annee < 1950 ? 'II' : annee < 1975 ? 'IS' : 'E';
  else if (rev === 'IS') g = annee < 1950 ? 'F' : annee < 1995 ? 'II' : 'IS';
  else if (rev === 'II') g = annee < 1990 ? 'F' : 'II';
  else g = 'F';
  // Une guerre longue fait reculer le pays d'un cran.
  if (periodes(pays.nom, null, annee).some(p => p.type === 'guerre' && annee - p.de >= 2) && g !== 'F') g = ORDRE[ORDRE.indexOf(g) - 1];
  return ORDRE.indexOf(g) > ORDRE.indexOf(rev) && !(h && h.length) ? rev : g;
}

// ---------- Effets sur la création ----------
// Tranches de vie de l'enfance (âges inclus).
export const TRANCHES = { petite: [0, 5], enfance: [6, 11], ado: [12, 17], jeune: [18, 23] };
const NOM_TYPE = { guerre: 'guerre', revolution: 'révolution', dictature: 'dictature', famine: 'famine', crise: 'crise économique', epidemie: 'épidémie', segregation: 'ségrégation' };
// Malus aux jets de la tranche (événements, scolarité, études) selon ce qui se passe dans le pays.
const MALUS = { guerre: 3, famine: 2, revolution: 2, crise: 1, epidemie: 1, dictature: 0, segregation: 1 };

// Tout ce qui pèse sur une tranche de l'enfance : périodes, malus, facteurs de précarité.
export function tranche(pays, region, naissance, cle) {
  if (naissance == null || !pays) return { periodes: [], malus: 0, types: new Set(), facteurs: [], txt: '' };
  const [a0, a1] = TRANCHES[cle];
  const ps = periodes(pays, region, naissance + a0, naissance + a1);
  const types = new Set(ps.map(p => p.type));
  const malus = -[...types].reduce((s, t) => s + MALUS[t], 0);
  const facteurs = [...types].filter(t => ['guerre', 'famine', 'revolution'].includes(t)).map(t => NOM_TYPE[t]);
  const txt = ps.map(p => `${p.nom} (${Math.max(p.de, naissance + a0)}–${Math.min(p.a, naissance + a1)})`).join(', ');
  return { periodes: ps, malus: Math.max(-5, malus), types, facteurs, txt };
}
// Contexte de toute la création : une tranche par étape, plus l'époque.
export function creation(pays, region, naissance) {
  const o = {};
  for (const k of Object.keys(TRANCHES)) o[k] = tranche(pays?.nom, region, naissance, k);
  // Scolarisation selon l'époque (UNESCO / Barro-Lee : moins de la moitié des enfants allaient à l'école en 1900).
  const an = naissance ?? 2000;
  o.ecoleEpoque = an < 1910 ? -4 : an < 1930 ? -3 : an < 1950 ? -2 : an < 1970 ? -1 : 0;
  // Mortalité avant 5 ans : multiplicateur et plancher selon l'époque (UN IGME, Our World in Data :
  // environ 36 % d'enfants morts avant 5 ans en 1900, 22 % en 1950, 9 % en 1990, moins de 4 % aujourd'hui).
  o.survieMult = an < 1910 ? 5 : an < 1930 ? 4 : an < 1950 ? 3 : an < 1970 ? 2 : an < 1990 ? 1.5 : an < 2010 ? 1.2 : 1;
  o.surviePlancher = an < 1910 ? 15 : an < 1930 ? 10 : an < 1950 ? 6 : an < 1970 ? 3 : an < 1990 ? 2 : 1;
  o.revNaissance = revenuA(pays, naissance);
  return o;
}
export const nomType = t => NOM_TYPE[t] || t;

// Événements propres au contexte : ils remplacent une enfance « sans histoire » (faces 6 à 8 du d20).
const E = (txt, fx = {}) => ({ txt, ...fx });
export const EVENEMENTS_CONTEXTE = {
  guerre: {
    evPetite: [E('Bombardements et fuite en pleine nuit : -1 SFR', { carac: { SFR: -1 } }), E('La guerre emporte un parent : -1 SFR, le père ou la mère disparaît', { carac: { SFR: -1 }, perteParent: true }), E('Naissance dans un camp de réfugiés : -1 FOR', { carac: { FOR: -1 } })],
    evEnfance: [E('École détruite par les combats : -3 aux études', { etudes: -3 }), E('Réfugié avec la famille : -1 SFR, +1 INT, -2 aux études', { carac: { SFR: -1, INT: 1 }, etudes: -2 }), E('La guerre emporte un parent : -1 SFR, le père ou la mère disparaît', { carac: { SFR: -1 }, perteParent: true })],
    evAdo: [E('Enrôlé de force par une armée ou une milice : +1 FOR, -2 SFR, l\'école s\'arrête', { carac: { FOR: 1, SFR: -2 }, comp: 'Self-défense', quitteEcole: 'enrôlé de force', voieForcee: 'soldat' }), E('Blessé par une mine ou un éclat : -1 ADR', { carac: { ADR: -1 } }), E('Réfugié avec la famille : -1 SFR, +1 INT, -2 aux études', { carac: { SFR: -1, INT: 1 }, etudes: -2 })],
  },
  famine: {
    evPetite: [E('Famine : -1 FOR, -1 ESP', { carac: { FOR: -1, ESP: -1 } })],
    evEnfance: [E('Famine : -1 FOR, -2 aux études', { carac: { FOR: -1 }, etudes: -2 })],
    evAdo: [E('Famine : -1 FOR, petits vols pour survivre, compétence Débrouille', { carac: { FOR: -1 }, comp: 'Débrouille' })],
  },
  revolution: {
    evPetite: [E('Les biens de la famille sont confisqués : -1 SFR', { carac: { SFR: -1 } })],
    evEnfance: [E('École fermée par la révolution : -3 aux études', { etudes: -3 }), E('Un parent arrêté comme « ennemi du peuple » : -1 SFR, lien avec les parents -1', { carac: { SFR: -1 }, lienParent: -1 })],
    evAdo: [E('Jeunesse révolutionnaire : +1 CHA, -3 aux études, compétence Prise de parole', { carac: { CHA: 1 }, etudes: -3, comp: 'Prise de parole' }), E('Envoyé travailler à la campagne : +1 FOR, l\'école s\'arrête', { carac: { FOR: 1 }, comp: 'Jardinage', quitteEcole: 'envoyé aux champs par le régime', voieForcee: 'campagne' })],
  },
  dictature: {
    evPetite: [], evEnfance: [E('Un parent emprisonné pour ses idées : -1 SFR, lien avec les parents -1', { carac: { SFR: -1 }, lienParent: -1 })],
    evAdo: [E('Endoctrinement à l\'école et dans les mouvements de jeunesse : -1 INT, +1 SFR', { carac: { INT: -1, SFR: 1 } })],
  },
  crise: {
    evPetite: [], evEnfance: [E('Le père ou la mère perd son emploi : -2 aux études', { etudes: -2 })],
    evAdo: [E('La famille est ruinée : petit boulot, compétence Débrouille, -2 aux études', { comp: 'Débrouille', etudes: -2 })],
  },
  epidemie: {
    evPetite: [E('Épidémie : -1 FOR définitif', { carac: { FOR: -1 } })], evEnfance: [E('L\'épidémie emporte un parent : -1 SFR, le père ou la mère disparaît', { carac: { SFR: -1 }, perteParent: true })],
    evAdo: [E('Orphelin de l\'épidémie, il faut s\'occuper des plus petits : -2 aux études, +1 SFR', { etudes: -2, carac: { SFR: 1 } })],
  },
  segregation: {
    evPetite: [], evEnfance: [E('École réservée, sous-équipée : -2 aux études', { etudes: -2 })],
    evAdo: [E('Arrêté sans raison par la police : -1 SFR', { carac: { SFR: -1 } })],
  },
};
// Priorité : le contexte le plus lourd remplace l'événement.
const PRIORITE = ['guerre', 'famine', 'revolution', 'epidemie', 'segregation', 'dictature', 'crise'];
export function evenementContexte(tr, cle, face) {
  if (face < 6 || face > 8 || !tr?.types?.size) return null;
  for (const t of PRIORITE) {
    const l = tr.types.has(t) ? EVENEMENTS_CONTEXTE[t]?.[cle] : null;
    if (l?.length) {
      const p = tr.periodes.find(x => x.type === t);
      return { ...l[(face - 6) % l.length], ctx: p.nom };
    }
  }
  return null;
}
