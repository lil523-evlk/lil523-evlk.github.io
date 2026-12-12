# Civilizat-X3 — monde Minecraft 3D + agents IA

Site : https://lil523-evlk.github.io — un petit monde Minecraft en Three.js (terrain de blocs, collines, arbres) habité par des agents IA (NVIDIA Nemotron 3 Ultra) qui vivent dans des personnages 3D et contrôlent leur corps.

## Ce que le monde sait faire

- **Terrain de blocs 24x24** avec collines et arbres, généré de façon déterministe (identique à chaque visite).
- **Gravité g** : les agents sont attirés vers le sol — ils peuvent sauter mais jamais s'envoler.
- **Déplacement** : les agents marchent, reculent, tournent, sautent (escalade d'un bloc maximum), dansent, saluent, lèvent les bras.
- **Construction** : les agents posent et cassent des blocs de pierre.
- **Caméra intelligente** : clique sur un personnage, la caméra le suit partout ; impossible de passer sous la carte (angle bloqué, déplacement libre désactivé).
- **Agents multiples** : bouton « + Agent » pour ajouter jusqu'à 6 personnages, chacun avec ses couleurs et sa propre mémoire.
- **Mémoire par agent** : chaque agent garde ses discussions dans le localStorage du navigateur (clé `cx3-memoire-<id>`), même après fermeture de la page.
- **Vue du monde en temps réel** : avant chaque réponse, l'IA reçoit la description de son environnement (position, hauteurs du terrain autour, constructions, autres agents).
- **Sons et voix** : effets sonores (Web Audio) et synthèse vocale française — l'agent parle à voix haute (boutons « Son » et « Voix »).

## Le contrôle du corps

L'IA pilote son personnage en ajoutant des commandes entre crochets à la fin de ses réponses, par exemple : « Bravo ! [danser] [sauter] ».

Commandes disponibles : `[sauter]` `[avancer]` `[reculer]` `[tourner_gauche]` `[tourner_droite]` `[tourner_sur_toi]` `[danser]` `[saluer]` `[lever_bras_gauche]` `[lever_bras_droit]` `[construire]` `[casser]`

## Utilisation

1. Clique sur un personnage : la caméra le verrouille et la barre de discussion apparaît en bas de la page.
2. Écris ton message et appuie sur Entrée : il répond (texte + voix) et bouge son corps.
3. Personnalise ses couleurs (peau, cheveux, t-shirt, pantalon) en haut de l'écran.
4. « Fermer » libère la caméra.

## Activer l'IA (2 minutes, gratuit)

Le navigateur ne peut pas appeler l'API NVIDIA directement (CORS). Il faut le mini-proxy fourni dans ce dépôt (`worker.js`).

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/lil523-evlk/lil523-evlk.github.io)

1. **Clique le bouton ci-dessus** (ou ce lien : [déploiement en 1 clic](https://deploy.workers.cloudflare.com/?url=https://github.com/lil523-evlk/lil523-evlk.github.io)) puis connecte-toi à Cloudflare — gratuit, « Continue with GitHub » accepté. Le fichier `wrangler.jsonc` de ce dépôt configure tout automatiquement.
2. Cloudflare affiche l'URL de ton worker : `https://lil523-evlk-github-io.ton-compte.workers.dev` — copie-la. (Cloudflare impose le nom du worker d'après le nom du dépôt GitHub ; ne modifie pas « name » dans `wrangler.jsonc`, sinon le nom et l'URL changent. Bonus : une fois connecté à Cloudflare, le worker se re-déploie tout seul à chaque push sur la branche main.)
3. Sur ton site : bouton **Réglages** → colle l'URL du worker dans « URL du serveur IA », colle ta clé `nvapi-...` (générée sur [build.nvidia.com](https://build.nvidia.com)) dans « Clé API », clique **Tester** puis **Enregistrer**.

### Où mettre la clé NVIDIA ? (au choix)

- **Simple** : dans les Réglages du site — elle reste dans le localStorage de ton navigateur, jamais sur GitHub.
- **Plus sécurisé** : dashboard Cloudflare → ton worker → Settings → Variables and Secrets → Add (type *Secret*, nom `NVIDIA_KEY`, valeur `nvapi-...`). Dans ce cas, laisse la clé vide dans Réglages.

### Pas envie du bouton ? Méthode manuelle

dash.cloudflare.com → **Workers & Pages** → **Create application** → **Create Worker** → *Edit code* → colle tout le contenu de `worker.js` → **Deploy**, puis reprends à l'étape 3 ci-dessus.

Astuce : ouvrir l'URL du worker dans un onglet doit afficher `{"proxy":"ok",...}` — preuve que l'URL est la bonne.

## Changer le mot de passe

Le mot de passe n'est pas stocké en clair : `index.html` ne contient que son empreinte SHA-256 (`HASH_MDP`). Pour le changer :

```bash
echo -n "ton-nouveau-mot-de-passe" | sha256sum
```

puis remplace la valeur de `HASH_MDP` dans `index.html`.

## Sécurité

- **Ne mets jamais ta clé `nvapi-...` dans ce dépôt** (il est public) — ni dans un commit, ni dans un fichier, ni dans un message.
- Le mot de passe de la porte est un filtre décoratif : le code d'une page web est toujours visible dans le navigateur (normal pour un site statique). Il écarte les curieux, pas les experts.
- Les discussions mémorisées restent dans le localStorage de ton navigateur : rien n'est envoyé sur GitHub.
