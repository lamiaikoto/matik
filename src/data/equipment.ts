import { Equipment } from '../types';

export const EQUIPMENT_CATEGORIES = [
  'Tous',
  // BTP & Outillage
  'Bricolage & Outillage BTP',
  'Jardin, Espaces Verts & Forêt',
  'Industrie, Chantier & Gros Œuvre',

  // High-Tech, Son & Création
  'High-Tech, Photo & Audiovisuel',
  'Informatique, Gaming & Bureautique',
  'Musique & Instruments de Studio',
  'Événementiel, Son & Lumière',

  // Mobilité, Véhicules & Logistique
  'Véhicules, Remorques & Transport',
  'Automobile, Moto, Scooter & 2 Roues',
  'Déménagement, Stockage & Diables',

  // Sport, Vacances & Nautisme
  'Sport, Fitness & Montagne',
  'Nautisme, Bateaux & Plongée',
  'Voyage, Camping & Van aménagé',
  'Loisirs, Drones & Plein Air',

  // Maison, Enfance & Fêtes
  'Maison, Électroménager & Nettoyage',
  'Cuisine, Plancha & Gastronomie',
  'Bébé, Puériculture & Enfance',
  'Jeux, Gonflables & Animations',
  'Mode, Costumes, Luxe & Maroquinerie',
  'Mobilier, Décoration & Réception',

  // Santé & Universel
  'Santé, Médical & Bien-être',
  'Autre matériel & Objets insolites',
];

/**
 * Libellés anglais des catégories, à l'affichage uniquement.
 * Les valeurs stockées en base (et envoyées au serveur) restent les libellés
 * français de EQUIPMENT_CATEGORIES : cette map ne sert qu'à la traduction.
 */
export const CATEGORY_LABELS_EN: Record<string, string> = {
  Tous: 'All',
  'Bricolage & Outillage BTP': 'DIY & Construction Tools',
  'Jardin, Espaces Verts & Forêt': 'Garden, Landscaping & Forestry',
  'Industrie, Chantier & Gros Œuvre': 'Industry, Site & Structural Work',
  'High-Tech, Photo & Audiovisuel': 'Tech, Photo & Audiovisual',
  'Informatique, Gaming & Bureautique': 'Computing, Gaming & Office',
  'Musique & Instruments de Studio': 'Music & Studio Instruments',
  'Événementiel, Son & Lumière': 'Events, Sound & Lighting',
  'Véhicules, Remorques & Transport': 'Vehicles, Trailers & Transport',
  'Automobile, Moto, Scooter & 2 Roues': 'Cars, Motorbikes, Scooters & Two-Wheelers',
  'Déménagement, Stockage & Diables': 'Moving, Storage & Hand Trucks',
  'Sport, Fitness & Montagne': 'Sport, Fitness & Mountain',
  'Nautisme, Bateaux & Plongée': 'Boating, Boats & Diving',
  'Voyage, Camping & Van aménagé': 'Travel, Camping & Camper Vans',
  'Loisirs, Drones & Plein Air': 'Leisure, Drones & Outdoors',
  'Maison, Électroménager & Nettoyage': 'Home, Appliances & Cleaning',
  'Cuisine, Plancha & Gastronomie': 'Kitchen, Plancha & Gastronomy',
  'Bébé, Puériculture & Enfance': 'Baby, Nursery & Children',
  'Jeux, Gonflables & Animations': 'Games, Bouncy Castles & Entertainment',
  'Mode, Costumes, Luxe & Maroquinerie': 'Fashion, Costumes, Luxury & Leather Goods',
  'Mobilier, Décoration & Réception': 'Furniture, Decor & Receptions',
  'Santé, Médical & Bien-être': 'Health, Medical & Wellbeing',
  'Autre matériel & Objets insolites': 'Other Equipment & Unusual Items',
};

// Catalogue vierge au démarrage : aucun équipement de démonstration pré-rempli
export const EQUIPMENT_LIST: Equipment[] = [];

export const ARTISAN_PARTNERS: { id: string; name: string; city: string; address?: string }[] = [];
