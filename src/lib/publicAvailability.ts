import { supabase } from './supabase';

/**
 * Disponibilité publique des annonces.
 *
 * Renvoie, pour chaque matériel actuellement loué, la date de fin (YYYY-MM-DD).
 * Les données viennent de la fonction SQL `public_equipment_availability()`,
 * qui ne diffuse aucune information personnelle.
 *
 * Tant que la fonction n'est pas déployée dans Supabase, l'appel échoue sans
 * bruit : le catalogue retombe sur son comportement précédent (réservations du
 * visiteur uniquement) au lieu de casser.
 */
export type PublicAvailability = Record<string, string>;

export const fetchPublicAvailability = async (): Promise<PublicAvailability> => {
  try {
    const { data, error } = await supabase.rpc('public_equipment_availability');
    if (error || !data) return {};

    const availability: PublicAvailability = {};
    for (const row of data as { equipment_id?: string; rented_until?: string }[]) {
      if (row?.equipment_id && row?.rented_until) {
        availability[row.equipment_id] = row.rented_until.split('T')[0];
      }
    }
    return availability;
  } catch {
    return {};
  }
};
