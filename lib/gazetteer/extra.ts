import type { GazetteerRow } from '../geocode';

const at = (name: string, kind: GazetteerRow['kind'], country: string, region: string, lat: number, lon: number, ...alternates: string[]): GazetteerRow =>
  ({ name, kind, country, region, lat, lon, population: 0, alternates, familiar: true });

/**
 * What the GeoNames extract leaves out: Swedish-speaking Ostrobothnia, which
 * the registers write without its country, and spellings no list has.
 * Coordinates from OpenStreetMap.
 */
export const EXTRA: GazetteerRow[] = [
  at('Vörå', 1, 'FI', '15', 63.1304, 22.2506, 'Vöyri', 'Voyri', 'Wörå', 'Vöra'),
  at('Laihia', 1, 'FI', '15', 62.9761, 22.0122, 'Laihela'),
  at('Bertby', 3, 'FI', '15', 63.2138, 22.2409),
  at('Lålax', 3, 'FI', '15', 63.2205, 22.2378),
  at('Palvis', 3, 'FI', '15', 63.2111, 22.1712),
  at('Rejpelt', 3, 'FI', '15', 63.1048, 22.2789),
  at('Kovjoki', 3, 'FI', '15', 63.5415, 22.6966),
  // The smelter stood by Sädvajaure.
  at('Silbojokk', 3, 'SE', '14', 66.4911, 16.3982, 'Silbojok', 'Silbojock'),
  at('Säfsnäs', 1, 'SE', '10', 60.1393, 14.4396, 'Säfnäs'),
  at('Oslättfors', 3, 'SE', '03', 60.7722, 16.9682, 'Oslättsfors'),
  at('Gunnilbo', 1, 'SE', '25', 59.7715, 15.8869, 'Gunnilsbo'),
  at('Storkyrkoförsamlingen', 1, 'SE', '26', 59.3258, 18.0708, 'Storkyrkoförs'),
  at('Tyska Sankta Gertrud', 1, 'SE', '26', 59.3249, 18.0722),
];
