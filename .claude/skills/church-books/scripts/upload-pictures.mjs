// Hangs pictures on people through the app, in its container:
//   node upload-pictures.mjs <tree> <list: source|person|file|title> <folder>
import fs from 'node:fs';
const [, , tree, list, folder] = process.argv;
const app = 'http://127.0.0.1:3001';
let done = 0, failed = 0;
for (const line of fs.readFileSync(list, 'utf8').split('\n').filter(Boolean)) {
  const [, person, file, title] = line.split('|');
  const body = new FormData();
  body.set('ownerId', person);
  body.set('title', title);
  body.set('file', new File([fs.readFileSync(`${folder}/${file}`)], file, { type: file.endsWith('.png') ? 'image/png' : 'image/jpeg' }));
  // The app refuses changes that don't say they come from its own address.
  const res = await fetch(`${app}/api/media?tree=${tree}`, { method: 'POST', body, headers: { origin: app } });
  if (res.ok) done++;
  else { failed++; console.log(person, file, res.status, await res.text()); }
}
console.log(`pictures ${done}, failed ${failed}`);
process.exit(failed ? 1 : 0);
