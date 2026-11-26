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

1. Créez un projet gratuit sur https://supabase.com.
2. Dans *SQL Editor*, collez et exécutez `supabase/schema.sql`.
3. Dans *Project Settings > API*, copiez l'URL du projet et la clé `anon` dans `config.js`.
4. Publiez le dossier (GitHub Pages : *Settings > Pages > Deploy from a branch*, branche `main`, dossier `/`).

Le lien d'une partie a la forme `https://…/#p-abc123` : quiconque l'a peut la rejoindre.

## Organisation

- `js/rules.js` : tables et calculs des règles, sans interface
- `js/store.js` : stockage (Supabase en ligne, ou local)
- `js/app.js` : interface
- `css/style.css` : styles
- `supabase/schema.sql` : tables et droits côté serveur
