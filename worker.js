/**
 * ============================================================
 *  worker.js — Proxy Cloudflare Workers pour l'IA du site
 *  Civilizat-X3 (https://lil523-evlk.github.io)
 * ============================================================
 *  POURQUOI CE FICHIER ?
 *  Le navigateur bloque les appels directs vers l'API NVIDIA
 *  (integrate.api.nvidia.com ne renvoie pas d'en-têtes CORS).
 *  Ce petit serveur gratuit fait le relais et ajoute les
 *  en-têtes manquants. Bonus : si tu mets ta clé dans le secret
 *  NVIDIA_KEY, elle reste chez Cloudflare et n'apparaît jamais
 *  dans le navigateur des visiteurs.
 *
 *  INSTALLATION (5 minutes, gratuit) :
 *  1. Crée un compte sur https://dash.cloudflare.com
 *  2. Menu "Compute (Workers) & Pages" > "Create" > "Create Worker"
 *     > nomme-le par ex. "civilizat-ia" > "Deploy"
 *  3. Clique "Edit code", supprime tout et colle ce fichier,
 *     puis "Deploy"
 *  4. "Settings" > "Variables and Secrets" > "Add" :
 *       Nom du secret : NVIDIA_KEY
 *       Valeur         : ta clé nvapi-... (générée sur build.nvidia.com)
 *  5. Copie l'URL du worker, ex :
 *       https://civilizat-ia.ton-compte.workers.dev
 *     Ouvre ton site > panneau IA > Réglages > colle l'URL
 *     dans "URL du serveur IA" > Enregistrer. C'est fini !
 */

const URL_NVIDIA = 'https://integrate.api.nvidia.com/v1/chat/completions';
const MODELE_IMPOSE = 'nvidia/nemotron-3-ultra-550b-a55b';

const entetesCORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
};

export default {
  async fetch(requete, env) {
    if (requete.method === 'OPTIONS') {
      return new Response(null, { headers: entetesCORS });
    }
    if (requete.method !== 'POST') {
      return new Response('Méthode non autorisée', { status: 405, headers: entetesCORS });
    }
    try {
      const corps = await requete.json();
      // Sécurité : on impose le modèle Nemotron 3 Ultra côté serveur
      corps.model = MODELE_IMPOSE;

      const reponseNvidia = await fetch(URL_NVIDIA, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          'Authorization': 'Bearer ' + (env.NVIDIA_KEY || ''),
        },
        body: JSON.stringify(corps),
      });

      const entetes = new Headers(reponseNvidia.headers);
      for (const [nom, valeur] of Object.entries(entetesCORS)) {
        entetes.set(nom, valeur);
      }
      return new Response(reponseNvidia.body, {
        status: reponseNvidia.status,
        headers: entetes,
      });
    } catch (e) {
      return new Response(JSON.stringify({ erreur: String(e) }), {
        status: 502,
        headers: { ...entetesCORS, 'Content-Type': 'application/json' },
      });
    }
  },
};
