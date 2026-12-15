// Pays, nationalité, religion et noms des personnages.
// Pays : part de la population de chaque région en 2025 (ONU, World Population Prospects 2024),
// arrondie au pour cent ; les pays de moins de 0,5 % de leur région sont regroupés avec les plus petits
// gardés à 1. Groupe de revenu : classement de la Banque mondiale (exercice 2026), arrondi pour le jeu.
// Religion : ordres de grandeur du Pew Research Center (paysage religieux mondial 2020, publié en 2025).

// ---------- Religion : profils par pays (d100 cumulé) ----------
const C = 'Chrétienne', M = 'Musulmane', S = 'Sans religion', H = 'Hindoue', B = 'Bouddhiste', J = 'Juive', A = 'Autre';
export const PROFILS_RELIGION = {
  EUR_O: [[55, C], [92, S], [98, M], [100, A]],
  EUR_CATH: [[82, C], [97, S], [99, M], [100, A]],
  ORTH: [[86, C], [94, S], [99, M], [100, A]],
  ORTH_M: [[78, C], [88, S], [98, M], [100, A]],
  RUS: [[70, C], [88, S], [98, M], [100, A]],
  SANS_EU: [[23, C], [98, S], [99, M], [100, A]],
  BALK_M: [[35, C], [48, S], [100, M]],
  ANGLO: [[50, C], [87, S], [91, M], [94, H], [96, B], [97, J], [100, A]],
  USA: [[64, C], [94, S], [96, J], [97, M], [98, H], [99, B], [100, A]],
  NZ: [[37, C], [89, S], [91, M], [94, H], [96, B], [100, A]],
  LATAM: [[88, C], [98, S], [100, A]],
  CUBA: [[60, C], [85, S], [100, A]],
  MUS: [[97, M], [99, C], [100, A]],
  EGY: [[90, M], [100, C]],
  IDN: [[87, M], [97, C], [99, H], [100, A]],
  MYS: [[64, M], [83, B], [92, C], [98, H], [100, A]],
  BGD: [[91, M], [99, H], [100, A]],
  IND: [[79, H], [94, M], [96, C], [100, A]],
  NPL: [[81, H], [90, B], [95, M], [97, C], [100, A]],
  LKA: [[70, B], [83, H], [93, M], [100, C]],
  CHN: [[5, B], [8, C], [9, M], [13, A], [100, S]],
  JPN: [[37, B], [39, C], [44, A], [100, S]],
  KOR: [[30, C], [48, B], [50, A], [100, S]],
  PRK: [[2, C], [4, B], [12, A], [100, S]],
  TWN: [[25, B], [31, C], [70, A], [100, S]],
  VNM: [[15, B], [23, C], [50, A], [100, S]],
  BUD: [[90, B], [95, M], [98, C], [100, A]],
  PHL: [[92, C], [98, M], [100, A]],
  MIX: [[48, C], [98, M], [100, A]],
  CM: [[65, C], [95, M], [100, A]],
  MUSMIX: [[64, M], [90, C], [100, A]],
  CHR_AFR: [[85, C], [95, M], [100, A]],
  OCE: [[95, C], [100, A]],
  FJI: [[64, C], [92, H], [98, M], [100, A]],
};

// ---------- Pays par région : [d100 max, nom, culture des noms, profil religieux, groupe de revenu] ----------
// Groupes : F faible revenu, II intermédiaire inférieur, IS intermédiaire supérieur, E élevé.
const P = (max, nom, cult, rel, rev) => ({ max, nom, cult, rel, rev });
export const PAYS = {
  Asie: [
    P(30, 'Inde', 'in', 'IND', 'II'), P(59, 'Chine', 'zh', 'CHN', 'IS'), P(65, 'Indonésie', 'id', 'IDN', 'IS'),
    P(70, 'Pakistan', 'ur', 'MUS', 'II'), P(74, 'Bangladesh', 'bn', 'BGD', 'II'), P(77, 'Japon', 'ja', 'JPN', 'E'),
    P(79, 'Philippines', 'fil', 'PHL', 'II'), P(81, 'Viêt Nam', 'vi', 'VNM', 'II'), P(83, 'Iran', 'fa', 'MUS', 'II'),
    P(85, 'Turquie', 'tr', 'MUS', 'IS'), P(87, 'Thaïlande', 'th', 'BUD', 'IS'), P(88, 'Birmanie', 'my', 'BUD', 'II'),
    P(89, 'Corée du Sud', 'ko', 'KOR', 'E'), P(90, 'Irak', 'ar', 'MUS', 'IS'), P(91, 'Afghanistan', 'fa', 'MUS', 'F'),
    P(92, 'Yémen', 'ar', 'MUS', 'F'), P(93, 'Ouzbékistan', 'uz', 'MUS', 'II'), P(94, 'Malaisie', 'ms', 'MYS', 'IS'),
    P(95, 'Arabie saoudite', 'ar', 'MUS', 'E'), P(96, 'Népal', 'ne', 'NPL', 'II'), P(97, 'Sri Lanka', 'si', 'LKA', 'II'),
    P(98, 'Syrie', 'ar', 'MUS', 'F'), P(99, 'Corée du Nord', 'ko', 'PRK', 'F'), P(100, 'Taïwan', 'zh', 'TWN', 'E'),
  ],
  Afrique: [
    P(15, 'Nigeria', 'ng', 'MIX', 'II'), P(24, 'Éthiopie', 'et', 'CM', 'F'), P(32, 'Égypte', 'ar', 'EGY', 'II'),
    P(39, 'RD Congo', 'cd', 'CHR_AFR', 'F'), P(44, 'Tanzanie', 'sw', 'CM', 'II'), P(48, 'Afrique du Sud', 'za', 'CHR_AFR', 'IS'),
    P(52, 'Kenya', 'sw', 'CHR_AFR', 'II'), P(55, 'Ouganda', 'sw', 'CHR_AFR', 'F'), P(58, 'Soudan', 'ar', 'MUS', 'F'),
    P(61, 'Algérie', 'mag', 'MUS', 'IS'), P(64, 'Angola', 'pt', 'CHR_AFR', 'II'), P(66, 'Maroc', 'mag', 'MUS', 'II'),
    P(68, 'Mozambique', 'pt', 'CHR_AFR', 'F'), P(70, 'Ghana', 'gh', 'CM', 'II'), P(72, 'Côte d\'Ivoire', 'aof', 'MIX', 'II'),
    P(74, 'Madagascar', 'mg', 'CHR_AFR', 'F'), P(76, 'Cameroun', 'cd', 'CM', 'II'), P(78, 'Niger', 'aof', 'MUS', 'F'),
    P(80, 'Mali', 'aof', 'MUS', 'F'), P(82, 'Burkina Faso', 'aof', 'MUSMIX', 'F'), P(83, 'Malawi', 'za', 'CHR_AFR', 'F'),
    P(84, 'Zambie', 'za', 'CHR_AFR', 'II'), P(85, 'Tchad', 'aof', 'MIX', 'F'), P(86, 'Somalie', 'so', 'MUS', 'F'),
    P(87, 'Sénégal', 'aof', 'MUS', 'II'), P(88, 'Zimbabwe', 'za', 'CHR_AFR', 'II'), P(89, 'Guinée', 'aof', 'MUS', 'II'),
    P(90, 'Bénin', 'aof', 'CM', 'II'), P(91, 'Rwanda', 'cd', 'CHR_AFR', 'F'), P(92, 'Burundi', 'cd', 'CHR_AFR', 'F'),
    P(93, 'Tunisie', 'mag', 'MUS', 'II'), P(94, 'Soudan du Sud', 'ss', 'CHR_AFR', 'F'), P(95, 'Togo', 'aof', 'CHR_AFR', 'F'),
    P(96, 'Sierra Leone', 'gh', 'MUSMIX', 'F'), P(97, 'Libye', 'mag', 'MUS', 'IS'), P(98, 'Congo', 'cd', 'CHR_AFR', 'II'),
    P(99, 'Liberia', 'gh', 'CHR_AFR', 'F'), P(100, 'Mauritanie', 'mag', 'MUS', 'II'),
  ],
  Amériques: [
    P(33, 'États-Unis', [['en', 80], ['es', 20]], 'USA', 'E'), P(53, 'Brésil', 'pt', 'LATAM', 'IS'), P(65, 'Mexique', 'es', 'LATAM', 'IS'),
    P(70, 'Colombie', 'es', 'LATAM', 'IS'), P(74, 'Argentine', 'es', 'LATAM', 'IS'), P(78, 'Canada', [['en', 78], ['fr', 22]], 'ANGLO', 'E'),
    P(81, 'Pérou', 'es', 'LATAM', 'IS'), P(84, 'Venezuela', 'es', 'LATAM', 'IS'), P(86, 'Chili', 'es', 'LATAM', 'E'),
    P(88, 'Guatemala', 'es', 'LATAM', 'IS'), P(90, 'Équateur', 'es', 'LATAM', 'IS'), P(91, 'Bolivie', 'es', 'LATAM', 'II'),
    P(92, 'Haïti', 'fr', 'LATAM', 'II'), P(93, 'République dominicaine', 'es', 'LATAM', 'IS'), P(94, 'Cuba', 'es', 'CUBA', 'IS'),
    P(95, 'Honduras', 'es', 'LATAM', 'II'), P(96, 'Paraguay', 'es', 'LATAM', 'IS'), P(97, 'Nicaragua', 'es', 'LATAM', 'II'),
    P(98, 'Salvador', 'es', 'LATAM', 'IS'), P(100, 'Costa Rica', 'es', 'LATAM', 'IS'),
  ],
  Europe: [
    P(20, 'Russie', 'ru', 'RUS', 'E'), P(31, 'Allemagne', 'de', 'EUR_O', 'E'), P(40, 'Royaume-Uni', 'en', 'EUR_O', 'E'),
    P(49, 'France', 'fr', 'EUR_O', 'E'), P(57, 'Italie', 'it', 'EUR_CATH', 'E'), P(63, 'Espagne', 'es', 'EUR_CATH', 'E'),
    P(68, 'Pologne', 'pl', 'EUR_CATH', 'E'), P(73, 'Ukraine', 'uk', 'ORTH', 'IS'), P(76, 'Roumanie', 'ro', 'ORTH', 'E'),
    P(78, 'Pays-Bas', 'nl', 'EUR_O', 'E'), P(80, 'Belgique', [['nl', 60], ['fr', 40]], 'EUR_O', 'E'), P(81, 'Tchéquie', 'pl', 'SANS_EU', 'E'),
    P(82, 'Suède', 'nord', 'EUR_O', 'E'), P(83, 'Portugal', 'pt', 'EUR_CATH', 'E'), P(84, 'Grèce', 'gr', 'ORTH', 'E'),
    P(85, 'Hongrie', 'hu', 'EUR_CATH', 'E'), P(86, 'Biélorussie', 'ru', 'ORTH', 'IS'), P(87, 'Autriche', 'de', 'EUR_O', 'E'),
    P(88, 'Suisse', [['de', 65], ['fr', 25], ['it', 10]], 'EUR_O', 'E'), P(89, 'Serbie', 'balk', 'ORTH', 'IS'), P(90, 'Bulgarie', 'bg', 'ORTH_M', 'E'),
    P(91, 'Danemark', 'nord', 'EUR_O', 'E'), P(92, 'Finlande', 'nord', 'EUR_O', 'E'), P(93, 'Norvège', 'nord', 'EUR_O', 'E'),
    P(94, 'Slovaquie', 'pl', 'EUR_CATH', 'E'), P(95, 'Irlande', 'en', 'EUR_CATH', 'E'), P(96, 'Croatie', 'balk', 'EUR_CATH', 'E'),
    P(97, 'Bosnie-Herzégovine', 'balk', 'BALK_M', 'IS'), P(98, 'Albanie', 'al', 'BALK_M', 'IS'), P(99, 'Moldavie', 'ro', 'ORTH', 'IS'),
    P(100, 'Slovénie', 'balk', 'EUR_CATH', 'E'),
  ],
  Océanie: [
    P(58, 'Australie', 'en', 'ANGLO', 'E'), P(81, 'Papouasie-Nouvelle-Guinée', 'oce', 'OCE', 'II'), P(93, 'Nouvelle-Zélande', 'en', 'NZ', 'E'),
    P(95, 'Fidji', 'oce', 'FJI', 'IS'), P(97, 'Îles Salomon', 'oce', 'OCE', 'II'), P(98, 'Vanuatu', 'oce', 'OCE', 'II'),
    P(99, 'Samoa', 'oce', 'OCE', 'II'), P(100, 'Nouvelle-Calédonie', 'fr', 'EUR_CATH', 'E'),
  ],
};
export const REGIONS = [[58, 'Asie'], [77, 'Afrique'], [90, 'Amériques'], [99, 'Europe'], [100, 'Océanie']];
export const regionDe = n => (n == null ? null : REGIONS.find(([max]) => n <= max)[1]);
export function paysDe(region, n, sauf) {
  const l = PAYS[region];
  if (!l || n == null) return null;
  let i = l.findIndex(p => n <= p.max);
  if (sauf && l[i].nom === sauf) i = (i + 1) % l.length; // les parents viennent forcément d'ailleurs
  return l[i];
}

// ---------- Nationalité (d100) ----------
// 3,7 % de la population mondiale vit hors de son pays de naissance (ONU DESA, stock de migrants 2024).
// Valeur de jeu : 3 % naissent dans une famille étrangère, 2 % ont deux nationalités.
export const NATIONALITE = [[3, 'etrangere'], [5, 'double'], [100, 'pays']];
export const nationaliteDe = n => (n == null ? null : NATIONALITE.find(([max]) => n <= max)[1]);

// ---------- Niveau de vie selon le groupe de revenu du pays (d20) ----------
// Calé pour retrouver les ordres de grandeur mondiaux : environ 10 % sous 3 $ par jour, 20 % au-dessus de 30 $.
const XP = 'Extrême pauvreté (moins de 3 CHF / jour)', MO = 'Revenu modeste (3 à 33 CHF / jour)', CO = 'Confortable (plus de 33 CHF / jour)', AI = 'Aisé (les 5 % les plus riches)';
export const NIVEAU_PAR_REVENU = {
  F: [[9, XP], [19, MO], [20, CO]],
  II: [[3, XP], [19, MO], [20, CO]],
  IS: [[1, XP], [16, MO], [19, CO], [20, AI]],
  E: [[3, MO], [17, CO], [20, AI]],
};
export const GROUPES_REVENU = { F: 'faible revenu', II: 'revenu intermédiaire inférieur', IS: 'revenu intermédiaire supérieur', E: 'revenu élevé' };

// ---------- Noms ----------
// Chaque culture : prénoms (f, h), noms ; options :
//  ordre 'nom' (nom avant prénom), sansNom (noms en plusieurs parties), pere (nom = prénom du père),
//  patro (bin / binti + prénom du père), double (deux noms de famille), fem (règle du nom au féminin),
//  neutre (prénoms non liés à la religion), et des groupes pour les religions minoritaires : mus, chr, hin, bud.
const L = s => s.split(', ');
export const CULTURES = {
  fr: { maj: C, f: L('Marie, Camille, Léa, Chloé, Sophie, Julie, Manon, Claire, Emma, Anne'), h: L('Jean, Pierre, Louis, Thomas, Nicolas, Lucas, Julien, Antoine, Hugo, Michel'),
    noms: L('Martin, Bernard, Dubois, Thomas, Robert, Richard, Petit, Durand, Leroy, Moreau, Simon, Laurent'),
    mus: { f: L('Yasmine, Inès, Sarah, Myriam, Nadia, Samira, Amina, Leïla'), h: L('Karim, Mehdi, Yanis, Rachid, Sofiane, Bilal, Nabil, Youssef'), noms: L('Benali, Haddad, Mansouri, Belkacem, Bensaïd, Diallo, Traoré, Cherif, Amrani, Bouzid') } },
  en: { maj: C, f: L('Emily, Sarah, Jessica, Olivia, Emma, Hannah, Grace, Laura, Megan, Charlotte'), h: L('James, John, Michael, David, William, Daniel, Matthew, Thomas, Ryan, Jack'),
    noms: L('Smith, Johnson, Brown, Williams, Jones, Miller, Davis, Wilson, Taylor, Anderson, Clark, Walker'),
    mus: { noms: L('Khan, Ali, Ahmed, Hussain, Rahman, Malik') } },
  de: { maj: C, f: L('Anna, Julia, Laura, Lena, Sarah, Katharina, Lisa, Sabine, Hannah, Claudia'), h: L('Thomas, Michael, Andreas, Stefan, Lukas, Jonas, Felix, Markus, Tobias, Jan'),
    noms: L('Müller, Schmidt, Schneider, Fischer, Weber, Meyer, Wagner, Becker, Schulz, Hoffmann, Koch, Richter'),
    mus: { f: L('Elif, Ayşe, Zeynep, Fatma, Meryem, Esra'), h: L('Mehmet, Ahmet, Mustafa, Emre, Can, Ali'), noms: L('Yılmaz, Kaya, Demir, Şahin, Çelik, Öztürk') } },
  nl: { maj: C, f: L('Emma, Sanne, Lotte, Anouk, Fleur, Lisa, Eva, Femke, Iris, Sophie'), h: L('Jan, Daan, Bram, Sem, Lars, Thijs, Pieter, Ruben, Joris, Tim'),
    noms: L('De Jong, Jansen, De Vries, Van den Berg, Bakker, Visser, Smit, Meijer, Peeters, Janssens, Maes, Mulder'),
    mus: { noms: L('El Amrani, Yılmaz, Bouzid, Ahmadi, El Idrissi') } },
  nord: { maj: C, f: L('Anna, Emma, Ingrid, Sara, Maja, Elin, Karin, Freja, Linnea, Sofia'), h: L('Erik, Lars, Anders, Johan, Nils, Mikael, Oskar, Henrik, Mats, Olof'),
    noms: L('Andersson, Johansson, Hansen, Nielsen, Larsen, Karlsson, Nilsson, Jensen, Olsen, Virtanen, Korhonen, Berg'),
    mus: { noms: L('Ali, Hassan, Mohammed, Ahmed, Abdi') } },
  it: { maj: C, f: L('Giulia, Francesca, Chiara, Sara, Martina, Valentina, Elena, Alessandra, Laura, Federica'), h: L('Marco, Giuseppe, Luca, Andrea, Francesco, Alessandro, Matteo, Giovanni, Lorenzo, Paolo'),
    noms: L('Rossi, Russo, Ferrari, Esposito, Bianchi, Romano, Colombo, Ricci, Marino, Greco, Bruno, Gallo') },
  es: { maj: C, double: true, f: L('María, Ana, Lucía, Carmen, Sofía, Isabel, Valentina, Camila, Gabriela, Daniela'), h: L('José, Juan, Carlos, Luis, Miguel, Javier, Diego, Alejandro, Antonio, Andrés'),
    noms: L('García, Rodríguez, González, Fernández, López, Martínez, Sánchez, Pérez, Gómez, Díaz, Hernández, Torres') },
  pt: { maj: C, f: L('Maria, Ana, Juliana, Fernanda, Beatriz, Mariana, Gabriela, Luana, Joana, Rita'), h: L('João, José, Pedro, Lucas, Gabriel, Rafael, Carlos, Paulo, Tiago, António'),
    noms: L('Silva, Santos, Oliveira, Souza, Pereira, Costa, Rodrigues, Almeida, Ferreira, Carvalho, Gomes, Lima') },
  ru: { maj: C, fem: 'ov', f: L('Anna, Olga, Elena, Natalia, Tatiana, Irina, Svetlana, Maria, Ekaterina, Anastasia'), h: L('Alexandre, Sergueï, Dmitri, Andreï, Ivan, Mikhaïl, Nikolaï, Vladimir, Alexeï, Pavel'),
    noms: L('Ivanov, Smirnov, Kouznetsov, Popov, Vassiliev, Petrov, Sokolov, Mikhaïlov, Novikov, Fiodorov, Morozov, Volkov'),
    mus: { f: L('Aïgoul, Gouzel, Dinara, Alsou'), h: L('Rouslan, Rinat, Timour, Ildar'), noms: L('Galiev, Akhmetov, Valiev, Zakirov') } },
  uk: { maj: C, f: L('Olena, Oksana, Iryna, Natalia, Tetiana, Olha, Yulia, Kateryna, Sofiia, Anna'), h: L('Oleksandr, Andriy, Serhiy, Volodymyr, Mykola, Taras, Dmytro, Yuriy, Ivan, Bohdan'),
    noms: L('Melnyk, Shevchenko, Boyko, Kovalenko, Bondarenko, Tkachenko, Kravchenko, Kovalchuk, Oliynyk, Shevchuk, Polishchuk, Lysenko') },
  pl: { maj: C, fem: 'ski', f: L('Anna, Katarzyna, Agnieszka, Magdalena, Joanna, Ewa, Zuzana, Jana, Monika, Barbora'), h: L('Piotr, Krzysztof, Tomasz, Paweł, Jan, Michał, Jakub, Petr, Martin, Marek'),
    noms: L('Nowak, Kowalski, Wiśniewski, Wójcik, Kowalczyk, Kamiński, Lewandowski, Zieliński, Szymański, Dvořák, Novák, Horváth') },
  balk: { maj: C, f: L('Ana, Marija, Jelena, Ivana, Milica, Maja, Sanja, Dragana, Petra, Nina'), h: L('Marko, Nikola, Stefan, Luka, Ivan, Milan, Dragan, Aleksandar, Petar, Josip'),
    noms: L('Jovanović, Petrović, Nikolić, Horvat, Kovačević, Marković, Popović, Babić, Novak, Ilić, Kovač, Tomić'),
    mus: { f: L('Amra, Lejla, Emina, Selma, Aida'), h: L('Emir, Adnan, Haris, Kenan, Amar'), noms: L('Hodžić, Hadžić, Begić, Delić, Mehmedović, Kurtović') } },
  bg: { maj: C, fem: 'ov', f: L('Maria, Ivana, Elena, Desislava, Gergana, Petya, Nikol, Yana, Radka, Teodora'), h: L('Georgi, Ivan, Dimitar, Nikolay, Petar, Hristo, Stoyan, Todor, Martin, Aleksandar'),
    noms: L('Ivanov, Georgiev, Dimitrov, Petrov, Nikolov, Hristov, Stoyanov, Todorov, Iliev, Angelov, Kolev, Marinov'),
    mus: { f: L('Ayshe, Emine, Fatme, Sevim'), h: L('Ahmed, Mehmed, Ali, Hasan'), noms: L('Ahmedov, Mehmedov, Aliev, Hasanov') } },
  ro: { maj: C, f: L('Maria, Elena, Ioana, Andreea, Alexandra, Mihaela, Cristina, Ana, Gabriela, Roxana'), h: L('Andrei, Alexandru, Ion, Mihai, Gheorghe, Constantin, Ștefan, Florin, Adrian, Vasile'),
    noms: L('Popescu, Ionescu, Popa, Pop, Constantin, Stan, Dumitru, Stoica, Gheorghe, Munteanu, Matei, Rusu') },
  gr: { maj: C, fem: 'gr', f: L('Maria, Eleni, Aikaterini, Vasiliki, Sofia, Georgia, Dimitra, Anna, Ioanna, Konstantina'), h: L('Georgios, Ioannis, Konstantinos, Dimitrios, Nikolaos, Panagiotis, Vasileios, Christos, Athanasios, Michail'),
    noms: L('Papadopoulos, Papadakis, Georgiou, Pappas, Nikolaidis, Karagiannis, Vlachos, Dimitriou, Oikonomou, Makris, Ioannidis, Christodoulou') },
  hu: { maj: C, ordre: 'nom', f: L('Anna, Katalin, Éva, Zsófia, Eszter, Réka, Judit, Ildikó, Erzsébet, Krisztina'), h: L('László, István, József, Zoltán, Gábor, Ferenc, Attila, Péter, Balázs, Tamás'),
    noms: L('Nagy, Kovács, Tóth, Szabó, Horváth, Varga, Kiss, Molnár, Németh, Farkas, Balogh, Papp') },
  al: { maj: M, neutre: true, f: L('Anisa, Elira, Jonida, Ermira, Blerta, Arta, Klea, Era'), h: L('Arben, Ilir, Besnik, Gentian, Erion, Altin, Dritan, Endri'),
    noms: L('Hoxha, Shehu, Gjoka, Leka, Krasniqi, Berisha, Dervishi, Basha, Kola, Hysa') },
  ar: { maj: M, f: L('Fatima, Mariam, Nour, Aya, Salma, Hana, Layla, Amira, Rania, Sara'), h: L('Mohamed, Ahmed, Mahmoud, Omar, Youssef, Ali, Khaled, Hassan, Ibrahim, Mostafa'),
    noms: L('Hassan, Ali, Ibrahim, Abdallah, Mahmoud, Al-Masri, Haddad, Saleh, Mansour, Khalil, Nasser, Hamdan'),
    chr: { f: L('Marina, Mariam, Nadia, Rita, Mirna, Sandra'), h: L('Mina, Girgis, Boutros, Elias, Georges, Samir'), noms: L('Girgis, Boutros, Hanna, Khoury, Tadros, Haddad') } },
  mag: { maj: M, f: L('Fatima, Khadija, Amina, Meriem, Salma, Imane, Nadia, Yasmina, Sara, Houda'), h: L('Mohamed, Ahmed, Youssef, Karim, Rachid, Mehdi, Omar, Amine, Hamza, Khalid'),
    noms: L('Benali, Bouzid, El Idrissi, Belkacem, Haddad, Mansouri, Amrani, Cherif, Ben Ahmed, Saidi, Bensalah, Chaouch') },
  tr: { maj: M, neutre: true, f: L('Elif, Zeynep, Ayşe, Fatma, Emine, Merve, Esra, Büşra, Hatice, Selin'), h: L('Mehmet, Mustafa, Ahmet, Ali, Hüseyin, Hasan, Emre, Murat, Burak, Can'),
    noms: L('Yılmaz, Kaya, Demir, Şahin, Çelik, Yıldız, Yıldırım, Öztürk, Aydın, Özdemir, Arslan, Doğan') },
  fa: { maj: M, f: L('Fatemeh, Zahra, Maryam, Narges, Sara, Leila, Shirin, Parisa, Mina, Nasrin'), h: L('Mohammad, Ali, Hossein, Reza, Mehdi, Amir, Hassan, Ahmad, Abbas, Farid'),
    noms: L('Mohammadi, Hosseini, Ahmadi, Rezaei, Karimi, Moradi, Jafari, Rahimi, Hashemi, Sadeghi, Azizi, Sultani') },
  ur: { maj: M, f: L('Ayesha, Fatima, Zainab, Sana, Hina, Amna, Mahnoor, Sadia, Iqra, Rabia'), h: L('Muhammad, Ali, Ahmed, Hassan, Bilal, Usman, Imran, Faisal, Hamza, Asad'),
    noms: L('Khan, Ahmed, Malik, Hussain, Qureshi, Butt, Chaudhry, Shah, Raza, Akhtar, Iqbal, Sheikh'),
    chr: { f: L('Mary, Sonia, Rubina, Shamim'), h: L('Joseph, Pervaiz, Emmanuel, Yousaf'), noms: L('Masih, Gill, Bhatti, Sadiq') } },
  bn: { maj: M, f: L('Fatema, Nusrat, Sumaiya, Taslima, Shirin, Rumana, Farzana, Ayesha, Nasrin, Tania'), h: L('Mohammad, Abdul, Rahim, Karim, Rafiq, Habib, Kamal, Shahid, Arif, Tanvir'),
    noms: L('Rahman, Hossain, Islam, Ahmed, Uddin, Chowdhury, Khan, Sarkar, Miah, Alam, Haque, Sheikh'),
    hin: { f: L('Rina, Shampa, Mitali, Puja, Sumi'), h: L('Sujit, Amit, Pradip, Gopal, Tapan'), noms: L('Das, Roy, Saha, Ghosh, Paul, Biswas') } },
  in: { maj: H, f: L('Priya, Anjali, Pooja, Sunita, Lakshmi, Kavita, Neha, Deepika, Anita, Meena'), h: L('Rahul, Amit, Rajesh, Suresh, Vijay, Arjun, Ravi, Sanjay, Anil, Rohit'),
    noms: L('Sharma, Kumar, Singh, Patel, Gupta, Reddy, Yadav, Das, Nair, Iyer, Joshi, Mehta'),
    mus: { f: L('Ayesha, Fatima, Nazia, Shabana, Rukhsar, Farah'), h: L('Mohammed, Imran, Salman, Irfan, Javed, Aamir'), noms: L('Khan, Ansari, Shaikh, Qureshi, Siddiqui, Pathan') },
    chr: { f: L('Mary, Teresa, Elizabeth, Rose, Anita'), h: L('Joseph, Thomas, George, Francis, Anthony'), noms: L('D\'Souza, Fernandes, Thomas, Mathew, Pereira, George') } },
  ne: { maj: H, f: L('Sita, Gita, Sunita, Anjali, Sabina, Pooja, Rita, Kamala'), h: L('Ram, Krishna, Bikash, Suman, Rajesh, Hari, Sanjay, Dipak'),
    noms: L('Shrestha, Thapa, Gurung, Tamang, Rai, Magar, Adhikari, Karki, Sharma, Poudel, Bhandari, Limbu') },
  si: { maj: B, f: L('Dilini, Nadeesha, Chamari, Sanduni, Ishara, Kumari, Nimali, Hiruni'), h: L('Nuwan, Chaminda, Kasun, Dinesh, Lahiru, Sampath, Ruwan, Tharindu'),
    noms: L('Perera, Fernando, Silva, Jayasinghe, Bandara, Dissanayake, Wickramasinghe, Rajapaksa, Gunawardena, Herath'),
    hin: { f: L('Kavitha, Tharshini, Malathi, Vani'), h: L('Suresh, Kumaran, Rajan, Ganesh'), noms: L('Sivakumar, Selvarajah, Pillai, Nadarajah') },
    mus: { noms: L('Mohamed, Rizwan, Fazil, Cassim') } },
  zh: { maj: S, neutre: true, ordre: 'nom', f: L('Fang, Jing, Li, Min, Xiuying, Hui, Yan, Mei, Xin, Ting'), h: L('Wei, Jun, Lei, Qiang, Jie, Tao, Ming, Hao, Yong, Chen'),
    noms: L('Wang, Li, Zhang, Liu, Chen, Yang, Huang, Zhao, Wu, Zhou, Xu, Sun') },
  ja: { maj: S, neutre: true, ordre: 'nom', f: L('Yui, Sakura, Yuki, Haruka, Aoi, Misaki, Keiko, Yoko, Emi, Mai'), h: L('Haruto, Takashi, Hiroshi, Kenji, Daiki, Sota, Yuto, Takumi, Kazuki, Shota'),
    noms: L('Sato, Suzuki, Takahashi, Tanaka, Watanabe, Ito, Yamamoto, Nakamura, Kobayashi, Kato, Yoshida, Yamada') },
  ko: { maj: S, neutre: true, ordre: 'nom', f: L('Ji-woo, Seo-yeon, Min-ji, Su-bin, Ha-eun, Ji-eun, Eun-ji, Hye-jin, Yu-na, Da-eun'), h: L('Min-jun, Seo-jun, Ji-ho, Hyun-woo, Dong-hyun, Jun-ho, Sung-min, Jae-won, Young-ho, Tae-yang'),
    noms: L('Kim, Lee, Park, Choi, Jung, Kang, Cho, Yoon, Jang, Lim, Han, Shin') },
  vi: { maj: S, neutre: true, ordre: 'nom', f: L('Thi Lan, Thi Hoa, Thi Mai, Thi Huong, Ngoc Anh, Thu Trang, Thi Linh, Phuong Thao'), h: L('Van Minh, Van Hung, Duc Anh, Van Nam, Quang Huy, Minh Tuan, Van Long, Thanh Son'),
    noms: L('Nguyen, Tran, Le, Pham, Hoang, Huynh, Phan, Vu, Vo, Dang, Bui, Do') },
  th: { maj: B, neutre: true, f: L('Siriporn, Nattaya, Kanya, Malee, Pimchanok, Supaporn, Wanida, Ratana'), h: L('Somchai, Somsak, Prasert, Anan, Chaiwat, Nattapong, Wichai, Thanakorn'),
    noms: L('Saetang, Srisuk, Wongsawat, Chaiyaporn, Bunmee, Phromma, Sukprasert, Rattanakorn'),
    mus: { noms: L('Abdullah, Ismail, Hayeesa, Samae') } },
  my: { maj: B, neutre: true, sansNom: true, f: L('Aye Aye Myint, Thandar Win, Su Su Hlaing, Khin Mar Lar, May Thu Zar, Hnin Wai Phyo'), h: L('Aung Kyaw Moe, Min Thu, Zaw Win Naing, Kyaw Zin Htet, Thant Zin, Ye Htut') },
  id: { maj: M, f: L('Siti, Dewi, Sri, Putri, Nur, Ayu, Fitri, Rina, Wulan, Indah'), h: L('Budi, Agus, Muhammad, Ahmad, Eko, Rizky, Dwi, Joko, Andi, Hendra'),
    noms: L('Santoso, Wijaya, Saputra, Hidayat, Pratama, Setiawan, Nugroho, Kurniawan, Susanto, Lestari, Rahmawati, Siregar'),
    chr: { f: L('Maria, Yohana, Debora, Ester'), h: L('Yohanes, Petrus, Markus, Daniel'), noms: L('Simanjuntak, Sitompul, Pardede, Manurung') },
    hin: { f: L('Ni Wayan, Ni Made, Ni Luh, Ni Ketut'), h: L('I Wayan, I Made, I Komang, I Ketut'), noms: L('Sudarsana, Artawan, Suardana, Adnyana') } },
  ms: { maj: M, patro: { f: 'binti', h: 'bin' }, f: L('Nur Aisyah, Siti Nurhaliza, Nurul Huda, Farah, Aina, Syafiqah, Aisyah, Zulaikha'), h: L('Muhammad Hafiz, Ahmad Faiz, Mohd Rizal, Amirul, Hakim, Azman, Firdaus, Hafiz'),
    bud: 'zh', hin: 'in', chr: { f: L('Mary, Grace, Christina'), h: L('Joseph, Daniel, Stephen'), noms: L('Anak Jimbun, Anak Ngumbang, Gomez') } },
  fil: { maj: C, f: L('Maria, Angelica, Kristine, Jasmine, Mary Grace, Rose Ann, Joy, Princess, Jennifer, Michelle'), h: L('John Paul, Mark, Jose, Christian, Juan, Michael, Jerome, Carlo, Rodel, Joseph'),
    noms: L('Santos, Reyes, Cruz, Bautista, Garcia, Mendoza, Dela Cruz, Ramos, Aquino, Villanueva, Castillo, Flores'),
    mus: { f: L('Norhana, Aminah, Sittie, Bai'), h: L('Abdul, Nasser, Datu, Hassan'), noms: L('Abdullah, Usman, Hassan, Ali') } },
  uz: { maj: M, fem: 'ov', f: L('Dilnoza, Gulnora, Malika, Nilufar, Shahnoza, Madina, Zarina, Feruza'), h: L('Alisher, Bekzod, Jasur, Rustam, Sardor, Timur, Ulugbek, Aziz'),
    noms: L('Karimov, Rakhimov, Yusupov, Abdullaev, Sultanov, Nazarov, Usmonov, Ergashev') },
  ng: { maj: C, f: L('Chioma, Ngozi, Adaeze, Funmilayo, Blessing, Folake, Chiamaka, Grace, Yetunde, Nkechi'), h: L('Chinedu, Emeka, Oluwaseun, Tunde, Obinna, Ikechukwu, Femi, Chukwuemeka, Babatunde, Samuel'),
    noms: L('Okafor, Adeyemi, Okonkwo, Eze, Adebayo, Nwosu, Ogunleye, Okeke, Balogun, Obi, Afolabi, Nwachukwu'),
    mus: { f: L('Aisha, Hauwa, Zainab, Fatima, Amina, Hadiza'), h: L('Abubakar, Musa, Ibrahim, Usman, Aliyu, Sani'), noms: L('Bello, Abubakar, Mohammed, Yusuf, Garba, Danjuma, Lawal, Sule') } },
  et: { maj: C, pere: true, f: L('Hiwot, Selam, Meron, Bethlehem, Tigist, Mekdes, Almaz, Liya, Saba, Hanna'), h: L('Abebe, Dawit, Yohannes, Tesfaye, Bereket, Solomon, Getachew, Mulugeta, Kebede, Haile'),
    mus: { f: L('Fatuma, Zahra, Ayan, Kedija'), h: L('Mohammed, Abdi, Kedir, Jemal') } },
  sw: { maj: C, f: L('Grace, Mary, Faith, Neema, Esther, Mercy, Joyce, Agnes, Rehema, Winnie'), h: L('John, Joseph, Peter, David, Emmanuel, Baraka, Daniel, Brian, Godfrey, Isaac'),
    noms: L('Mwangi, Otieno, Kamau, Odhiambo, Mushi, Mrema, Okello, Mugisha, Wanjiku, Kipchoge, Massawe, Ssempala'),
    mus: { f: L('Mwanaisha, Rehema, Zainabu, Halima'), h: L('Juma, Hamisi, Rashidi, Bakari'), noms: L('Mohamed, Omari, Salim, Hassani') } },
  za: { maj: C, f: L('Thandiwe, Nomvula, Lerato, Precious, Busisiwe, Chipo, Tendai, Ruth, Naledi, Grace'), h: L('Sipho, Thabo, Bongani, Tendai, Kagiso, Themba, Blessing, Mandla, Chisomo, Mulenga'),
    noms: L('Dlamini, Nkosi, Ndlovu, Mokoena, Khumalo, Moyo, Banda, Phiri, Mbatha, Zulu, Sithole, Mwale') },
  cd: { maj: C, f: L('Marie, Grâce, Esther, Christelle, Divine, Joséphine, Clarisse, Mireille, Patience, Chantal'), h: L('Jean, Patrick, Joseph, Emmanuel, Christian, Pierre, Didier, Fabrice, Serge, Olivier'),
    noms: L('Mbuyi, Kabila, Ilunga, Tshibangu, Mukendi, Nkurunziza, Habimana, Uwimana, Ngoy, Kasongo, Mbarga, Ndayishimiye') },
  aof: { maj: M, f: L('Aminata, Fatoumata, Mariam, Awa, Aïssatou, Kadiatou, Ramatou, Hawa, Salimata, Bintou'), h: L('Moussa, Mamadou, Ibrahima, Abdoulaye, Oumar, Boubacar, Souleymane, Seydou, Issa, Adama'),
    noms: L('Diallo, Traoré, Koné, Ouédraogo, Diop, Ndiaye, Sow, Cissé, Coulibaly, Sawadogo, Keïta, Camara'),
    chr: { f: L('Marie, Christine, Félicité, Grâce, Odette, Bernadette'), h: L('Jean, Paul, Joseph, Michel, Pascal, Firmin'), noms: L('Kouassi, Mensah, Agbodjan, Koffi, Yao, Hounkpatin, Sanou, Zongo') } },
  gh: { maj: C, f: L('Ama, Akosua, Abena, Efua, Grace, Mercy, Adwoa, Esi, Comfort, Gifty'), h: L('Kwame, Kofi, Kwabena, Yaw, Kwaku, Kojo, Samuel, Emmanuel, Isaac, Prince'),
    noms: L('Mensah, Owusu, Boateng, Asante, Osei, Appiah, Addo, Agyeman, Kamara, Koroma, Sesay, Johnson'),
    mus: { f: L('Fatmata, Aminata, Mariama, Zuweira'), h: L('Mohamed, Ibrahim, Alhassan, Abdul'), noms: L('Kamara, Sesay, Bangura, Alhassan, Iddrisu') } },
  mg: { maj: C, f: L('Hanitra, Voahirana, Fanja, Lalaina, Haingo, Mialy, Tiana, Fara'), h: L('Rivo, Hery, Tahina, Andry, Mamy, Fidy, Toky, Njaka'),
    noms: L('Rakotomalala, Rasoanaivo, Randriamampionona, Rakotoarisoa, Andrianjafy, Razafindrakoto, Rabemananjara, Ratsimbazafy') },
  so: { maj: M, pere: true, f: L('Hodan, Fadumo, Asha, Halimo, Sahra, Hibo, Ayaan, Nimco, Ubah, Ifrah'), h: L('Abdi, Mohamed, Ahmed, Hassan, Abdirahman, Ali, Yusuf, Omar, Abdullahi, Farah') },
  ss: { maj: C, f: L('Nyandeng, Achol, Abuk, Nyibol, Ayen, Mary'), h: L('Deng, Garang, Majok, Kuol, Makuei, John'),
    noms: L('Deng, Garang, Mabior, Akol, Kiir, Lual, Machar, Bol') },
  oce: { maj: C, f: L('Mary, Grace, Ruth, Losa, Mere, Salote, Elizabeth, Joyce'), h: L('John, Peter, Joseph, Michael, Sione, Tevita, Paul, James'),
    noms: L('Kila, Tau, Waqa, Namaliu, Kaputin, Tuilagi, Fifita, Ravai, Lagi, Somare, Apisai, Toala') },
};
// Prénoms des religions minoritaires quand la culture n'en prévoit pas.
const GLOBAL = {
  mus: { f: L('Fatima, Aïcha, Mariam, Amina, Khadija, Zainab, Yasmin, Nour, Salma, Leïla'), h: L('Mohamed, Ahmed, Ali, Omar, Youssef, Ibrahim, Hassan, Moussa, Karim, Bilal') },
  chr: { f: L('Marie, Anna, Grace, Sarah, Élisabeth, Esther, Ruth, Martha, Catherine, Rose'), h: L('Jean, Joseph, Pierre, Paul, David, Daniel, Jacques, Michel, Thomas, Samuel') },
  hin: { f: L('Priya, Anjali, Lakshmi, Sita, Kavita, Pooja, Deepa, Meera'), h: L('Raj, Arjun, Vijay, Ravi, Sanjay, Krishna, Anil, Suresh'), noms: L('Sharma, Prasad, Singh, Patel, Kumar, Narayan, Reddy, Chand') },
  juif: { f: L('Sarah, Rachel, Léa, Rivka, Noa, Tamar, Hannah, Myriam'), h: L('David, Moshe, Yossef, Avraham, Élie, Nathan, Daniel, Benjamin'), noms: L('Cohen, Levy, Mizrahi, Friedman, Katz, Peretz, Azoulay, Rosenberg') },
};
const CLE_RELIGION = { Musulmane: 'mus', Chrétienne: 'chr', Hindoue: 'hin', Bouddhiste: 'bud', Juive: 'juif' };

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];
export function cultureDe(cult, rnd = Math.random) {
  if (!Array.isArray(cult)) return cult;
  const tot = cult.reduce((a, [, w]) => a + w, 0);
  let x = rnd() * tot;
  for (const [k, w] of cult) { if ((x -= w) < 0) return k; }
  return cult[0][0];
}
function feminin(nom, regle) {
  if (regle === 'ov') return /(ov|ev|in)$/.test(nom) ? nom + 'a' : nom;
  if (regle === 'ski') {
    if (/(ski|cki|dzki)$/.test(nom)) return nom.slice(0, -1) + 'a';
    if (/[ářěů]/.test(nom) && /[^aeiouy]$/.test(nom)) return nom + 'ová';
    return nom;
  }
  if (regle === 'gr') return nom.replace(/os$/, 'ou').replace(/is$/, 'i').replace(/as$/, 'a');
  return nom;
}
// Groupe de prénoms (et parfois de noms) selon la religion, quand elle n'est pas celle que portent
// d'habitude les prénoms de cette culture.
function groupeReligion(cu, religion) {
  const k = CLE_RELIGION[religion];
  if (!k || religion === cu.maj) return null;
  if (k === 'juif' || k === 'hin') return cu[k] || GLOBAL[k];
  if (cu.neutre) return null;
  if (k === 'mus') return cu.mus || GLOBAL.mus;
  if (k === 'chr' && (cu.maj === M || cu.maj === H)) return cu.chr || GLOBAL.chr;
  if (k === 'bud' && cu.bud) return cu.bud;
  return null;
}

// Nom complet. sexe : 'Femme' | 'Homme'. cultPrenom / cultNom : clés de CULTURES (ou listes pondérées).
export function genererNom({ sexe, cultPrenom, cultNom, religion }, rnd = Math.random) {
  const g = sexe === 'Femme' ? 'f' : 'h';
  let kp = cultureDe(cultPrenom, rnd), kn = cultNom === cultPrenom ? kp : cultureDe(cultNom, rnd);
  let gp = groupeReligion(CULTURES[kp], religion);
  if (typeof gp === 'string') { kp = gp; gp = null; }
  let gn = groupeReligion(CULTURES[kn], religion);
  if (typeof gn === 'string') { kn = gn; gn = null; }
  const cp = CULTURES[kp], cn = CULTURES[kn];
  const prenom = choisir((gp?.[g]) || cp[g], rnd);
  const prenomPere = () => choisir((gn?.h) || cn.h, rnd);
  let nom;
  if (cn.patro) nom = `${cn.patro[g]} ${prenomPere()}`;
  else if (cn.pere || cn.sansNom) nom = gn?.noms ? choisir(gn.noms, rnd) : (cn.sansNom && !gn ? '' : prenomPere());
  else {
    const liste = gn?.noms || cn.noms;
    nom = choisir(liste, rnd);
    if (cn.double && !gn?.noms) { let n2 = choisir(liste, rnd); if (n2 === nom) n2 = liste[(liste.indexOf(nom) + 1) % liste.length]; nom += ' ' + n2; }
    if (g === 'f' && cn.fem) nom = feminin(nom, cn.fem);
  }
  if (!nom) return prenom;
  return cn.ordre === 'nom' && kn === kp ? `${nom} ${prenom}` : `${prenom} ${nom}`;
}
