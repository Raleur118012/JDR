// Générateur de situations et de scènes : chaque situation tient compte de tout ce qui a été tiré
// (époque, pays, niveau de vie, sexe, religion, nationalité, métier, études, proches, jauges, critiques récents).
import * as MONDE from './monde.js';
import * as CTX from './contexte.js';
import { chf } from './rules.js';

const choisir = (l, rnd) => l[Math.floor(rnd() * l.length)];

// ---------- Contexte du personnage ----------
export function contexte(me, d, party, rnd = Math.random) {
  const age = me.age ?? 18;
  const annee = party?.annee ? party.annee + age : null;
  const L = d.lieu || {};
  const pays = L.pays || null;
  const cultPays = pays ? MONDE.cultureDe(pays.cult, rnd) : 'fr';
  const sexe = d.naissance?.sexe || 'Homme';
  const c = {
    me, d, age, annee, rnd,
    nom: me.nom || 'Votre personnage',
    prenom: (me.nom || '').split(' ')[MONDE.CULTURES[cultPays]?.ordre === 'nom' ? 1 : 0] || 'vous',
    pays: pays?.nom || 'votre pays', region: L.region, rev: pays ? CTX.revenuA(pays, annee) : 'II', cultPays,
    femme: sexe === 'Femme', sexe,
    e: sexe === 'Femme' ? 'e' : '', // accord : « né » / « née »
    religion: d.naissance?.religion || 'Sans religion',
    immigre: L.nat === 'etrangere', double: L.nat === 'double', origine: L.origine?.nom,
    niveau: d.origine?.court || 'Revenu modeste',
    metier: d.enEtudes ? 'Étudiant' : d.metier?.lab || 'Sans emploi, en recherche', famille: d.enEtudes ? 'Études' : d.metier?.famille || 'Sans emploi / en recherche', comp: d.metier?.comp,
    etudiant: !!d.enEtudes,
    etudes: d.etudesIdx ?? 1,
    argent: me.jauges?.argent ?? 0, revenuJour: me.revenuJour ?? d.revenuJour ?? 5,
    sante: me.jauges?.sante ?? 10, moral: me.jauges?.moral ?? 10,
    proches: (me.proches || []).filter(p => (+p.lien || 0) > 0 && p.nom),
    etat: me.etat || {},
    vues: new Set(me.sitVues || []),
  };
  // Ce que vit le pays cette année-là, et le parcours hors de l'école.
  c.periodes = CTX.periodes(pays?.nom, L.region, annee);
  c.types = new Set(c.periodes.map(p => p.type));
  c.periode = t => c.periodes.find(p => p.type === t);
  c.guerre = c.types.has('guerre'); c.revolution = c.types.has('revolution'); c.dictature = c.types.has('dictature');
  c.famine = c.types.has('famine'); c.crise = c.types.has('crise'); c.epidemie = c.types.has('epidemie');
  c.horsEcole = !!d.horsEcole; c.jamaisEcole = d.horsEcole?.cause === 'jamais scolarisé';
  c.crime = !!d.voieHE?.crime || ['trafiquant', 'receleur'].includes(d.job?.id); c.soldat = !!d.voieHE?.soldat;
  c.pauvre = c.niveau === 'Extrême pauvreté';
  c.riche = c.niveau === 'Aisé';
  c.aise = c.niveau === 'Confortable' || c.riche;
  c.sansEmploi = c.etudiant || c.metier.startsWith('Sans emploi');
  c.entre = (a, b) => c.annee != null && c.annee >= a && c.annee <= b;
  c.dans = (...regions) => regions.includes(c.region);
  c.enPays = (...noms) => noms.includes(c.pays);
  // Un personnage secondaire du pays, avec un nom de là-bas.
  const profil = MONDE.PROFILS_RELIGION[pays?.rel] || [[100, 'Sans religion']];
  c.pnj = (sexePnj) => {
    const x = 1 + Math.floor(rnd() * 100);
    const rel = profil.find(([max]) => x <= max)[1];
    return MONDE.genererNom({ sexe: sexePnj || (rnd() < 0.5 ? 'Femme' : 'Homme'), cultPrenom: pays?.cult || 'fr', cultNom: pays?.cult || 'fr', religion: rel }, rnd);
  };
  // Un proche existant (lien > 0), sinon un nom inventé.
  c.proche = (type) => {
    const l = c.proches.filter(p => !type || p.type === type);
    if (!l.length) return null;
    const n = choisir(l, rnd).nom;
    return n === 'Mère' ? 'votre mère' : n === 'Père' ? 'votre père' : n;
  };
  c.parent = () => { const p = c.proches.find(x => x.nom === 'Mère' || x.nom === 'Père'); return p ? (p.nom === 'Mère' ? 'votre mère' : 'votre père') : null; };
  c.monnaie = (jours) => chf(Math.max(1, Math.round(jours * c.revenuJour)));
  c.ville = () => choisir(c.rev === 'F' ? ['au village', 'dans le bourg le plus proche', 'en ville, à deux heures de bus'] : ['en ville', 'dans votre quartier', 'au centre-ville', 'près de chez vous'], rnd);
  return c;
}

// ---------- Contexte historique (bandeau de la scène) ----------
export function contexteHistorique(c) {
  return c.annee == null ? null : CTX.repere(c.pays, c.region, c.annee);
}
export function epoque(c) {
  const y = c.annee;
  if (y == null) return null;
  if (y < 1950) return 'Pas de télévision, le téléphone est rare : on s\'écrit des lettres.';
  if (y < 1990) return 'Le téléphone est fixe, on s\'informe par la radio et la télé.';
  if (y < 2008) return 'Le téléphone portable se répand, Internet arrive.';
  if (y < 2022) return 'Tout le monde a un smartphone, les réseaux sociaux sont partout.';
  return 'Smartphones, réseaux sociaux et intelligence artificielle font partie du quotidien.';
}

// ---------- Situations ----------
// cond(c) : situation possible ; poids(c) : fréquence relative ; scene(c) : texte ; enjeu(c) : ce qui se joue.
const T = (o) => ({ poids: 1, cond: () => true, ...o });
export const SITUATIONS = [
  // --- Travail ---
  T({ id: 'embauche', titre: 'Entretien d\'embauche', dom: 'Travail', carac: 'CHA', dd: 14, comp: 'métier', cond: c => c.age < 55 && !c.etudiant,
    poids: c => c.sansEmploi || c.etat.Travail === 'galere' ? 4 : 1,
    scene: c => `${c.sansEmploi ? 'Après des mois de recherche' : 'Vous voulez changer de place'}, une offre ${c.ville()} vous fait envie. ${c.pnj()} vous reçoit, survole votre parcours (${['sans diplôme', 'un CFC', 'la maturité', 'un bachelor', 'un master'][c.etudes]}) et vous demande pourquoi vous plutôt qu'un autre.`,
    enjeu: c => `Réussite : le poste est à vous. Échec : une porte se ferme${c.sansEmploi ? ', et le compte en banque fond' : ''}.` }),
  T({ id: 'heures', titre: 'Heures supplémentaires imposées', dom: 'Travail', carac: 'SFR', dd: 13, cond: c => !c.sansEmploi,
    scene: c => `Votre responsable, ${c.pnj()}, annonce que l'équipe restera tard tous les soirs pendant un mois. ${c.proche() ? c.proche() + ' vous attendait ce week-end.' : 'Vous aviez des projets.'} Personne n'ose protester.`,
    enjeu: () => 'Tenir sans craquer, ou dire non et en assumer le prix.' }),
  T({ id: 'augmentation', titre: 'Demander une augmentation', dom: 'Travail', carac: 'CHA', dd: 16, comp: 'Négociation', cond: c => !c.sansEmploi && c.age >= 22,
    scene: c => `Cela fait des années que vous gagnez environ ${c.monnaie(30)} par mois. Les prix montent, ${c.proche('famille') ? c.proche('famille') + ' compte sur vous' : 'le loyer aussi'}. Vous frappez à la porte de ${c.pnj()}.`,
    enjeu: () => 'Réussite : revenu + 10 %. Échec : on vous a dans le collimateur.' }),
  T({ id: 'collegue', titre: 'Conflit avec un collègue', dom: 'Travail', carac: 'SFR', dd: 13, cond: c => !c.sansEmploi,
    scene: c => `${c.pnj()} s'attribue votre travail en réunion, devant tout le monde. Ce n'est pas la première fois. Les autres regardent leurs chaussures.` }),
  T({ id: 'restructuration', titre: 'Restructuration', dom: 'Travail', carac: 'SFR', dd: 15, cond: c => !c.sansEmploi && c.age >= 30,
    poids: c => c.entre(2008, 2010) || c.entre(1929, 1935) || c.entre(1973, 1976) ? 3 : 1,
    scene: c => `Une lettre circule : l'entreprise « se réorganise ». ${c.annee ? 'En ' + c.annee + ', ' : ''}on parle d'un tiers des postes supprimés. Votre nom est sur une liste, ou peut-être pas.`,
    enjeu: () => 'Réussite : vous passez entre les gouttes. Échec : licenciement ou mutation.' }),
  T({ id: 'reve', titre: 'Une occasion liée à votre rêve', dom: 'Travail', carac: 'CHA', dd: 15, cond: c => !!c.d.reve,
    scene: c => `Votre rêve (« ${c.d.reve.toLowerCase()} ») semble soudain à portée de main : ${c.pnj()} vous propose quelque chose qui pourrait tout changer. Il faut se décider vite et convaincre.`,
    enjeu: () => 'Réussite : un vrai pas vers le rêve. Échec : l\'occasion passe.' }),
  T({ id: 'reconversion', titre: 'Reconversion professionnelle', dom: 'Travail', carac: 'ESP', dd: 16, cond: c => c.age >= 30 && c.age < 58,
    scene: c => `${c.metier}, c'est fini pour vous : trop dur, trop mal payé ou plus d'avenir. Une formation existe, mais il faut tenir des mois sans revenu complet.` }),
  T({ id: 'techno', titre: 'Nouvelle technologie au travail', dom: 'Travail', carac: 'ESP', dd: 14, comp: 'Informatique', cond: c => !c.sansEmploi && c.annee >= 1985,
    scene: c => `Du jour au lendemain, ${c.annee < 2000 ? 'des ordinateurs arrivent sur les bureaux' : c.annee < 2020 ? 'un nouveau logiciel remplace toutes vos habitudes' : 'une intelligence artificielle fait la moitié de vos tâches'}. Les plus jeunes s'adaptent vite. Vous, ${c.age} ans, devez suivre.` }),
  T({ id: 'informel', titre: 'Petits boulots au jour le jour', dom: 'Travail', carac: 'FOR', dd: 13, cond: c => c.pauvre || c.rev === 'F', poids: 3,
    scene: c => `Pas de contrat, pas de fiche de paie : chaque matin, vous attendez ${c.ville()} qu'on vous prenne pour la journée. Aujourd'hui, ${c.pnj('Homme')} cherche des bras pour un chantier, mais vous êtes vingt à attendre.`,
    enjeu: c => `Réussite : environ ${c.monnaie(1)} gagnés, et peut-être une place régulière. Échec : rien ce jour-là.` }),
  T({ id: 'discrimination', titre: 'Discrimination à l\'embauche', dom: 'Travail', carac: 'SFR', dd: 15, cond: c => (c.femme && c.annee != null && c.annee < 1975) || c.immigre || c.double, poids: 2,
    scene: c => c.femme && c.annee < 1975
      ? `Le poste vous revient sur le papier, mais ${c.pnj('Homme')} vous explique qu'« une femme mariée devrait rester à la maison ». Votre mari doit même signer certains papiers à votre place.`
      : `Votre nom ou votre accent trahit vos origines${c.origine ? ' (' + c.origine + ')' : ''}. Le recruteur, ${c.pnj()}, devient soudain très pressé.` }),
  // --- Études supérieures ---
  T({ id: 'partiels', titre: 'Année décisive à la haute école', dom: 'Démarches', carac: 'ESP', dd: 14, cond: c => c.etudiant, poids: 5,
    scene: c => `Les examens de fin d'année arrivent ${c.ville()}. ${c.pnj()}, en tête de promo, propose de réviser ensemble ; ${c.argent < c.revenuJour * 30 ? 'mais le job du soir vous prend toutes vos heures.' : 'mais les soirées étudiantes vous tentent aussi.'}`,
    enjeu: () => 'Réussite : l\'année est validée, avec mention si c\'est net. Échec : redoublement, une année de plus sans salaire.' }),
  T({ id: 'jobEtudiant', titre: 'Petit boulot étudiant', dom: 'Argent', carac: 'SFR', dd: 13, cond: c => c.etudiant && !c.riche, poids: 3,
    scene: c => `Le loyer tombe dans dix jours. ${c.pnj()} cherche quelqu'un pour des services du soir ${c.ville()}, payés environ ${c.monnaie(10)} le mois. Les cours du matin, eux, ne bougent pas.`,
    enjeu: () => 'Réussite : vous tenez les deux. Échec : les notes ou le compte en banque en pâtissent.' }),
  T({ id: 'stage', titre: 'Stage dans une entreprise', dom: 'Travail', carac: 'CHA', dd: 14, cond: c => c.etudiant, poids: 3,
    scene: c => `Un stage de fin d'études chez ${c.pnj()}, qui recrute parfois ses stagiaires. On vous confie un vrai dossier dès la première semaine.`,
    enjeu: () => 'Réussite : une promesse d\'embauche pour la fin des études. Échec : une ligne sur le CV, sans plus.' }),
  // --- Argent ---
  T({ id: 'logement', titre: 'Trouver un logement', dom: 'Argent', carac: 'CHA', dd: 13, cond: c => c.age < 45,
    scene: c => `Vous devez quitter ${c.age < 25 ? 'la maison familiale' : 'votre logement'}. Les visites s'enchaînent ${c.ville()} ; ${c.pnj()} exige ${c.aise ? 'trois fiches de paie et un garant' : 'trois mois d\'avance en liquide'}. Il y a déjà dix candidats.` }),
  T({ id: 'finmois', titre: 'Fin de mois impossible', dom: 'Argent', carac: 'SFR', dd: 14, cond: c => !c.riche, poids: c => c.argent < c.revenuJour * 30 ? 3 : 1,
    scene: c => `Il reste ${c.monnaie(3)} sur le compte et dix jours avant la paie. ${c.proche('famille') ? c.proche('famille') + ' vous a demandé un coup de main, et vous n\'avez pas osé dire non.' : 'Le frigo est presque vide.'} Il va falloir choisir ce qu'on ne paiera pas.` }),
  T({ id: 'arnaque', titre: 'Une arnaque bien ficelée', dom: 'Argent', carac: 'INT', dd: 14, comp: 'Informatique',
    scene: c => c.annee >= 2000
      ? `Un message urgent : « votre compte va être bloqué ». Le logo est parfait, ${c.pnj()} au téléphone connaît votre adresse. Il ne manque que votre code.`
      : `Un homme bien habillé, ${c.pnj('Homme')}, propose un placement « garanti » à tout le quartier. Vos voisins ont déjà signé.` }),
  T({ id: 'achat', titre: 'Négocier un gros achat', dom: 'Argent', carac: 'CHA', dd: 14, comp: 'Négociation', cond: c => c.argent > c.revenuJour * 20,
    scene: c => `${c.annee < 1960 ? 'Une charrette, un vélo ou une machine à coudre' : c.annee < 1990 ? 'Une voiture d\'occasion' : 'Une voiture ou du matériel pour le travail'} : vous en avez besoin. ${c.pnj('Homme')} en demande environ ${c.monnaie(60)}, bien trop cher.` }),
  T({ id: 'dette', titre: 'Rembourser une dette', dom: 'Argent', carac: 'SFR', dd: 15, cond: c => c.etat.Argent === 'galere', poids: 5,
    scene: c => `Depuis votre dernier coup dur, la dette court. ${c.pnj()} vous appelle tous les jours ; aujourd'hui, la voix est devenue menaçante.`,
    enjeu: () => 'Réussite : un plan de remboursement tenable. Échec : saisie ou pire.' }),
  T({ id: 'placement', titre: 'Un placement tentant', dom: 'Argent', carac: 'INT', dd: 15, cond: c => c.argent > c.revenuJour * 60 || c.aise,
    scene: c => `${c.pnj()} vous parle d'${c.annee >= 2015 ? 'une cryptomonnaie' : c.annee >= 1995 ? 'actions d\'une entreprise Internet' : 'un terrain qui va prendre de la valeur'}. « Tout le monde en achète. »`,
    enjeu: () => 'Réussite : épargne + 25 %. Échec : perte de la moitié de la mise.' }),
  T({ id: 'heritage', titre: 'Héritage disputé', dom: 'Argent', carac: 'CHA', dd: 14, cond: c => c.age >= 35,
    scene: c => `Un oncle est mort. Chez le notaire, les cousins se regardent en chiens de faïence ; ${c.pnj()} prétend avoir une promesse écrite.` }),
  T({ id: 'remittance', titre: 'Envoyer de l\'argent à la famille', dom: 'Argent', carac: 'SFR', dd: 13, cond: c => c.immigre || c.double || c.pauvre,
    scene: c => `${c.immigre || c.double ? 'La famille restée ' + (c.origine ? 'en ' + c.origine : 'au pays') : 'Votre famille au village'} compte sur vous : une toiture, des frais d'école, des médicaments. ${c.pnj()} vous écrit chaque semaine.` }),
  // --- Santé ---
  T({ id: 'maladie', titre: 'Une maladie qui traîne', dom: 'Santé', carac: 'FOR', dd: 13,
    poids: c => c.rev === 'F' || c.entre(1918, 1920) || c.entre(2020, 2021) ? 3 : 1,
    scene: c => `${c.entre(2020, 2021) ? 'Le Covid circule partout.' : c.entre(1918, 1920) ? 'La grippe espagnole fauche les voisins.' : c.rev === 'F' ? 'Le paludisme ou une infection : le centre de santé est loin et manque de médicaments.' : 'Fièvre, toux, fatigue.'} Vous tenez debout de justesse, et ${c.sansEmploi ? 'personne ne vous attend' : 'le travail attend'}.` }),
  T({ id: 'bilan', titre: 'Bilan de santé inquiétant', dom: 'Santé', carac: 'FOR', dd: 14, cond: c => c.age >= 40,
    scene: c => `Le docteur ${c.pnj()} relit vos analyses deux fois. « Il va falloir changer des choses, et vite. » ${c.rev === 'F' ? 'Le traitement coûte plus d\'un mois de revenu.' : ''}` }),
  T({ id: 'accident', titre: 'Accident de la route évité de justesse', dom: 'Santé', carac: 'ADR', dd: 13, comp: 'Conduite', cond: c => c.annee == null || c.annee >= 1930,
    scene: c => `${c.rev === 'F' ? 'Le minibus bondé' : 'La voiture'} prend un virage trop vite, la route est mouillée, un camion arrive en face.` }),
  T({ id: 'fete', titre: 'Une fête la veille d\'un jour important', dom: 'Santé', carac: 'SFR', dd: 13, cond: c => c.age < 35,
    scene: c => `${c.proche('social') || c.pnj()} insiste : « Juste un verre ! » Demain, ${c.sansEmploi ? 'un entretien' : 'une grosse journée'}. La musique est déjà forte.` }),
  T({ id: 'chronique', titre: 'Douleurs qui ne passent plus', dom: 'Santé', carac: 'FOR', dd: 13, comp: 'Sport', cond: c => c.age >= 45,
    scene: c => `Le dos, les genoux, le souffle : ${c.age} ans, ça se sent. ${['Bâtiment et artisanat', 'Transport et logistique', 'Restauration et hôtellerie'].includes(c.famille) ? 'Votre métier physique n\'arrange rien.' : 'Rester assis toute la journée n\'aide pas.'}` }),
  T({ id: 'rechute', titre: 'Se relever après le coup dur', dom: 'Santé', carac: 'SFR', dd: 15, cond: c => c.etat.Santé === 'galere' || c.sante < 6, poids: 5,
    scene: c => `Depuis votre dernier problème de santé, rien n'est comme avant. ${c.proche() ? c.proche() + ' vous pousse à vous soigner sérieusement.' : 'Vous êtes seul' + c.e + ' face aux rendez-vous médicaux.'}` }),
  // --- Relations ---
  T({ id: 'rencontre', titre: 'Un rendez-vous qui compte', dom: 'Relations', carac: 'CHA', dd: 12, cond: c => c.age < 50,
    scene: c => `${c.annee >= 2012 ? 'Une application vous a mis en relation avec' : 'Des amis vous ont présenté' + c.e + ' à'} ${c.pnj(c.femme ? (c.rnd() < 0.9 ? 'Homme' : 'Femme') : (c.rnd() < 0.9 ? 'Femme' : 'Homme'))}. Vous vous retrouvez ${c.ville()}. Vous avez répété trois phrases dans votre tête.`,
    enjeu: () => 'Réussite : une histoire commence (nouveau proche). Échec : malaise.' }),
  T({ id: 'mariage', titre: 'Pression pour se marier', dom: 'Relations', carac: 'SFR', dd: 14, cond: c => c.age >= 20 && c.age < 35 && (c.annee != null && c.annee < 1980 || ['Musulmane', 'Hindoue'].includes(c.religion) || c.rev === 'F'),
    scene: c => `${c.parent() || 'Votre famille'} a « trouvé quelqu'un de bien » : ${c.pnj(c.femme ? 'Homme' : 'Femme')}, d'une famille respectable. La rencontre est prévue dimanche, ${c.religion === 'Sans religion' ? 'tout le monde' : 'toute la communauté'} est au courant.` }),
  T({ id: 'parent', titre: 'Devenir parent', dom: 'Relations', carac: 'SFR', dd: 14, cond: c => c.age >= 18 && c.age < 45,
    scene: c => `${c.femme ? 'Vous êtes enceinte.' : 'Votre compagne est enceinte.'} ${c.rev === 'F' ? 'La maternité la plus proche est à des heures.' : 'Il faut tout préparer.'} ${c.argent < c.revenuJour * 30 ? 'Et l\'argent manque déjà.' : ''}`,
    enjeu: () => 'Réussite : un enfant arrive dans de bonnes conditions (nouveau proche, lien 4). Échec : grossesse difficile, couple sous tension.' }),
  T({ id: 'couple', titre: 'Crise de couple', dom: 'Relations', carac: 'CHA', dd: 15, cond: c => c.age >= 25,
    scene: c => `Les disputes reviennent pour un rien : l'argent, ${c.annee >= 2010 ? 'les écrans' : 'les belles-familles'}, la fatigue. Ce soir, la porte a claqué.` }),
  T({ id: 'parentage', titre: 'Un parent âgé devient dépendant', dom: 'Relations', carac: 'SFR', dd: 14, cond: c => c.age >= 38 && !!c.parent(), poids: 2,
    scene: c => `${c.parent()} ne peut plus vivre seul${c.parent() === 'votre mère' ? 'e' : ''}. ${c.rev === 'E' ? 'Une maison de retraite coûte une fortune.' : 'Dans votre famille, on s\'occupe des siens : c\'est à vous de l\'accueillir.'}` }),
  T({ id: 'ami', titre: 'Un ami en détresse', dom: 'Relations', carac: 'INT', dd: 12,
    scene: c => `${c.proche('social') || c.pnj()} vous appelle à deux heures du matin, la voix cassée. Il faut venir, maintenant.` }),
  T({ id: 'deuil', titre: 'Deuil d\'un proche', dom: 'Relations', carac: 'SFR', dd: 13, cond: c => c.age >= 30, poids: c => c.age >= 50 ? 2 : 1,
    scene: c => `${c.proche() ? 'Un coup de fil : ' + c.proche() + ' est à l\'hôpital, et c\'est grave.' : 'Un coup de fil au petit matin : quelqu\'un que vous aimiez est parti.'} Il faut organiser, consoler, tenir debout.` }),
  T({ id: 'reconcil', titre: 'Recoller les morceaux', dom: 'Relations', carac: 'CHA', dd: 15, cond: c => c.etat.Relations === 'galere', poids: 5,
    scene: c => `Depuis la rupture, le silence est pesant. ${c.pnj()} vous fait savoir qu'une discussion est peut-être possible, si vous faites le premier pas.` }),
  T({ id: 'religion', titre: 'Une fête religieuse en famille', dom: 'Relations', carac: 'CHA', dd: 11, cond: c => ['Chrétienne', 'Musulmane', 'Hindoue', 'Bouddhiste', 'Juive'].includes(c.religion),
    scene: c => `${{ Chrétienne: 'Noël', Musulmane: 'L\'Aïd', Hindoue: 'Diwali', Bouddhiste: 'Le Nouvel An', Juive: 'Pessah' }[c.religion]} réunit toute la famille. ${c.parent() ? c.parent() + ' compte sur vous pour' : 'On compte sur vous pour'} ${c.aise ? 'recevoir tout le monde' : 'aider aux frais'}, et un vieux conflit menace de ressortir à table.` }),
  T({ id: 'grandparent', titre: 'Devenir grand-parent', dom: 'Relations', carac: 'CHA', dd: 11, cond: c => c.age >= 45,
    scene: () => 'Un petit-enfant arrive. On vous demande de garder le bébé trois jours par semaine. Vous aviez d\'autres projets.' }),
  // --- Démarches ---
  T({ id: 'papiers', titre: 'Papiers et titre de séjour', dom: 'Démarches', carac: 'ESP', dd: 14, comp: 'Paperasse', cond: c => c.immigre || c.double, poids: 4,
    scene: c => `Votre titre de séjour expire dans deux mois${c.double ? ', ou c\'est votre double nationalité qu\'on conteste' : ''}. Au guichet, ${c.pnj()} réclame un document qui n'existe ${c.origine ? 'plus en ' + c.origine : 'nulle part'}.` }),
  T({ id: 'examen', titre: 'Examen ou concours décisif', dom: 'Démarches', carac: 'ESP', dd: 15, cond: c => !c.horsEcole && !c.guerre && c.age < 35 && (c.annee == null || c.annee >= 1920),
    scene: c => `Un concours, un permis ou un diplôme du soir : ${c.etudes <= 1 ? 'votre revanche sur l\'école' : 'la marche suivante'}. Il reste trois semaines et vous travaillez à côté.` }),
  T({ id: 'aide', titre: 'Demander une aide', dom: 'Démarches', carac: 'ESP', dd: 14, comp: 'Paperasse', cond: c => !c.riche && c.rev !== 'F',
    scene: c => `Une aide existe pour les gens dans votre situation. Le dossier fait vingt pages, ${c.annee >= 2010 ? 'le site plante' : 'le bureau n\'ouvre que le mardi matin'}, et ${c.pnj()} au guichet a l'air épuisé.` }),
  T({ id: 'police', titre: 'Contrôle de police', dom: 'Démarches', carac: 'SFR', dd: 13,
    poids: c => c.immigre || c.rev === 'F' ? 2 : 1,
    scene: c => `Un contrôle ${c.ville()}. L'agent ${c.pnj('Homme')} vous parle sèchement et garde vos papiers plus longtemps que nécessaire. ${c.rev === 'F' ? 'On vous fait comprendre qu\'un petit billet arrangerait tout.' : ''}` }),
  T({ id: 'voisin', titre: 'Litige avec un voisin', dom: 'Démarches', carac: 'SFR', dd: 12, cond: c => c.age >= 30,
    scene: c => `${c.pnj()} a construit un mur qui empiète sur votre terrain, ou fait du bruit toutes les nuits. Les mots ne suffisent plus.` }),
  T({ id: 'retraite', titre: 'Dossier de retraite', dom: 'Démarches', carac: 'ESP', dd: 14, comp: 'Paperasse', cond: c => c.age >= 58 && c.rev !== 'F',
    scene: c => `Il manque des années de cotisation ${c.metier.startsWith('Sans emploi') || c.pauvre ? 'parce que vous avez souvent travaillé sans contrat' : 'que personne ne retrouve'}. La pension pourrait être maigre.` }),
  // --- Histoire : situations liées à l'époque et au pays ---
  T({ id: 'guerre', titre: 'La guerre frappe à la porte', dom: 'Santé', carac: 'SFR', dd: 16, poids: 6,
    cond: c => c.age >= 16 && c.guerre,
    scene: c => c.femme
      ? `${c.periode('guerre').nom[0].toUpperCase() + c.periode('guerre').nom.slice(1)} : les hommes sont partis, la ville est bombardée ou menacée. Vous tenez la maison, le ravitaillement, les enfants des autres. Une nuit, les sirènes ne s'arrêtent pas.`
      : `${c.periode('guerre').nom[0].toUpperCase() + c.periode('guerre').nom.slice(1)} : ${c.soldat ? 'vos anciens chefs de milice viennent vous rechercher' : 'l\'ordre de mobilisation arrive'}. ${c.parent() ? c.parent() + ' pleure en silence.' : ''} Vous partez au front, ou vous cherchez un moyen d'y échapper.`,
    enjeu: () => 'Réussite : vous traversez cette période. Échec critique : danger de mort.' }),
  T({ id: 'crise29', titre: 'La Grande Dépression', dom: 'Argent', carac: 'SFR', dd: 16, poids: 5, cond: c => c.entre(1929, 1936) && c.dans('Amériques', 'Europe'),
    scene: c => `La banque a fermé ses portes avec vos économies dedans. Des files de chômeurs s'allongent devant les soupes populaires.` }),
  T({ id: 'exode', titre: 'Fuir', dom: 'Démarches', carac: 'ADR', dd: 16, poids: 5,
    cond: c => c.guerre && c.periodes.some(p => p.type === 'guerre' && c.annee - p.de >= 1) || c.entre(1975, 1980) && c.enPays('Viêt Nam', 'Cambodge'),
    scene: c => `Il faut partir, tout de suite, avec ce qu'on peut porter. Les routes sont dangereuses, les frontières se ferment. ${c.pnj()} connaît un passeur, mais il demande tout ce que vous avez.` }),
  T({ id: 'revolution', titre: 'Dénonciations', dom: 'Relations', carac: 'SFR', dd: 15, poids: 5, cond: c => c.periodes.some(p => p.nom === 'la Révolution culturelle'),
    scene: c => `Au comité de quartier, ${c.pnj()} vous accuse d'« esprit bourgeois ». On vous demande de critiquer publiquement vos propres parents.` }),
  T({ id: 'famine', titre: 'La faim', dom: 'Santé', carac: 'FOR', dd: 16, poids: 6, cond: c => c.famine,
    scene: c => `Les récoltes ont disparu. On mange des racines, de l'écorce. Les plus faibles du village s'éteignent un à un.` }),
  T({ id: 'chuteurss', titre: 'Le monde d\'avant s\'écroule', dom: 'Argent', carac: 'INT', dd: 15, poids: 4, cond: c => c.entre(1990, 1998) && c.enPays('Russie', 'Ukraine', 'Biélorussie', 'Moldavie', 'Ouzbékistan', 'Roumanie', 'Bulgarie', 'Pologne'),
    scene: c => `Votre salaire n'est plus versé depuis trois mois, la monnaie ne vaut plus rien. ${c.pnj('Homme')} propose une affaire louche mais lucrative.` }),
  T({ id: 'crise08', titre: 'La crise de 2008', dom: 'Argent', carac: 'SFR', dd: 15, poids: 4, cond: c => c.entre(2008, 2011) && c.dans('Amériques', 'Europe'),
    scene: c => `Les banques vacillent, ${c.argent > c.revenuJour * 60 ? 'vos placements ont perdu un tiers' : 'les licenciements tombent autour de vous'}. ${c.pnj()} a perdu sa maison le mois dernier.` }),
  T({ id: 'covid', titre: 'Confinement', dom: 'Relations', carac: 'SFR', dd: 13, poids: 5, cond: c => c.entre(2020, 2021),
    scene: c => `Tout le monde enfermé. ${['Santé et social', 'Transport et logistique', 'Commerce et vente'].includes(c.famille) ? 'Vous, vous continuez à travailler en première ligne, avec la peur de rapporter le virus.' : c.rev === 'F' ? 'Sans travail possible, il n\'y a plus rien à manger à la fin de la semaine.' : 'Les journées se ressemblent, le moral s\'effrite.'}` }),
  T({ id: 'sida', titre: 'Le test', dom: 'Santé', carac: 'SFR', dd: 14, poids: 3, cond: c => c.entre(1985, 2005) && c.dans('Afrique') && c.age < 50,
    scene: c => `${c.pnj()}, un ami, est mort « d'une longue maladie ». Au dispensaire, on vous propose un test. Personne n'en parle à voix haute.` }),
  T({ id: 'independance', titre: 'L\'indépendance', dom: 'Démarches', carac: 'CHA', dd: 13, poids: 4, cond: c => c.entre(1957, 1966) && c.dans('Afrique') && c.age < 40,
    scene: c => `Le pays devient indépendant : nouveau drapeau, nouveaux postes à pourvoir dans l'administration. ${c.pnj('Homme')}, un ancien camarade d'école, devient ministre.`,
    enjeu: () => 'Réussite : une place dans le nouvel État. Échec : vous restez sur le bord de la route.' }),
  T({ id: 'apartheid', titre: 'Le laissez-passer', dom: 'Démarches', carac: 'SFR', dd: 16, poids: 4, cond: c => c.entre(1950, 1993) && c.enPays('Afrique du Sud'),
    scene: c => `Un policier exige votre laissez-passer pour entrer dans le quartier « réservé ». ${c.pnj()} a été arrêté hier pour moins que ça.` }),
  T({ id: 'soulevement', titre: 'La rue se soulève', dom: 'Relations', carac: 'CHA', dd: 15, poids: 5,
    cond: c => c.revolution && !c.periodes.some(p => p.nom === 'la Révolution culturelle') && c.age >= 16,
    scene: c => `${c.periode('revolution').txt} ${c.pnj()} vous presse de descendre dans la rue ; ${c.parent() || 'votre famille'} vous supplie de rester à l'abri.`,
    enjeu: () => 'Réussite : vous êtes du bon côté quand le vent tourne (réputation +1). Échec : arrêté, blessé ou mis à l\'écart.' }),
  T({ id: 'policePolitique', titre: 'La police politique', dom: 'Démarches', carac: 'SFR', dd: 15, poids: 3, cond: c => c.dictature && c.age >= 18,
    scene: c => `${c.periode('dictature').txt} Deux hommes en civil vous attendent en bas de chez vous. Ils veulent savoir ce que ${c.pnj()}, un collègue, dit le soir quand il a bu.`,
    enjeu: () => 'Réussite : vous vous en sortez sans trahir personne. Échec : interrogatoire, fichage, carrière bloquée.' }),
  T({ id: 'criseLocale', titre: 'L\'argent ne vaut plus rien', dom: 'Argent', carac: 'INT', dd: 15, poids: 4,
    cond: c => c.crise && !c.entre(1929, 1936) && !c.entre(2008, 2011) && !(c.entre(1990, 1998) && c.periode('crise')?.nom === 'l\'effondrement post-soviétique'),
    scene: c => `${c.periode('crise').txt} Les prix changent chaque semaine. ${c.pnj()} vous conseille de tout changer en dollars ou en or, tant qu'il est temps.` }),
  T({ id: 'epidemieLocale', titre: 'L\'épidémie', dom: 'Santé', carac: 'FOR', dd: 14, poids: 4, cond: c => c.epidemie && !c.entre(2020, 2021) && !(c.dans('Afrique') && c.entre(1985, 2005)),
    scene: c => `${c.periode('epidemie').txt} Dans votre rue, ${c.pnj()} est tombé malade hier.` }),
  // --- Hors de l'école : la vie sans diplôme, la rue, la bande ---
  T({ id: 'coup', titre: 'Un coup facile', dom: 'Argent', carac: 'INT', dd: 15, poids: c => c.crime ? 5 : 2, cond: c => c.crime || (c.horsEcole && (c.pauvre || c.rev === 'F') && c.age < 40),
    scene: c => `${c.pnj('Homme')}, ${c.crime ? 'un ancien de la bande' : 'une connaissance du quartier'}, a un plan : une livraison à faire, un entrepôt mal gardé, ${c.monnaie(30)} pour une nuit de travail. Personne ne posera de questions… sauf la police, si ça tourne mal.`,
    enjeu: () => 'Réussite : de l\'argent vite gagné. Échec : arrestation, prison ou règlement de comptes.' }),
  T({ id: 'illettre', titre: 'Un papier impossible à lire', dom: 'Démarches', carac: 'INT', dd: 14, poids: 3, cond: c => c.horsEcole,
    scene: c => `${c.annee >= 2005 ? 'Un formulaire en ligne' : 'Un contrat'} qu'il faut signer avant vendredi. ${c.jamaisEcole ? 'Vous n\'avez jamais appris à lire' : 'Vous avez quitté l\'école trop tôt pour comprendre ce jargon'}, et ${c.pnj()} vous presse de signer « là, en bas ».` }),
  T({ id: 'souvenirs', titre: 'Les nuits de la guerre', dom: 'Santé', carac: 'SFR', dd: 15, poids: 3, cond: c => c.soldat && c.age < 50,
    scene: c => `Un bruit de pétard dans la rue, et vous voilà de nouveau au milieu des combats, l'arme à la main. ${c.pnj()} remarque que vous ne dormez plus.` }),
  T({ id: 'migration', titre: 'Partir chercher mieux ailleurs', dom: 'Démarches', carac: 'ADR', dd: 15, cond: c => (c.rev === 'F' || c.pauvre || c.rev === 'II') && c.age >= 18 && c.age < 40, poids: 2,
    scene: c => `${c.pnj('Homme')}, un cousin parti ${c.region === 'Afrique' ? 'en Europe' : c.region === 'Amériques' ? 'aux États-Unis' : 'dans un pays du Golfe'}, envoie des photos et de l'argent. Il dit qu'il y a du travail. Le voyage coûte ${c.monnaie(200)}, et il est risqué.`,
    enjeu: () => 'Réussite : vous partez et trouvez un travail (revenu × 2, mais loin des proches). Échec : argent perdu, retour à la case départ.' }),
];

const majuscules = t => t.replace(/(^|[.!?»]\s+)([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());

// Ajustements de difficulté selon la fiche : [écart, raison].
export function ajustements(t, c) {
  const a = [];
  if (t.dom === 'Argent' || t.dom === 'Démarches') {
    if (c.pauvre) a.push([2, 'extrême pauvreté']);
    else if (c.riche) a.push([-2, 'famille aisée']);
    else if (c.niveau === 'Confortable') a.push([-1, 'milieu confortable']);
  }
  if (t.dom === 'Démarches' && c.immigre) a.push([2, 'nationalité étrangère']);
  if (t.dom === 'Démarches' && c.double) a.push([-1, 'double nationalité']);
  if (t.dom === 'Travail') {
    if (c.etudes >= 4) a.push([-1, 'diplômé' + c.e]);
    if (c.etudes === 0) a.push([1, 'sans diplôme']);
    if (c.guerre) a.push([2, 'pays en guerre']);
  }
  if (t.dom === 'Santé') {
    if (c.rev === 'F') a.push([2, 'système de santé limité']);
    if (c.rev === 'E') a.push([-1, 'bons soins']);
    if (c.age >= 65) a.push([2, 'âge']);
  }
  if (t.dom === 'Santé' && (c.guerre || c.famine)) a.push([2, c.guerre ? 'guerre dans le pays' : 'famine']);
  if (t.dom === 'Argent' && (c.guerre || c.crise)) a.push([1, c.guerre ? 'économie de guerre' : 'crise économique']);
  if (t.dom === 'Démarches' && c.dictature) a.push([1, 'régime autoritaire']);
  if (t.dom === 'Démarches' && c.horsEcole) a.push([c.jamaisEcole ? 2 : 1, c.jamaisEcole ? 'jamais allé' + c.e + ' à l\'école' : 'école quittée tôt']);
  if (t.dom === 'Relations' && c.moral < 5) a.push([1, 'moral bas']);
  if (t.dom === 'Relations' && c.proches.length >= 4) a.push([-1, 'bien entouré' + c.e]);
  return a;
}

// Liste des situations possibles avec leur poids (sans celles déjà vécues récemment).
// En temps de guerre, de famine ou de révolution, la vie ordinaire passe au second plan.
const CALMES = new Set(['augmentation', 'techno', 'placement', 'achat', 'fete', 'reve', 'heritage', 'retraite', 'aide', 'logement']);
export function possibles(c) {
  const ok = SITUATIONS.filter(t => t.cond(c) && !c.vues.has(t.id));
  const trouble = c.guerre || c.famine ? 0.25 : c.revolution ? 0.5 : 1;
  return ok.map(t => ({ t, w: (typeof t.poids === 'function' ? t.poids(c) : t.poids) * (CALMES.has(t.id) ? trouble : 1) })).filter(x => x.w > 0);
}

// n : résultat du d20 (1 à 20) qui choisit parmi les situations possibles, au prorata de leur poids.
export function genererSituation(me, d, party, n, rnd = Math.random) {
  const c = contexte(me, d, party, rnd);
  let tous = possibles(c);
  if (!tous.length) { c.vues = new Set(); tous = possibles(c); }
  const ton = tonDe(n);
  let l = tous.filter(x => (REPONSES[x.t.id]?.ton || 'quotidien') === ton);
  if (!l.length) l = tous;
  const tot = l.reduce((a, x) => a + x.w, 0);
  let x = rnd() * tot, pick = l[l.length - 1].t;
  for (const e of l) { if ((x -= e.w) < 0) { pick = e.t; break; } }
  const aj = ajustements(pick, c);
  const dd = Math.max(5, Math.min(25, pick.dd + aj.reduce((s, [v]) => s + v, 0)));
  const comp = pick.comp === 'métier' ? c.comp : pick.comp;
  const lieu = [c.pays, c.annee].filter(Boolean).join(', ');
  const scene = majuscules(pick.scene(c).replace(/\s+/g, ' ').trim());
  const histoire = contexteHistorique(c);
  return {
    id: pick.id, ton, titre: pick.titre, txt: pick.titre, dom: pick.dom, carac: pick.carac, dd, ddBase: pick.dd, ajust: aj, comp, n,
    lieu, histoire: scene.startsWith(histoire) ? null : histoire, epoque: epoque(c), scene,
    enjeu: pick.enjeu ? pick.enjeu(c) : null,
  };
}

// ---------- Ton et réponses ----------
// ton : 'crise' (tirée sur un d20 de 1 à 3), 'chance' (18 à 20) ou 'quotidien' (4 à 17).
// Trois réponses par situation : prudente, mesurée, audacieuse [texte, caractéristique].
const R3 = (ton, p, m, a) => ({ ton, r: [p, m, a] });
export const REPONSES = {
  partiels: { ton: 'quotidien', r: [['Réviser seul le minimum', 'SFR'], ['Suivre le groupe de travail', 'ESP'], ['Viser la mention en sacrifiant tout le reste', 'ESP']] },
  jobEtudiant: { ton: 'quotidien', r: [['Quelques heures le week-end', 'SFR'], ['Un vrai mi-temps', 'FOR'], ['Deux jobs en même temps', 'FOR']] },
  stage: { ton: 'quotidien', r: [['Faire ce qu\'on vous demande', 'SFR'], ['Proposer une idée', 'ESP'], ['Demander directement un poste', 'CHA']] },
  embauche: R3('chance', ['Réciter un parcours sans fausse note', 'ESP'], ['Raconter honnêtement ce que vous savez faire', 'CHA'], ['Négocier salaire et conditions dès le premier entretien', 'CHA']),
  heures: R3('quotidien', ['Serrer les dents et tout accepter', 'SFR'], ['Accepter, mais poser vos limites', 'CHA'], ['Refuser et entraîner les collègues avec vous', 'CHA']),
  augmentation: R3('chance', ['Demander une prime ponctuelle', 'CHA'], ['Présenter vos résultats et demander 10 %', 'INT'], ['Menacer de partir chez un concurrent', 'CHA']),
  collegue: R3('quotidien', ['Laisser passer et garder des preuves', 'ESP'], ['Lui en parler seul à seul', 'CHA'], ['Le recadrer devant toute l\'équipe', 'CHA']),
  restructuration: R3('crise', ['Faire profil bas et redoubler d\'efforts', 'SFR'], ['Défendre votre poste auprès de la direction', 'CHA'], ['Négocier un départ avec une grosse indemnité', 'INT']),
  reve: R3('chance', ['Y aller à côté de votre emploi', 'SFR'], ['Prendre un congé pour tenter le coup', 'CHA'], ['Tout quitter pour votre rêve', 'CHA']),
  reconversion: R3('quotidien', ['Se former le soir sans rien lâcher', 'SFR'], ['Faire une formation financée', 'ESP'], ['Démissionner et repartir de zéro', 'INT']),
  techno: R3('quotidien', ['Apprendre le minimum avec un collègue', 'SFR'], ['Suivre la formation sérieusement', 'ESP'], ['Devenir l\'expert de l\'équipe', 'INT']),
  informel: R3('quotidien', ['Prendre ce qu\'on vous donne', 'SFR'], ['Se placer devant et montrer vos bras', 'FOR'], ['Proposer au chef de chantier de recruter pour lui', 'CHA']),
  discrimination: R3('crise', ['Encaisser et chercher ailleurs', 'SFR'], ['Insister calmement sur vos compétences', 'CHA'], ['Dénoncer publiquement la discrimination', 'CHA']),
  logement: R3('quotidien', ['Prendre un logement plus petit et plus loin', 'SFR'], ['Monter un dossier impeccable', 'ESP'], ['Convaincre le propriétaire de vous choisir, vous', 'CHA']),
  finmois: R3('quotidien', ['Se priver de tout jusqu\'à la paie', 'SFR'], ['Demander un délai pour une facture', 'CHA'], ['Emprunter pour tenir', 'CHA']),
  arnaque: R3('crise', ['Raccrocher et ne rien faire', 'ESP'], ['Vérifier par vous-même avant tout', 'INT'], ['Faire semblant de jouer le jeu pour piéger l\'escroc', 'INT']),
  achat: R3('quotidien', ['Payer le prix demandé pour en finir', 'SFR'], ['Marchander poliment', 'CHA'], ['Faire baisser le prix de moitié', 'CHA']),
  dette: R3('crise', ['Rembourser petit à petit en se privant', 'SFR'], ['Négocier un échéancier', 'CHA'], ['Refuser de payer et tenir tête', 'SFR']),
  placement: R3('chance', ['Placer une petite somme', 'ESP'], ['Se renseigner, puis investir le quart', 'INT'], ['Tout miser', 'INT']),
  heritage: R3('quotidien', ['Renoncer à votre part pour avoir la paix', 'SFR'], ['Négocier un partage équitable', 'CHA'], ['Prendre un avocat et tout réclamer', 'INT']),
  remittance: R3('quotidien', ['Envoyer ce que vous pouvez', 'SFR'], ['Fixer une somme régulière', 'ESP'], ['Envoyer beaucoup et vous serrer la ceinture', 'SFR']),
  maladie: R3('crise', ['Se reposer et attendre', 'FOR'], ['Aller consulter', 'ESP'], ['Continuer à travailler malgré tout', 'FOR']),
  bilan: R3('crise', ['Suivre le traitement à la lettre', 'SFR'], ['Changer d\'hygiène de vie', 'SFR'], ['Ignorer l\'avertissement', 'FOR']),
  accident: R3('crise', ['Freiner à fond', 'ADR'], ['Garder son sang-froid et éviter l\'obstacle', 'ADR'], ['Accélérer pour passer', 'ADR']),
  fete: R3('quotidien', ['Rester à la maison', 'SFR'], ['Passer une heure, puis rentrer', 'SFR'], ['Faire la fête jusqu\'au bout', 'FOR']),
  chronique: R3('quotidien', ['Ralentir le rythme', 'SFR'], ['Se soigner et faire du sport', 'FOR'], ['Serrer les dents et continuer comme avant', 'FOR']),
  rechute: R3('crise', ['Suivre tous les soins', 'SFR'], ['Demander de l\'aide aux proches', 'CHA'], ['Reprendre une vie normale trop vite', 'FOR']),
  rencontre: R3('chance', ['Rester discret et écouter', 'ESP'], ['Être vous-même', 'CHA'], ['Déclarer vos sentiments dès ce soir', 'CHA']),
  mariage: R3('quotidien', ['Accepter pour ne pas fâcher la famille', 'SFR'], ['Demander du temps pour faire connaissance', 'CHA'], ['Refuser et choisir vous-même', 'SFR']),
  parent: R3('chance', ['Tout préparer avec prudence', 'ESP'], ['Organiser la vie à deux autour du bébé', 'SFR'], ['Changer de vie pour l\'enfant (logement, travail)', 'CHA']),
  couple: R3('crise', ['Laisser passer l\'orage', 'SFR'], ['Parler franchement', 'CHA'], ['Poser un ultimatum', 'CHA']),
  parentage: R3('quotidien', ['Partager la charge avec la famille', 'CHA'], ['Organiser une aide à domicile', 'ESP'], ['L\'accueillir chez vous', 'SFR']),
  ami: R3('quotidien', ['L\'écouter au téléphone', 'CHA'], ['Aller le voir tout de suite', 'SFR'], ['L\'héberger chez vous le temps qu\'il faudra', 'CHA']),
  deuil: R3('crise', ['Se retirer et pleurer en silence', 'SFR'], ['Organiser les obsèques et soutenir la famille', 'ESP'], ['Se jeter dans le travail pour oublier', 'SFR']),
  reconcil: R3('quotidien', ['Envoyer un message prudent', 'ESP'], ['Proposer de se voir', 'CHA'], ['Débarquer et tout mettre sur la table', 'CHA']),
  religion: R3('quotidien', ['Faire acte de présence', 'SFR'], ['Aider et apaiser les tensions', 'CHA'], ['Régler enfin le vieux conflit à table', 'CHA']),
  grandparent: R3('chance', ['Garder le bébé de temps en temps', 'SFR'], ['Trouver un rythme qui convient à tous', 'CHA'], ['Tout donner pour vos petits-enfants', 'FOR']),
  papiers: R3('quotidien', ['Revenir avec tous les papiers possibles', 'ESP'], ['Se faire aider par une association', 'CHA'], ['Exiger un responsable et faire valoir vos droits', 'CHA']),
  examen: R3('chance', ['Réviser le strict nécessaire', 'ESP'], ['Réviser chaque soir', 'ESP'], ['Tout arrêter pour réviser jour et nuit', 'INT']),
  aide: R3('quotidien', ['Remplir le dossier comme on peut', 'ESP'], ['Se faire aider pour le dossier', 'CHA'], ['Réclamer toutes les aides possibles', 'INT']),
  police: R3('quotidien', ['Rester poli et obéir', 'SFR'], ['Rester calme et connaître vos droits', 'INT'], ['Protester et filmer', 'CHA']),
  voisin: R3('quotidien', ['Laisser tomber', 'SFR'], ['Proposer une médiation', 'CHA'], ['Porter plainte', 'ESP']),
  retraite: R3('quotidien', ['Accepter ce qu\'on vous donne', 'SFR'], ['Rassembler les preuves de vos années de travail', 'ESP'], ['Contester jusqu\'au tribunal', 'INT']),
  guerre: R3('crise', ['Se cacher et attendre la fin', 'SFR'], ['Faire ce qu\'on attend de vous en restant prudent', 'SFR'], ['Agir : résister, sauver des gens, ou déserter', 'ADR']),
  crise29: R3('crise', ['Accepter n\'importe quel travail', 'FOR'], ['Se serrer les coudes avec les voisins', 'CHA'], ['Partir chercher fortune ailleurs', 'ADR']),
  exode: R3('crise', ['Rester et se cacher', 'SFR'], ['Partir avec un groupe', 'ADR'], ['Payer le passeur et tout risquer', 'CHA']),
  revolution: R3('crise', ['Faire votre autocritique', 'SFR'], ['Rester neutre et discret', 'ESP'], ['Refuser de dénoncer qui que ce soit', 'SFR']),
  famine: R3('crise', ['Partager le peu qu\'il reste', 'SFR'], ['Chercher de la nourriture plus loin', 'FOR'], ['Voler pour survivre', 'ADR']),
  chuteurss: R3('crise', ['Garder un emploi même impayé', 'SFR'], ['Lancer un petit commerce', 'INT'], ['Accepter l\'affaire louche', 'CHA']),
  crise08: R3('crise', ['Couper toutes les dépenses', 'SFR'], ['Renégocier votre crédit', 'ESP'], ['Racheter à bas prix ce qui s\'effondre', 'INT']),
  covid: R3('crise', ['S\'enfermer et attendre', 'SFR'], ['Garder le lien avec vos proches à distance', 'CHA'], ['Aider en première ligne', 'FOR']),
  sida: R3('crise', ['Refuser le test', 'SFR'], ['Faire le test', 'SFR'], ['Faire le test et en parler autour de vous', 'CHA']),
  independance: R3('chance', ['Garder votre place actuelle', 'SFR'], ['Postuler dans la nouvelle administration', 'ESP'], ['Vous lancer en politique', 'CHA']),
  apartheid: R3('crise', ['Présenter vos papiers sans un mot', 'SFR'], ['Négocier calmement', 'CHA'], ['Refuser et militer', 'SFR']),
  soulevement: R3('crise', ['Rester chez vous et attendre', 'SFR'], ['Aider les blessés sans prendre parti', 'CHA'], ['Prendre la tête du cortège', 'CHA']),
  policePolitique: R3('crise', ['Dire ce qu\'ils veulent entendre, sans rien de grave', 'SFR'], ['Faire l\'idiot et ne rien savoir', 'INT'], ['Refuser de parler', 'SFR']),
  criseLocale: R3('crise', ['Se serrer la ceinture', 'SFR'], ['Changer vos économies en dollars ou en or', 'INT'], ['Spéculer sur la pénurie', 'INT']),
  epidemieLocale: R3('crise', ['S\'isoler avec la famille', 'SFR'], ['Suivre les consignes et soigner les proches', 'ESP'], ['Continuer à travailler malgré tout', 'FOR']),
  coup: R3('crise', ['Refuser poliment', 'SFR'], ['Faire le guet, sans plus', 'ADR'], ['Mener le coup vous-même', 'INT']),
  illettre: R3('quotidien', ['Signer sans comprendre', 'SFR'], ['Demander à quelqu\'un de confiance de vous le lire', 'CHA'], ['Refuser de signer et exiger des explications', 'INT']),
  souvenirs: R3('crise', ['Serrer les dents et ne rien dire', 'SFR'], ['En parler à un proche', 'CHA'], ['Retourner voir vos anciens compagnons d\'armes', 'SFR']),
  migration: R3('chance', ['Rester et économiser', 'SFR'], ['Partir légalement, en prenant le temps', 'ESP'], ['Partir tout de suite, par n\'importe quel moyen', 'ADR']),
};
export const NIVEAUX_REPONSE = [
  { k: 'prudente', lab: 'Prudente', dd: -4, txt: 'Plus facile, mais gains et pertes réduits de moitié.' },
  { k: 'mesuree', lab: 'Mesurée', dd: 0, txt: 'Effets normaux.' },
  { k: 'audacieuse', lab: 'Audacieuse', dd: 4, txt: 'Plus dur, effets doublés ; critiques sur 1–2 et 19–20.' },
];
export function reponses(sit) {
  const r = REPONSES[sit.id]?.r || [['Jouer la sécurité', sit.carac], ['Faire de son mieux', sit.carac], ['Tout tenter', sit.carac]];
  return NIVEAUX_REPONSE.map((n, i) => ({ ...n, quoi: r[i][0], carac: r[i][1], ddFinal: Math.max(3, Math.min(30, sit.dd + n.dd)) }));
}
// Rythme du chapitre : un d20 moyen laisse place à plusieurs situations, un d20 extrême clôt vite le chapitre.
export function situationsMax(n, longueur) {
  const base = n <= 1 || n >= 20 ? 1 : n <= 3 || n >= 18 ? 2 : n <= 6 || n >= 15 ? 3 : 4;
  return Math.max(1, base + (longueur === 'courte' ? -1 : longueur === 'longue' ? 1 : 0));
}
export const tonDe = n => (n <= 3 ? 'crise' : n >= 18 ? 'chance' : 'quotidien');
