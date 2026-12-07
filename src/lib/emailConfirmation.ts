import { supabase } from './supabase';
import { buildAuthRedirectUrl } from './authRedirect';

/**
 * ════════════════════════════════════════════════════════════════════════════
 * Confirmation d'adresse e-mail à l'inscription — Supabase Auth
 * ════════════════════════════════════════════════════════════════════════════
 * Le projet Supabase a `mailer_autoconfirm = false` : un compte créé par
 * `signUp()` n'ouvre aucune session et n'est utilisable qu'après le clic sur
 * le lien reçu par e-mail.
 *
 * Deux cas n'envoient AUCUN e-mail, sans renvoyer d'erreur :
 *   1. l'adresse correspond à un compte déjà existant (Supabase répond avec un
 *      utilisateur factice et `identities: []` pour éviter l'énumération) ;
 *   2. la limite d'envoi du service d'e-mails est atteinte (429).
 * Le second cas est explicite ; pour le premier, l'interface propose un renvoi.
 *
 * ⚠️ Côté Supabase (Dashboard → Authentication → Emails) : sans SMTP
 * personnalisé, le service d'e-mails intégré est limité à quelques messages
 * par heure et peut aboutir en indésirables. Renseigner un SMTP (Resend) puis
 * vérifier « EMail Confirmation » et l'URL de redirection.
 * ════════════════════════════════════════════════════════════════════════════
 */

/** Après confirmation, l'utilisateur revient sur l'accueil, déjà connecté. */
export const buildEmailConfirmationRedirectUrl = (): string => buildAuthRedirectUrl('/');

export type ResendConfirmationResult = { success: true } | { success: false; error: string };

/** Renvoie l'e-mail de confirmation d'inscription pour une adresse donnée. */
export const resendConfirmationEmail = async (email: string): Promise<ResendConfirmationResult> => {
  const normalizedEmail = email.trim().toLowerCase();

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { success: false, error: 'Veuillez saisir une adresse e-mail valide.' };
  }

  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: normalizedEmail,
      options: { emailRedirectTo: buildEmailConfirmationRedirectUrl() },
    });

    if (error) {
      if (error.status === 429 || /rate limit/i.test(error.message)) {
        return {
          success: false,
          error: "Trop d'e-mails envoyés en peu de temps. Patientez quelques minutes avant de réessayer.",
        };
      }
      if (/already confirmed|already been confirmed/i.test(error.message)) {
        return {
          success: false,
          error: 'Cette adresse est déjà confirmée : connectez-vous avec votre mot de passe (ou utilisez « Mot de passe oublié ? »).',
        };
      }
      console.warn('[Supabase Resend Confirmation Error]', error.message);
      return {
        success: false,
        error: "L'envoi de l'e-mail de confirmation a échoué. Réessayez dans un instant.",
      };
    }

    return { success: true };
  } catch (err) {
    console.warn('[Supabase Resend Confirmation Exception]', err);
    return {
      success: false,
      error: 'Service momentanément indisponible. Vérifiez votre connexion et réessayez.',
    };
  }
};
