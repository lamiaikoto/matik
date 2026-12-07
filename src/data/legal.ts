/**
 * Informations légales de l'éditeur du site Matik.
 *
 * ─────────────────────────────────────────────────────────────────────────────
 * Les informations renseignées ici sont affichées sur les pages légales.
 * Un champ vide est simplement OMIS de l'affichage : aucune mention
 * « [à compléter] » n'apparaît sur le site public.
 *
 * Une variable d'environnement non vide (Vercel → Settings → Environment
 * Variables, puis redéploiement) surcharge la valeur écrite ci-dessous, sans
 * toucher au code :
 *
 *   VITE_LEGAL_FORM, VITE_LEGAL_CAPITAL, VITE_LEGAL_SIRET, VITE_LEGAL_RCS,
 *   VITE_LEGAL_VAT, VITE_LEGAL_ADDRESS, VITE_LEGAL_PUBLICATION_DIRECTOR,
 *   VITE_LEGAL_MEDIATOR
 * ─────────────────────────────────────────────────────────────────────────────
 */

const env = ((import.meta as any)?.env ?? {}) as Record<string, string | undefined>;

/** Valeur d'environnement si elle existe, sinon valeur du code (vide = masquée). */
const legalValue = (envKey: string, fallback = ''): string => {
  const raw = (env[envKey] || '').trim();
  return raw || fallback.trim();
};

export const LEGAL_ENTITY = {
  brand: 'Matik',
  companyName: 'Matikilou',
  siteUrl: 'https://matikilou.com',
  email: 'contact@matikilou.com',

  // ── Identité de l'éditeur (vide = information non affichée) ───────────────
  legalForm: legalValue('VITE_LEGAL_FORM', 'Entreprise individuelle (micro-entreprise)'),
  capital: legalValue('VITE_LEGAL_CAPITAL', '— (pas de capital social pour une micro-entreprise)'),
  siret: legalValue('VITE_LEGAL_SIRET'),
  rcs: legalValue('VITE_LEGAL_RCS', 'Non immatriculée au RCS (micro-entreprise)'),
  vat: legalValue('VITE_LEGAL_VAT', 'Non applicable — franchise en base de TVA (art. 293 B du CGI)'),
  address: legalValue('VITE_LEGAL_ADDRESS'),
  publicationDirector: legalValue('VITE_LEGAL_PUBLICATION_DIRECTOR'),
  mediator: legalValue('VITE_LEGAL_MEDIATOR'),
  dpoContact: 'contact@matikilou.com',

  // ── Hébergeur ─────────────────────────────────────────────────────────────
  hostingName: 'Vercel Inc.',
  hostingAddress: '440 N Barranca Ave #4133, Covina, CA 91723, États-Unis',
  hostingUrl: 'https://vercel.com',

  // ── Version des documents ─────────────────────────────────────────────────
  termsVersion: '2026-12-07',
  lastUpdated: '7 décembre 2026',
};
