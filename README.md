# Vies Ordinaires

Jeu de rôle de la vie moderne, jouable à plusieurs dans le navigateur : on crée son personnage aux dés (avec des tables de naissance fondées sur des statistiques mondiales réelles) puis on affronte les situations du quotidien au d20. Chaque jet peut se faire en dés numériques ou en saisissant le résultat de vrais dés.

Les règles complètes sont dans le document « Vies Ordinaires — Règles du jeu ».

## Lancer en local

Aucune installation : servez le dossier avec n'importe quel serveur statique, par exemple

```
python3 -m http.server 8000
```

puis ouvrez http://localhost:8000. Sans configuration, le site tourne en **mode local** : la partie n'est partagée qu'entre les onglets de ce navigateur.

## Jouer à plusieurs en ligne

Sans rien configurer, le site partage les parties **directement entre navigateurs** (pair-à-pair WebRTC avec [Trystero](https://github.com/dmotz/trystero), relais publics Nostr pour se trouver) : aucun compte, aucun serveur. Chaque joueur qui a ouvert la partie en garde une copie dans son navigateur et la transmet aux autres quand ils sont connectés en même temps. Pour inviter : envoyez le lien `https://…/#p-abc123` et gardez la page ouverte pendant que vos amis le rejoignent.

Pour que la partie reste disponible même quand personne n'est connecté, on peut brancher Supabase (gratuit) à la place :

1. Créez un projet sur https://supabase.com.
2. Dans *SQL Editor*, collez et exécutez `supabase/schema.sql`.
3. Dans *Project Settings > API*, copiez l'URL du projet et la clé `anon` dans `config.js`.

Publication : GitHub Pages, *Settings > Pages > Deploy from a branch*, branche `main`, dossier `/`.

## Organisation

- `js/rules.js` : tables et calculs des règles, sans interface
- `js/store.js` : stockage (pair-à-pair par défaut, Supabase si configuré, sinon local)
- `vendor/trystero.js` : bibliothèque pair-à-pair (Trystero 0.27, licence MIT), en un seul fichier
- `js/app.js` : interface
- `css/style.css` : styles
- `supabase/schema.sql` : tables et droits côté serveur
