-- ============================================================================
-- MATIK — Disponibilité publique des annonces (badge « Disponible / Loué »)
-- ============================================================================
-- Problème corrigé : le badge du catalogue ne voyait que les réservations
-- chargées dans le navigateur du visiteur, donc une annonce déjà louée par
-- quelqu'un d'autre s'affichait « Disponible ».
--
-- Cette fonction expose UNIQUEMENT le couple (matériel, date de fin de la
-- location en cours). Aucune donnée personnelle, aucun montant, aucune
-- référence de réservation n'est lisible.
--
-- À exécuter dans : Supabase Dashboard → SQL Editor → New query → Run.
-- Script idempotent : il peut être relancé sans risque.
-- ============================================================================

create or replace function public.public_equipment_availability()
returns table (equipment_id uuid, rented_until date)
language sql
security definer
stable
set search_path = public
as $$
  select b.equipment_id, max(b.end_date) as rented_until
  from public.bookings b
  where b.equipment_id is not null
    and b.status in ('en_attente_remise', 'en_cours', 'restitution_signalee')
    and b.end_date >= current_date
  group by b.equipment_id;
$$;

comment on function public.public_equipment_availability() is
  'Disponibilité publique : pour chaque matériel, la date de fin de la location en cours. Aucune donnée personnelle.';

revoke all on function public.public_equipment_availability() from public;
grant execute on function public.public_equipment_availability() to anon, authenticated;
