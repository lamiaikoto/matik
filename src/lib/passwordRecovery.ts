import { supabase } from './supabase';

/**
 * ════════════════════════════════════════════════════════════════════════════
 * Récupération de mot de passe — Supabase Auth
 * ════════════════════════════════════════════════════════════════════════════
 * - `requestPasswordResetEmail()` envoie le lien de réinitialisation
 *   (`resetPasswordForEmail`) avec un `redirectTo` canonique vers
 *   https://matikilou.com/reinitialiser-mot-de-passe (localhost en local).
 * - La page `/reinitialiser-mot-de-passe` lit la session de récupération et
 *   enregistre le nouveau mot de passe via `updateUser({ password })`.
 *
 * ⚠️ Côté Supabase (Dashboard → Authentication → URL Configuration) :
 *    Site URL   : https://matikilou.com
 *    Redirect URLs : https://matikilou.com/reinitialiser-mot-de-passe
 *                    https://www.matikilou.com/reinitialiser-mot-de-passe
 *                    http://localhost:3000/reinitialiser-mot-de-passe
 * ════════════════════════════════════════════════════════════════════════════
 */

/** Route dédiée au retour du lien de récupération Supabase. */
export const PASSWORD_RECOVERY_PATH = '/reinitialiser-mot-de-passe';

type RecoveryUrlState = {
  /** L'URL contient un jeton de récupération (access_token, token_hash ou code). */
  hasRecoveryToken: boolean;
  /** Erreur renvoyée par Supabase (lien expiré ou déjà utilisé). */
  linkError: string | null;
};

const readRecoveryUrlState = (): RecoveryUrlState => {
  try {
    const rawHash = (window.location.hash || '').replace(/^#\/?/, '');
    const hashParams = new URLSearchParams(rawHash.includes('=') ? rawHash : '');
    const searchParams = new URLSearchParams(window.location.search || '');

    const pick = (key: string) => hashParams.get(key) || searchParams.get(key);

    const hasRecoveryToken = Boolean(pick('access_token') || pick('token_hash') || pick('code'));
    const errorCode = pick('error_code');
    const errorDescription = pick('error_description') || pick('error');

    let linkError: string | null = null;
    if (errorCode || errorDescription) {
      linkError =
        errorCode === 'otp_expired'
          ? 'Ce lien de réinitialisation a expiré ou a déjà été utilisé. Demandez un nouvel e-mail.'
          : errorDescription ||
            'Ce lien de réinitialisation est invalide. Demandez un nouvel e-mail.';
    }

    return { hasRecoveryToken, linkError };
  } catch {
    return { hasRecoveryToken: false, linkError: null };
  }
};

/**
 * Instantané de l'URL capturé au chargement du module, avant que supabase-js
 * ne consomme (et ne nettoie) le jeton présent dans le hash.
 */
const initialRecoveryUrlState: RecoveryUrlState =
  typeof window === 'undefined' ? { hasRecoveryToken: false, linkError: null } : readRecoveryUrlState();

export const getInitialRecoveryUrlState = (): RecoveryUrlState => initialRecoveryUrlState;

/**
 * URL de retour du lien de réinitialisation.
 * En production, on force le domaine canonique `https://matikilou.com`
 * (identique à la Site URL Supabase) quel que soit le sous-domaine visité.
 * En local, on conserve l'origine courante (localhost / 127.0.0.1 / preview).
 */
export const buildPasswordRecoveryRedirectUrl = (): string => {
  try {
    const { hostname, origin } = window.location;
    const isMatikilouDomain = /(^|\.)matikilou\.com$/i.test(hostname);
    const canonicalOrigin = isMatikilouDomain ? 'https://matikilou.com' : origin;
    return `${canonicalOrigin}${PASSWORD_RECOVERY_PATH}`;
  } catch {
    return `https://matikilou.com${PASSWORD_RECOVERY_PATH}`;
  }
};

export type PasswordResetRequestResult =
  | { success: true }
  | { success: false; error: string };

/**
 * Envoie l'e-mail de réinitialisation Supabase.
 * Le message de succès reste volontairement neutre (pas de révélation de
 * l'existence réelle d'un compte pour une adresse donnée).
 */
export const requestPasswordResetEmail = async (
  email: string
): Promise<PasswordResetRequestResult> => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { success: false, error: 'Veuillez saisir une adresse e-mail valide.' };
  }

  try {
    const { error } = await supabase.auth.resetPasswordForEmail(normalizedEmail, {
      redirectTo: buildPasswordRecoveryRedirectUrl(),
    });

    if (error) {
      if (error.status === 429) {
        return {
          success: false,
          error: 'Trop de demandes en peu de temps. Patientez quelques minutes avant de réessayer.',
        };
      }
      console.warn('[Supabase Reset Password Error]', error.message);
      return {
        success: false,
        error: "L'envoi de l'e-mail de réinitialisation a échoué. Veuillez réessayer dans un instant.",
      };
    }

    return { success: true };
  } catch (err) {
    console.warn('[Supabase Reset Password Exception]', err);
    return {
      success: false,
      error: 'Service momentanément indisponible. Vérifiez votre connexion et réessayez.',
    };
  }
};
