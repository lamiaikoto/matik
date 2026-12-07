/**
 * ════════════════════════════════════════════════════════════════════════════
 * URLs de retour des liens envoyés par e-mail (confirmation, réinitialisation)
 * ════════════════════════════════════════════════════════════════════════════
 * En production, les liens doivent toujours revenir sur le domaine canonique
 * `https://matikilou.com`, identique à la « Site URL » du projet Supabase.
 * Sinon un utilisateur arrivé par `www.` ou par une URL de prévisualisation
 * reçoit un lien qui pointe ailleurs (session non reconnue, lien « invalide »).
 *
 * En local (localhost / 127.0.0.1), l'origine courante est conservée pour que
 * les tests fonctionnent sans configuration supplémentaire.
 * ════════════════════════════════════════════════════════════════════════════
 */

export const CANONICAL_ORIGIN = 'https://matikilou.com';

const MATIKILOU_HOST = /(^|\.)matikilou\.com$/i;

/** Construit une URL absolue de retour sur le domaine canonique en production. */
export const buildAuthRedirectUrl = (path: string): string => {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;

  try {
    const { hostname, origin } = window.location;
    const base = MATIKILOU_HOST.test(hostname) ? CANONICAL_ORIGIN : origin || CANONICAL_ORIGIN;
    return `${base}${normalizedPath}`;
  } catch {
    return `${CANONICAL_ORIGIN}${normalizedPath}`;
  }
};
