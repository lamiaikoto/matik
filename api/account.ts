import {
  ApiError,
  applyCors,
  getSupabaseAdmin,
  requireUser,
  toErrorPayload,
} from './lib/bookingSecurity.js';

/**
 * MATIK — Droits RGPD du compte.
 *
 * GET    /api/account  → export JSON de toutes les données du compte
 * DELETE /api/account  → suppression définitive du compte et de ses données
 *
 * Règles :
 *  - JWT Supabase obligatoire : chaque personne n'accède qu'à ses propres données.
 *  - Aucun identifiant utilisateur n'est accepté depuis le client (il est déduit du JWT).
 *  - La suppression est refusée tant qu'une location est en cours : les deux
 *    parties doivent d'abord clôturer l'état des lieux et la caution.
 *  - Les réservations où la personne est loueur sont conservées mais anonymisées
 *    (obligation de conservation des pièces contractuelles et comptables) ;
 *    celles où elle est locataire sont supprimées avec le compte.
 */

const ACTIVE_BOOKING_STATUSES = ['en_attente_remise', 'en_cours', 'restitution_signalee'];

export default async function handler(req: any, res: any) {
  applyCors(req, res, req.headers?.host);

  if (req.method === 'OPTIONS') {
    return res.status(204).end();
  }

  if (req.method !== 'GET' && req.method !== 'DELETE') {
    return res.status(405).json({
      success: false,
      code: 'METHOD_NOT_ALLOWED',
      error: 'Méthode non autorisée.',
    });
  }

  try {
    const user = await requireUser(req);
    const admin = getSupabaseAdmin();
    const userId = user.id;

    // ─── EXPORT DES DONNÉES ────────────────────────────────────────────────
    if (req.method === 'GET') {
      const [equipments, asTenant, asOwner, reviews, messages] = await Promise.all([
        admin.from('equipments').select('*').eq('owner_id', userId),
        admin.from('bookings').select('*').eq('locataire_id', userId),
        admin.from('bookings').select('*').eq('loueur_id', userId),
        admin.from('reviews').select('*').eq('author_id', userId),
        admin.from('booking_messages').select('*').eq('sender_id', userId),
      ]);

      const { data: authUser } = await admin.auth.admin.getUserById(userId);

      const payload = {
        exportedAt: new Date().toISOString(),
        account: {
          id: userId,
          email: authUser?.user?.email ?? user.email ?? null,
          createdAt: authUser?.user?.created_at ?? null,
          lastSignInAt: authUser?.user?.last_sign_in_at ?? null,
          metadata: authUser?.user?.user_metadata ?? {},
        },
        equipments: equipments.data ?? [],
        bookingsAsTenant: asTenant.data ?? [],
        bookingsAsOwner: asOwner.data ?? [],
        reviews: reviews.data ?? [],
        messages: messages.data ?? [],
        note:
          "Export des données rattachées à votre compte Matik. Les documents contractuels " +
          "conservés pour des raisons légales après suppression sont anonymisés.",
      };

      res.setHeader('Cache-Control', 'no-store');
      res.setHeader(
        'Content-Disposition',
        `attachment; filename="matik-donnees-${userId.slice(0, 8)}.json"`
      );
      return res.status(200).json(payload);
    }

    // ─── SUPPRESSION DU COMPTE ─────────────────────────────────────────────
    const { data: activeBookings, error: activeError } = await admin
      .from('bookings')
      .select('id,status')
      .or(`locataire_id.eq.${userId},loueur_id.eq.${userId}`)
      .in('status', ACTIVE_BOOKING_STATUSES)
      .limit(1);

    if (activeError) {
      console.error('[Matik RGPD] Lecture des réservations impossibles :', activeError.message);
      throw new ApiError(500, 'ACCOUNT_DELETE_FAILED', 'La suppression du compte a échoué.');
    }

    if ((activeBookings || []).length > 0) {
      throw new ApiError(
        409,
        'ACTIVE_BOOKING',
        "Une location est encore en cours sur votre compte. Terminez l'état des lieux et la " +
          'libération de la caution, puis relancez la suppression.'
      );
    }

    // 1. Réservations où la personne est loueur : conservées, coordonnées effacées.
    const { error: anonymizeError } = await admin
      .from('bookings')
      .update({ owner_name: 'Compte supprimé', owner_email: null, owner_phone: null })
      .eq('loueur_id', userId);

    if (anonymizeError) {
      console.error('[Matik RGPD] Anonymisation impossible :', anonymizeError.message);
      throw new ApiError(500, 'ACCOUNT_DELETE_FAILED', 'La suppression du compte a échoué.');
    }

    // 2. Réservations où la personne est locataire : supprimées avec le compte.
    const { error: tenantDeleteError } = await admin
      .from('bookings')
      .delete()
      .eq('locataire_id', userId);

    if (tenantDeleteError) {
      console.error('[Matik RGPD] Suppression des réservations impossible :', tenantDeleteError.message);
      throw new ApiError(500, 'ACCOUNT_DELETE_FAILED', 'La suppression du compte a échoué.');
    }

    // 3. Photos des annonces dans le stockage (dossier préfixé par l'identifiant).
    try {
      const { data: files } = await admin.storage.from('equipments').list(userId, { limit: 1000 });
      if (files && files.length > 0) {
        const { error: removeError } = await admin
          .storage
          .from('equipments')
          .remove(files.map((file: any) => `${userId}/${file.name}`));
        if (removeError) {
          console.warn('[Matik RGPD] Photos non supprimées :', removeError.message);
        }
      }
    } catch (err: any) {
      console.warn('[Matik RGPD] Nettoyage du stockage impossible :', err?.message || err);
    }

    // 4. Annonces (les réservations liées gardent le nom de l'équipement en snapshot).
    const { error: equipmentDeleteError } = await admin
      .from('equipments')
      .delete()
      .eq('owner_id', userId);

    if (equipmentDeleteError) {
      console.error('[Matik RGPD] Suppression des annonces impossible :', equipmentDeleteError.message);
      throw new ApiError(500, 'ACCOUNT_DELETE_FAILED', 'La suppression du compte a échoué.');
    }

    // 5. Compte d'authentification : les avis et messages liés suivent en cascade.
    const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);

    if (deleteUserError) {
      console.error('[Matik RGPD] Suppression du compte impossible :', deleteUserError.message);
      throw new ApiError(
        500,
        'ACCOUNT_DELETE_FAILED',
        "Le compte n'a pas pu être supprimé. Contactez le support Matik."
      );
    }

    return res.status(200).json({
      success: true,
      message: 'Votre compte et vos données personnelles ont été supprimés.',
    });
  } catch (error) {
    const { status, body } = toErrorPayload(error);
    if (status >= 500) {
      console.error('[Matik RGPD] Erreur critique :', error);
    }
    return res.status(status).json(body);
  }
}
