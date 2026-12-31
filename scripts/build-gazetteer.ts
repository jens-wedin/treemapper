/**
 * Builds lib/gazetteer/places.tsv.gz, the place list behind the map.
 *
 *   npx tsx scripts/build-gazetteer.ts <SE.txt> <cities15000.txt>
 *
 * Both files come from https://download.geonames.org/export/dump/ (CC BY 4.0).
 * The list ships with the app so that looking a birthplace up never means
 * sending it anywhere.
 */
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const [sweden, world] = process.argv.slice(2);
if (!sweden || !world) {
  console.error('Usage: npx tsx scripts/build-gazetteer.ts <SE.txt> <cities15000.txt>');
  process.exit(1);
}

const PARISH = 1, TOWN = 2, VILLAGE = 3, FARM = 4;
/** What somebody can plausibly have been born at, apart from towns and parishes. */
const SMALL: Record<string, number> = {
  CH: VILLAGE, ISL: VILLAGE, FRM: FARM, FRMS: FARM, EST: FARM, MLSW: FARM, MFG: FARM, MN: FARM, RSTN: FARM,
};
const latin = /^[\p{Script=Latin}\d .'’()-]+$/u;

const rows: string[] = [];
function add(name: string, alternates: string, kind: number, country: string, region: string, lat: string, lon: string, population: string) {
  const others = [...new Set(alternates.split(','))].filter(a => a && a !== name && a.length <= 30 && latin.test(a));
  rows.push([
    name, kind, country, region, Number(lat).toFixed(4), Number(lon).toFixed(4), population || 0, others.join('|'),
  ].join('\t'));
}

for (const line of readFileSync(sweden, 'utf8').split('\n')) {
  const f = line.split('\t');
  if (f.length < 15) continue;
  const [, name, , alternates, lat, lon, cls, code, , , region, , , , population] = f as string[];
  const kind = cls === 'A' ? (code === 'ADM3' || code === 'ADM4' ? PARISH : 0)
    : cls === 'P' ? (code!.startsWith('PPLA') || code === 'PPLC' || Number(population) >= 5000 ? TOWN : VILLAGE)
      : SMALL[code!] ?? 0;
  if (kind) add(name!, alternates!, kind, 'SE', region!, lat!, lon!, population!);
}
for (const line of readFileSync(world, 'utf8').split('\n')) {
  const f = line.split('\t');
  if (f.length < 15 || f[8] === 'SE') continue;
  add(f[1]!, f[3]!, TOWN, f[8]!, f[10]!, f[4]!, f[5]!, f[14]!);
}

const out = path.resolve(import.meta.dirname, '../lib/gazetteer/places.tsv.gz');
mkdirSync(path.dirname(out), { recursive: true });
const packed = gzipSync(rows.join('\n'), { level: 9 });
writeFileSync(out, packed);
console.log(`${rows.length} places, ${Math.round(packed.length / 1024)} kB → ${out}`);
