/**
 * ============================================================
 *  worker.js — Proxy Cloudflare Workers pour l'IA du site
 *  Civilizat-X3 (https://lil523-evlk.github.io)
 * ============================================================
 *  POURQUOI CE FICHIER ?
 *  Le navigateur bloque les appels directs vers l'API NVIDIA
 *  (integrate.api.nvidia.com ne renvoie pas d'en-têtes CORS).
 *  Ce mini-serveur gratuit fait le relais et ajoute les
 *  en-têtes manquants.
 *
 *  DÉPLOIEMENT EN 1 CLIC (recommandé) :
 *  1. Ouvre https://deploy.workers.cloudflare.com/?url=https://github.com/lil523-evlk/lil523-evlk.github.io
 *  2. Connecte-toi à Cloudflare (gratuit, « Continue with GitHub » accepté).
 *  3. Clique « Deploy » — le fichier wrangler.jsonc de ce dépôt configure tout.
 *  4. Copie l'URL du worker affichée (https://civilizat-x3-proxy.ton-compte.workers.dev)
 *     et colle-la dans Réglages sur le site.
 *
 *  DÉPLOIEMENT MANUEL (sans bouton) :
 *  dash.cloudflare.com → Workers & Pages → Create application → Create Worker
 *  → « Edit code » → colle TOUT ce fichier → « Deploy ».
 *
 *  LA CLÉ NVIDIA (nvapi-...) — deux options, au choix :
 *  A. Simple : ne rien faire ici. Colle ta clé dans Réglages sur le site ;
 *     elle reste dans le localStorage de ton navigateur et transite par ce
 *     worker uniquement vers NVIDIA.
 *  B. Plus sûr : dashboard Cloudflare → ce worker → Settings →
 *     Variables and Secrets → Add → Type « Secret », Nom : NVIDIA_KEY,
 *     Valeur : nvapi-...  Le worker l'utilisera automatiquement et
 *     refusera alors les appels venant d'un autre site que le tien.
 *
 *  ⚠️ Ne mets JAMAIS ta clé directement dans ce fichier (dépôt public).
 */

const URL_NVIDIA = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODELE_DEFAUT = 'nvidia/nemotron-3-ultra-550b-a55b';
const ORIGINE_SITE = 'https://lil523-evlk.github.io';

function entetesCORS(origine){
  return {
    'Access-Control-Allow-Origin': origine || '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400'
  };
}

function reponseJson(objet, statut, origine){
  return new Response(JSON.stringify(objet), {
    status: statut,
    headers: { 'Content-Type': 'application/json; charset=utf-8', ...entetesCORS(origine) }
  });
}

export default {
  async fetch(requete, env) {
    const origine = requete.headers.get('Origin') || '';

    /* Pré-vol CORS : le navigateur demande l'autorisation avant d'appeler */
    if (requete.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: entetesCORS(origine) });
    }

    /* GET : page de test. Ouvrir l'URL du worker dans un navigateur doit
       afficher {"proxy":"ok",...} — preuve que l'URL collée est la bonne. */
    if (requete.method === 'GET') {
      return reponseJson({
        proxy: 'ok',
        site: ORIGINE_SITE,
        modele: MODELE_DEFAUT,
        cleServeur: !!(env && env.NVIDIA_KEY)
      }, 200, origine);
    }

    if (requete.method !== 'POST') {
      return reponseJson({ erreur: 'Méthode non autorisée (utilise POST).' }, 405, origine);
    }

    try {
      const corps = await requete.json().catch(() => null);
      if (!corps || typeof corps !== 'object') {
        return reponseJson({ erreur: 'Corps JSON invalide.' }, 400, origine);
      }
      if (!corps.model) corps.model = MODELE_DEFAUT;

      const cleServeur = (env && env.NVIDIA_KEY) || '';
      const cleClient = requete.headers.get('Authorization') || '';

      /* Mode secret (NVIDIA_KEY définie) : on verrouille l'origine */
      if (cleServeur && origine && origine !== ORIGINE_SITE) {
        return reponseJson({ erreur: 'Origine non autorisée pour ce worker.' }, 403, origine);
      }

      let autorisation = '';
      if (cleServeur)        autorisation = 'Bearer ' + cleServeur;
      else if (cleClient)    autorisation = cleClient;
      else {
        return reponseJson({
          erreur: 'Aucune clé NVIDIA fournie. Colle ta clé nvapi-... dans Réglages sur le site, ou définis le secret NVIDIA_KEY dans Cloudflare.'
        }, 401, origine);
      }

      const reponseNvidia = await fetch(URL_NVIDIA, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': autorisation
        },
        body: JSON.stringify(corps)
      });

      const texte = await reponseNvidia.text();
      return new Response(texte, {
        status: reponseNvidia.status,
        headers: { 'Content-Type': 'application/json; charset=utf-8', ...entetesCORS(origine) }
      });
    } catch (e) {
      return reponseJson({ erreur: 'Relais NVIDIA impossible : ' + String(e) }, 502, origine);
    }
  },
};
