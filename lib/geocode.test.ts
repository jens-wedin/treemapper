import { describe, it, expect } from 'vitest';
import { createGeocoder, type GazetteerRow } from './geocode';

const row = (name: string, kind: 1 | 2 | 3 | 4, region: string, lat: number, lon: number, more: Partial<GazetteerRow> = {}): GazetteerRow =>
  ({ name, kind, country: 'SE', region, lat, lon, population: 0, alternates: [], ...more });

const geocode = createGeocoder([
  row('Vörå', 1, '15', 63.13, 22.25, { country: 'FI', alternates: ['Wörå'], familiar: true }),
  row('Bertby', 3, '15', 63.21, 22.24, { country: 'FI', familiar: true }),
  row('Indal', 3, '15', 62, 22, { country: 'FI', familiar: true }),
  row('Arjeplog', 2, '14', 66.05, 17.89, { population: 1822 }),
  row('Arjeplog socken', 1, '14', 66.36, 17.24),
  row('Bjuråker', 1, '03', 61.86, 16.57),
  row('Bjuråker', 3, '10', 60.57, 13.83),
  row('Strömbacka', 3, '03', 61.95, 16.75),
  row('Strömbacka', 3, '14', 65.9, 22.1),
  row('Umeå', 2, '23', 63.83, 20.26, { population: 80000 }),
  row('Umeå landsförsamling', 1, '23', 63.85, 20.2),
  row('Överboda', 3, '23', 63.9, 19.9),
  row('Torsåker', 1, '03', 60.5, 16.5),
  row('Torsåker', 1, '24', 62.98, 17.75),
  row('Indal', 1, '24', 62.57, 17.09),
  row('Nyland', 3, '24', 62.58, 17.0),
  row('Nyland', 3, '24', 63.0, 17.76),
  row('Bjärtrå', 1, '24', 62.98, 17.9),
  row('Näs', 4, '07', 63.0, 14.5),
  row('Näs', 4, '24', 63.4, 17.2),
  row('Munich', 2, '02', 48.14, 11.58, { country: 'DE', population: 1_200_000, alternates: ['München'] }),
  row('Springfield', 2, 'IL', 39.8, -89.6, { country: 'US', population: 116_000 }),
  row('Springfield', 2, 'MO', 37.2, -93.3, { country: 'US', population: 166_000 }),
]);
const at = (place: string) => {
  const found = geocode(place);
  return 'lat' in found ? [found.name, found.lat] : found.reason;
};

describe('geocode', () => {
  it('takes the parish when several places share its name', () => {
    expect(at('Bjuråker, Sverige')).toEqual(['Bjuråker', 61.86]);
  });

  it('finds the village inside the parish that is named with it', () => {
    expect(at('Strömbacka, Bjuråker, X, Sverige')).toEqual(['Strömbacka, Bjuråker', 61.95]);
    expect(at('Nyland, Indals socken, Y, Medelpad, Sverige')).toEqual(['Nyland, Indal', 62.58]);
  });

  it('settles for the parish when the village is not in the list', () => {
    expect(at('Uppdiktad, Bjuråker, Gävleborgs län, Sverige')).toEqual(['Bjuråker', 61.86]);
  });

  it('uses the county to tell two parishes apart, however it is written', () => {
    expect(at('Torsåker, Gävleborg, Sverige')).toEqual(['Torsåker', 60.5]);
    expect(at('Torsåker (Y), Sverige')).toEqual(['Torsåker', 62.98]);
    expect(at('Torsåker, Ångermanland, Sverige')).toEqual(['Torsåker', 62.98]);
    expect(at('Torsåker, Västernorrlands län, Sverige')).toEqual(['Torsåker', 62.98]);
  });

  it('does not choose between two parishes when nothing tells them apart', () => {
    expect(at('Torsåker, Sverige')).toBe('ambiguous');
  });

  it('reads the ways a register writes a parish', () => {
    expect(at('Överboda, Umeå lands, Sverige')).toEqual(['Överboda, Umeå', 63.9]);
    expect(at('Umeå lfs, AC, Sverige')).toEqual(['Umeå', 63.83]);
    expect(at('Bjertrå, Sverige')).toEqual(['Bjärtrå', 62.98]);
    expect(at('Bjuråker 2, Sverige')).toEqual(['Bjuråker', 61.86]);
  });

  it('reads names that were run together without a comma', () => {
    expect(at('Umeå LF Överboda, Sverige')).toEqual(['Överboda, Umeå', 63.9]);
    expect(at('Strömbacka bruk Bjuråker, Sverige')).toEqual(['Strömbacka, Bjuråker', 61.95]);
    expect(at('Torsåker Västernorrlands län, Sverige')).toEqual(['Torsåker', 62.98]);
    expect(at('of Bjuråker, Sverige')).toEqual(['Bjuråker', 61.86]);
  });

  it('does not make a place out of a remark', () => {
    expect(at('tvilling med Näs Joel, Sverige')).toBe('unknown');
  });

  it('reads a county in brackets beside other words, and shortened ones', () => {
    expect(at('Nyland, Indal (Västernorrlands län, Medelpad), Sverige')).toEqual(['Nyland, Indal', 62.58]);
    expect(at('Torsåker, Väster Norrlands län, Sverige')).toEqual(['Torsåker', 62.98]);
    expect(at('Torsåker, Y-Län, Sverige')).toEqual(['Torsåker', 62.98]);
    expect(at('Torsåker, Gavlebg., Sverige')).toEqual(['Torsåker', 60.5]);
  });

  it('says when only a country or a county is known', () => {
    expect(at('Sverige')).toBe('vague');
    expect(at('Västernorrland, Sverige')).toBe('vague');
  });

  it('never moves a place to another country than the one written', () => {
    expect(at('Bjuråker, Norge')).toBe('unknown');
    expect(at('München, Tyskland')).toEqual(['Munich', 48.14]);
  });

  it('uses the state for a town abroad', () => {
    expect(at('Springfield, Illinois, USA')).toEqual(['Springfield', 39.8]);
    expect(at('Springfield, USA')).toBe('ambiguous');
    expect(at('Springfield, Ohio, USA')).toBe('unknown');
  });

  it('assumes no country for a place without one, but accepts a single match', () => {
    expect(at('Bjuråker')).toEqual(['Bjuråker', 61.86]);
    expect(at('Gibberish')).toBe('unknown');
  });

  it('finds a parish abroad written without its country, unless Sweden has one too', () => {
    expect(at('Bertby Vörå')).toEqual(['Bertby, Vörå', 63.21]);
    expect(at('Bertby')).toEqual(['Bertby', 63.21]);
    expect(at('Nowhere, Wörå, Finland')).toEqual(['Vörå', 63.13]);
    expect(at('Indal')).toEqual(['Indal', 62.57]);
  });

  it('takes a wide parish and the town in it for one place', () => {
    expect(at('Arjeplog, Norrbotten, Sverige')).toEqual(['Arjeplog', 66.05]);
  });
});
