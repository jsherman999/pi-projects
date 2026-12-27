// Checks every project: drawings, links, programs and parts.   node tools/check.mjs
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('..', import.meta.url);
const src = ['art', 'code', 'diagram', 'gear', 'projects-start', 'projects-more', 'projects-family', 'projects-big', 'projects-dream']
  .map(f => readFileSync(new URL(`js/${f}.js`, root), 'utf8')).join('\n');
const { ART, CODE, Diagram, GEAR, HAVE, PROJECTS } = vm.runInNewContext(src + '\n;({ ART, CODE, Diagram, GEAR, HAVE, PROJECTS })');
const problems = [], say = (id, m) => problems.push(`${id}: ${m}`);
const routes = new Set(['home', 'projects', 'sensors', 'plan', 'shopping', 'safety', 'mystery', ...PROJECTS.map(p => p.guide ? p.id : 'p-' + p.id)]);
const ids = new Set(), used = new Set(), sims = new Set(), urls = new Set();
for (const p of PROJECTS) {
  if (ids.has(p.id)) say(p.id, 'used twice'); ids.add(p.id);
  for (const key of ['name', 'one', 'intro', 'time', 'brain', 'art', 'need', 'steps', 'stuck', 'more', 'src', 'diagram']) if (!p[key]) say(p.id, 'missing ' + key);
  if (!p.guide) for (const key of ['kind', 'learn', 'sim', 'extras', 'uses']) if (!p[key]) say(p.id, 'missing ' + key);
  if (p.sim) sims.add(p.sim.kind);
  for (const a of p.art) if (!ART.parts[a]) say(p.id, 'no picture ' + a);
  for (const g of p.gear) if (!GEAR.some(x => x.id === g)) say(p.id, 'no gear ' + g);
  for (const u of Object.keys(p.uses || {})) if (!HAVE[u]) say(p.id, 'no count for ' + u);
  const stepIds = p.steps.map(s => s.id);
  if (new Set(stepIds).size !== stepIds.length) say(p.id, 'step id used twice');
  try { Diagram.draw(p.diagram, {}); Diagram.table(p.diagram); } catch (e) { say(p.id, e.message); }
  for (const n of p.diagram.nodes) {
    if (!ART.parts[n.art]) say(p.id, 'no picture ' + n.art);
    if (n.x < 0 || n.x + n.w > 720) say(p.id, `${n.id} is off the drawing`);
  }
  for (const w of p.diagram.wires) if (!stepIds.includes(w[3])) say(p.id, `wire step “${w[3]}” does not exist`);
  for (const s of p.steps) {
    if (s.code) { used.add(s.code); if (!CODE[s.code]) say(p.id, 'no program ' + s.code); }
    if (s.wires && !p.diagram.wires.some(w => w[3] === s.id)) say(p.id, `step ${s.id} shows wires but has none`);
    if (!s.wires && p.diagram.wires.some(w => w[3] === s.id)) say(p.id, `step ${s.id} has wires but does not show them`);
    for (const [snippet] of s.read || []) if (!snippet.includes('...') && s.code && !CODE[s.code].includes(snippet)) say(p.id, `not in ${s.code}: ${snippet}`);
  }
  const text = JSON.stringify(p);
  for (const [, h] of text.matchAll(/href=\\"#([^"\\]+)/g)) if (!routes.has(h)) say(p.id, 'dead link #' + h);
  for (const [u] of text.matchAll(/https:\/\/[^\s"'<>\\)]+/g)) urls.add(u);
}
for (const f of Object.keys(CODE)) if (!used.has(f)) say(f, 'is not used by any project');
console.log(`${PROJECTS.length} pages, ${sims.size} simulations: ${[...sims].join(' ')}`);
if (process.argv.includes('--urls')) console.log([...urls].join('\n'));
console.log(problems.length ? problems.join('\n') : 'No problems');
process.exitCode = problems.length ? 1 : 0;
