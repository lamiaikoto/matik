import i18n from '../i18n';
import { CATEGORY_LABELS_EN } from '../data/equipment';

export type CategoryLang = 'fr' | 'en';

/**
 * Libellé d'affichage d'une catégorie de matériel.
 *
 * Les annonces stockent leur catégorie en français (valeur métier, utilisée
 * pour le filtrage et envoyée au serveur). Cette fonction ne change que le
 * texte affiché : en français la valeur est renvoyée telle quelle, en anglais
 * on renvoie la traduction connue, sinon la valeur d'origine (jamais d'erreur
 * pour une catégorie sur-mesure saisie par un loueur).
 */
export const translateCategoryLabel = (
  category: string,
  lang: CategoryLang = i18n.language === 'en' ? 'en' : 'fr'
): string => {
  const value = (category || '').trim();
  if (!value) return '';
  if (lang !== 'en') return value;
  return CATEGORY_LABELS_EN[value] ?? value;
};
