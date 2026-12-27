// Copies every program in code/ into js/code.js so the page can show it.
// Run this after you edit anything in code/:   node tools/bundle-code.mjs
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url);
const programs = {};
for (const file of readdirSync(new URL('code/', root)).filter(f => /\.(ino|py)$/.test(f)).sort()) {
  programs[file] = readFileSync(new URL('code/' + file, root), 'utf8').trimEnd();
}
writeFileSync(new URL('js/code.js', root), '// Made by tools/bundle-code.mjs from the files in code/. Edit those, not this.\nconst CODE = ' + JSON.stringify(programs, null, 1).replace(/<\//g, '<\\/') + ';\n');
console.log(Object.keys(programs).length + ' programs bundled');
