# Civilizat-X3

Site vitrine de lil523-evlk : un personnage Minecraft 3D (Three.js) qui héberge une IA (NVIDIA Nemotron 3 Ultra), derrière une porte protégée par mot de passe.

**Adresse :** https://lil523-evlk.github.io/

## Contenu du dépôt

- `index.html` — le site complet : porte par mot de passe, personnage 3D personnalisable, panneau de discussion IA
- `worker.js` — petit proxy Cloudflare Workers à déployer une fois pour que l'IA fonctionne (le navigateur bloque les appels directs vers NVIDIA)

## Activer l'IA (une seule fois, ~5 minutes)

1. Génère une clé API gratuite sur https://build.nvidia.com (modèle Nemotron 3 Ultra)
2. Déploie `worker.js` sur Cloudflare Workers (gratuit) — les étapes détaillées sont en commentaire au début du fichier
3. Sur le site : panneau IA > Réglages > colle l'URL du worker dans « URL du serveur IA » > Enregistrer
   (tu peux aussi coller ta clé nvapi-... dans Réglages : elle restera uniquement dans ton navigateur, jamais sur GitHub)

## Changer le mot de passe

Le mot de passe est vérifié par son empreinte SHA-256 (constante `HASH_MDP` dans `index.html`). Pour le changer :

```
echo -n "nouveau-mot-de-passe" | sha256sum
```

puis remplace la valeur de `HASH_MDP` par le résultat.

## Remarque

Sur un site statique, une porte par mot de passe est purement décorative (n'importe qui peut lire le code source). Elle décourage simplement les visiteurs curieux : ne mets aucune donnée sensible derrière.
