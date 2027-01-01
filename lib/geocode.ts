/**
 * From the text of a birthplace to a point on the map, without asking anyone.
 *
 * The register writes "Strömbacka, Bjuråker, X, Sverige": a village, its
 * parish, its county, its country. The parish anchors the answer and the
 * village is then looked for near it, because Sweden has a Nyland and a
 * Strömbacka in every other county. Where the text leaves two places equally
 * likely the answer is that it is ambiguous, not the first of the two.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { EXTRA } from './gazetteer/extra';
import { lookupCountry } from './places';

/** 1 parish, 2 town, 3 village, church or island, 4 farm, mill or mine. */
export type PlaceKind = 1 | 2 | 3 | 4;

export interface GazetteerRow {
  name: string; kind: PlaceKind; country: string; region: string;
  lat: number; lon: number; population: number; alternates: string[];
  /** Abroad, yet written without its country in these registers. */
  familiar?: boolean;
}

/** `vague` names only a country or county; `ambiguous` fits several places. */
export type NotPlaced = 'vague' | 'ambiguous' | 'unknown';
export type Placed = { name: string; lat: number; lon: number };
export type Geocoder = (place: string) => Placed | { reason: NotPlaced };

/** How far a village may lie from the parish it is written with. */
const NEARBY_KM = 40;
/** Rows of one name closer than this are the same place listed twice. */
const SAME_KM = 25;
/** A parish in Lapland is this wide: its middle is far from the town it is named after. */
const WIDE_PARISH_KM = 60;

/** County letters, counties and provinces, as GeoNames numbers the counties. */
const COUNTIES: Record<string, string[]> = {};
for (const [codes, names] of [
  ['26', 'ab a b stockholm stockholms'], ['21', 'c uppsala'],
  ['18', 'd södermanland södermanlands'], ['16', 'e östergötland östergötlands östergötl.'],
  ['08', 'f jönköping jönköpings jönk.'], ['12', 'g kronoberg kronobergs'], ['09', 'h kalmar öland'],
  ['05', 'i gotland gotlands'], ['02', 'k blekinge'], ['27', 'l m skåne kristianstad kristianstads malmöhus'],
  ['06', 'n halland hallands'],
  ['28', 'o p r västergötland dalsland bohuslän göteborgs_och_bohus älvsborg älvsborgs skaraborg skaraborgs skarab. västergötl. västra_götaland västra_götalands'],
  ['22', 's värmland värmlands varmland'], ['15', 't örebro'], ['25', 'u västmanland västmanlands vestmanna västmanl.'],
  ['10', 'w dalarna dalarnas kopparberg kopparbergs koppbg kopparb.'], ['03', 'x gävleborg gävleborgs gävle gästrikland gavlebg gavlebg. gävlebg. gavlesborg gävle-dala'],
  ['24', 'y västernorrland västernorrlands medelpad w._norrl. norrl. västernorrl. väster_norrland väster_norrlands västra_norrland västra_norrlands v-norrland v._norrland'], ['07', 'z jämtland jämtlands jamtld. jämtl.'],
  ['23', 'ac västerbotten västerbottens västbotten v-btn vbtn'], ['14', 'bd norrbotten norrbottens'],
  ['18 26', 'sörmland'], ['26 21', 'uppland'], ['12 08 09', 'småland'], ['15 18 25', 'närke'],
  ['03 24', 'hälsingland häls häls.'], ['24 23', 'ångermanland'], ['07 24', 'härjedalen'],
  ['23 14', 'lappland'],
] as const) {
  for (const name of names.split(' ')) COUNTIES[name.replaceAll('_', ' ')] = codes.split(' ');
}
/** Written where a county would be, and no more use than the country is. */
const TOO_WIDE = new Set(['norrland', 'svealand', 'götaland']);
const LAN = /[\s-]+(län|l|l\.|county|landskap)$/;

function county(text: string): string[] | null {
  const bare = text.toLowerCase().replace(LAN, '').trim();
  return COUNTIES[bare] ?? COUNTIES[bare.replace(/\.$/, '')] ?? null;
}
/** Counties that are also towns: a county only when something is written before them. */
const ALSO_TOWNS = new Set(['stockholm', 'uppsala', 'jönköping', 'kalmar', 'örebro', 'gävle', 'kristianstad', 'kopparberg']);

const STATES: Record<string, string> = Object.fromEntries((
  'Alabama AL,Alaska AK,Arizona AZ,Arkansas AR,California CA,Colorado CO,Connecticut CT,Delaware DE,Florida FL,'
  + 'Georgia GA,Hawaii HI,Idaho ID,Illinois IL,Indiana IN,Iowa IA,Kansas KS,Kentucky KY,Louisiana LA,Maine ME,'
  + 'Maryland MD,Massachusetts MA,Michigan MI,Minnesota MN,Mississippi MS,Missouri MO,Montana MT,Nebraska NE,'
  + 'Nevada NV,New Hampshire NH,New Jersey NJ,New Mexico NM,New York NY,North Carolina NC,North Dakota ND,'
  + 'Ohio OH,Oklahoma OK,Oregon OR,Pennsylvania PA,Rhode Island RI,South Carolina SC,South Dakota SD,'
  + 'Tennessee TN,Texas TX,Utah UT,Vermont VT,Virginia VA,Washington WA,West Virginia WV,Wisconsin WI,Wyoming WY'
).split(',').flatMap(entry => {
  const code = entry.slice(-2);
  return [[entry.slice(0, -3).toLowerCase(), code], [code.toLowerCase(), code]];
}));

const PARISH_WORDS = /\s+(socken|sn|sn\.|s:n|församling|förs|förs\.|lfs|lf|landsförsamling|landsförs|landsf|landsf\.|lands|lands fs|stadsförsamling|stadsfs|sfs|stad|kommun|kn|fs|bergslag|parish|bruk|by)$/;

const tidy = (text: string): string => {
  let s = text.toLowerCase().replace(/^(parish of|of|från|fr\.) ?/, '').replace(/\([^)]*\)/g, ' ').replace(/[?*"]/g, ' ').replace(/\s+/g, ' ').trim();
  s = s.replace(/[.;:]+$/, '');
  // "Ulvvik 1", "Pilkars nr 28", "Näs 2:4"
  s = s.replace(/\s+(nr|no|n:o)?\.?\s*\d[\d:/ -]*$/, '');
  for (let before = ''; before !== s;) { before = s; s = s.replace(PARISH_WORDS, ''); }
  return s;
};

/** Old and new spelling of one name, brought together: Bjertrå, Bjärtrå. */
const fold = (name: string): string => name
  .replace(/hv|fv|w/g, 'v').replace(/ä|æ/g, 'e').replace(/ø/g, 'ö').replace(/th/g, 't').replace(/ph/g, 'f')
  .replace(/q/g, 'k').replace(/ks/g, 'x').replace(/c(?!h)/g, 'k').replace(/dt/g, 't')
  .replace(/(.)\1/g, '$1').replace(/[ -]/g, '');

function km(a: { lat: number; lon: number }, b: { lat: number; lon: number }): number {
  const y = (a.lat - b.lat) * 111.2;
  const x = (a.lon - b.lon) * 111.2 * Math.cos(((a.lat + b.lat) / 2) * Math.PI / 180);
  return Math.hypot(x, y);
}

/** The likeliest of several places of one name, or null when it is a toss-up. */
function choose(rows: GazetteerRow[]): GazetteerRow | null {
  const tier = (r: GazetteerRow) => (r.kind <= 2 ? 1 : r.kind);
  const best = Math.min(...rows.map(tier));
  const top = rows.filter(r => tier(r) === best).sort((a, b) => b.population - a.population || a.kind - b.kind);
  const first = top[0]!;
  const sameParish = (r: GazetteerRow) => best === 1 && r.region === first.region && label(r) === label(first);
  const rival = top.find(r => km(r, first) > (sameParish(r) ? WIDE_PARISH_KM : SAME_KM));
  if (!rival || first.population >= 10 * Math.max(rival.population, 1000)) return first;
  return null;
}

const label = (row: GazetteerRow): string => row.name.replace(/ (socken|(lands|stads)?församling)$/, '');

export function createGeocoder(rows: GazetteerRow[]): Geocoder {
  const exact = new Map<string, GazetteerRow[]>();
  const folded = new Map<string, GazetteerRow[]>();
  const put = (map: Map<string, GazetteerRow[]>, key: string, r: GazetteerRow) => {
    const list = map.get(key);
    if (!list) map.set(key, [r]);
    else if (list[list.length - 1] !== r) list.push(r);
  };
  for (const r of rows) {
    // The list is clean already: only "X socken" needs tidying, and running
    // every pattern over 300 000 names took a second at the first request.
    for (const raw of [r.name, ...r.alternates]) {
      const lower = raw.toLowerCase();
      put(exact, r.country === 'SE' && lower.includes(' ') ? tidy(lower) : lower, r);
    }
  }

  // Old spellings are a Swedish matter here; folding the world costs far more
  // than it finds.
  for (const [name, list] of exact) {
    for (const r of list) if (r.country === 'SE') put(folded, fold(name), r);
  }

  function candidates(name: string, country: string | null, regions: string[] | null): GazetteerRow[] {
    // "Indals socken" is Indal, but Hudiksvalls is tried as written first.
    const forms = [name, name.replace(/s$/, '')];
    for (const [map, key] of [
      ...forms.map(f => [exact, f] as const), ...forms.map(f => [folded, fold(f)] as const),
    ]) {
      const named = map.get(key) ?? [];
      let inCountry = named.filter(r => r.country === (country ?? 'SE'));
      if (!country && !inCountry.length) inCountry = named.filter(r => r.familiar);
      if (!inCountry.length) continue;
      const inRegion = regions ? inCountry.filter(r => regions.includes(r.region)) : inCountry;
      if (inRegion.length) return inRegion;
    }
    return [];
  }

  /**
   * "Umeå LF Sörfors", "Stöde Västra Norrlands län": names run together. Only
   * believed when a parish or town is among them, so that a remark such as
   * "twin of Joel" does not land on a farm called Joel.
   */
  function takeApart(segment: string, country: string | null): { places: string[]; codes: string[][] } {
    const words = segment.split(/\s+/);
    const places: string[] = [];
    const codes: string[][] = [];
    let settled = false;
    for (let end = words.length; end > 0;) {
      let taken = 1;
      for (let size = Math.min(4, end); size > 0; size--) {
        const text = words.slice(end - size, end).join(' ');
        const region = size === end && !LAN.test(text.toLowerCase()) ? null : county(text);
        if (region) { codes.push(region); taken = size; break; }
        const name = tidy(text);
        // One or two letters are initials and roll numbers far more often than Å.
        const rows = name.length > 2 || (name === 'mo') ? candidates(name, country, null) : [];
        if (!rows.length) continue;
        places.unshift(name);
        settled ||= rows.some(r => r.kind <= 2);
        taken = size;
        break;
      }
      end -= taken;
    }
    return settled ? { places, codes } : { places: [], codes };
  }

  function find(place: string): Placed | { reason: NotPlaced } {
    let regions: string[] | null = null;
    // The narrowest wins: "Y, Ångermanland" is a county and then a province.
    const narrow = (codes: string[]) => { if (!regions || codes.length < regions.length) regions = codes; };

    // Brackets hold a county or a remark; a remark is not a place.
    const outside = place.replace(/\(([^)]*)\)/g, (_, inside: string) => {
      for (const part of inside.split(',')) { const codes = county(part.trim()); if (codes) narrow(codes); }
      return ' ';
    });
    const segments = outside.split(/[,;/]/).map(s => s.trim()).filter(Boolean);
    const country = segments.length ? lookupCountry(segments[segments.length - 1]) : null;
    if (country) segments.pop();
    if (country && country !== 'SE') regions = null;
    const swedish = country === 'SE' || !country;

    const names: string[] = [];
    segments.forEach((segment, i) => {
      const lower = segment.toLowerCase();
      if (country === 'US') {
        const state = STATES[lower.replace(LAN, '').trim()];
        if (state && (i > 0 || segments.length === 1)) { regions = [state]; return; }
      } else if (swedish) {
        const codes = county(lower);
        if (codes && (LAN.test(lower) || !ALSO_TOWNS.has(lower) || i > 0)) { narrow(codes); return; }
      }
      const name = tidy(segment);
      if (!name || TOO_WIDE.has(name)) return;
      if (!swedish || !/\s/.test(segment) || candidates(name, country, null).length) { names.push(name); return; }
      const { places, codes } = takeApart(segment, country);
      codes.forEach(narrow);
      names.push(...(places.length || codes.length ? places : [name]));
    });
    if (!names.length) return { reason: 'vague' };

    let found = names.map(name => candidates(name, country, regions));
    // A county that fits nothing was written wrong, or has since moved.
    if (regions && swedish && found.every(list => !list.length)) found = names.map(name => candidates(name, country, null));
    if (found.every(list => !list.length)) return { reason: 'unknown' };

    // The anchor is the last thing written that settles on one parish or town;
    // a farm name on its own only counts when nothing better is there.
    let anchor: { row: GazetteerRow; index: number } | null = null;
    for (const isAnchor of [(r: GazetteerRow) => r.kind <= 2, () => true]) {
      for (let i = found.length - 1; i >= 0 && !anchor; i--) {
        const fits = found[i]!.filter(isAnchor);
        if (!fits.length) continue;
        let row = choose(fits);
        if (!row) {
          const backed = fits.filter(r => found.some((list, j) => j !== i && list.some(o => km(o, r) < NEARBY_KM)));
          row = backed.length ? choose(backed) : null;
        }
        if (row) anchor = { row, index: i };
      }
    }
    if (!anchor) return { reason: 'ambiguous' };

    const { row: parish, index } = anchor;
    // Anything written after the anchor is smaller than it too: "Ore, Arfvet".
    for (let i = 0; i < found.length; i++) {
      if (i === index) continue;
      const near = found[i]!.filter(r => km(r, parish) < NEARBY_KM)
        .sort((a, b) => km(a, parish) - km(b, parish));
      const row = near.find(r => r.kind <= 2) ?? near[0];
      if (!row) continue;
      const name = label(row) === label(parish) || row.kind <= 2 ? label(row) : `${label(row)}, ${label(parish)}`;
      return { name, lat: row.lat, lon: row.lon };
    }
    return { name: label(parish), lat: parish.lat, lon: parish.lon };
  }

  const known = new Map<string, Placed | { reason: NotPlaced }>();
  return place => {
    let result = known.get(place);
    if (!result) known.set(place, result = find(place));
    return result;
  };
}

let shipped: Geocoder | null = null;

/** The geocoder over the list that ships with the app, read on first use. */
export function geocode(place: string): Placed | { reason: NotPlaced } {
  if (!shipped) {
    const file = path.resolve(import.meta.dirname, 'gazetteer/places.tsv.gz');
    shipped = createGeocoder([...gunzipSync(readFileSync(file)).toString('utf8').split('\n').map(line => {
      const [name, kind, country, region, lat, lon, population, alternates] = line.split('\t') as string[];
      return {
        name: name!, kind: Number(kind) as PlaceKind, country: country!, region: region!,
        lat: Number(lat), lon: Number(lon), population: Number(population),
        alternates: alternates ? alternates.split('|') : [],
      };
    }), ...EXTRA]);
  }
  return shipped(place);
}
