// Wiring diagrams. A project lists its parts and its wires, and this draws them.
//   node: { id, art, x, y, w, name, l: [pins on the left], r: [pins on the right] }
//   wire: [from "node.pin", to "node.pin", kind, step id, { label, both, bend }]
const Diagram = (() => {
  const WIDTH = 720, ROW = 24, TOP = 30;
  const esc = s => String(s).replace(/[&<>"]/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

  const heightOf = n => TOP + Math.max((n.l || []).length * ROW, (n.r || []).length * ROW, n.min || 62) + 10;

  function pinAt(nodes, ref) {
    const dot = ref.indexOf('.');
    const n = nodes.find(q => q.id === ref.slice(0, dot));
    if (!n) throw new Error('No part called ' + ref);
    const pin = ref.slice(dot + 1);
    for (const side of ['l', 'r']) {
      const i = (n[side] || []).indexOf(pin);
      if (i < 0) continue;
      const count = n[side].length, inner = heightOf(n) - TOP - 10;
      const y = n.y + TOP + (inner - count * ROW) / 2 + ROW * (i + .5);
      return { x: side === 'l' ? n.x : n.x + n.w, y, dir: side === 'l' ? -1 : 1 };
    }
    throw new Error('No pin called ' + ref);
  }

  function route(a, b, bend = 0) {
    const gap = Math.abs(a.x - b.x);
    const reach = a.dir === b.dir ? 34 + Math.abs(a.y - b.y) * .16 + bend : Math.max(26, Math.min(110, gap * .5)) + bend;
    const p1 = { x: a.x + a.dir * reach, y: a.y }, p2 = { x: b.x + b.dir * reach, y: b.y };
    const at = t => {
      const u = 1 - t, m = (k0, k1, k2, k3) => u * u * u * k0 + 3 * u * u * t * k1 + 3 * u * t * t * k2 + t * t * t * k3;
      return { x: m(a.x, p1.x, p2.x, b.x), y: m(a.y, p1.y, p2.y, b.y) };
    };
    const mid = at(.5), next = at(.54);
    return { d: `M${a.x} ${a.y}C${p1.x} ${p1.y} ${p2.x} ${p2.y} ${b.x} ${b.y}`, mid, angle: Math.atan2(next.y - mid.y, next.x - mid.x) * 180 / Math.PI };
  }

  const family = kind => kind === 'power' || kind === 'ground' ? 'power' : 'data';

  function draw(dia, { focus = null, upto = null, show = 'both', title = 'Wiring diagram' } = {}) {
    const { nodes, wires } = dia;
    const h = dia.h || Math.max(...nodes.map(n => n.y + heightOf(n))) + 14;
    const visible = upto ? wires.filter(w => upto.includes(w[3])) : wires;
    let wiresOut = '', labels = '', boxes = '';
    for (const [from, to, kind, step, opt = {}] of visible) {
      const a = pinAt(nodes, from), b = pinAt(nodes, to);
      const { d, mid, angle } = route(a, b, opt.bend);
      const carriesBoth = kind === 'cable' && !opt.dataOnly;
      const off = show !== 'both' && family(kind) !== show && !carriesBoth;
      const cls = `k-${kind}${off ? ' dim' : ''}${focus && step !== focus ? ' old' : ''}`;
      wiresOut += `<g class="${cls}"><path class="case" d="${d}"/><path class="wire" d="${d}"/><path class="flow" d="${d}"/>` +
        (opt.both ? `<path class="flow back" d="${d}" style="animation-delay:-.5s"/>` : '') +
        (opt.label ? '' : `<path class="arrow" d="M-5 -5L5 0L-5 5Z" transform="translate(${mid.x.toFixed(1)} ${mid.y.toFixed(1)}) rotate(${angle.toFixed(0)})"/>`) + '</g>';
      if (opt.label) labels += `<text class="w-label${off ? ' dim' : ''}" x="${mid.x.toFixed(1)}" y="${(mid.y + (opt.dy ?? -12)).toFixed(1)}" text-anchor="middle">${esc(opt.label)}</text>`;
    }
    for (const n of nodes) {
      const bh = heightOf(n), hasL = (n.l || []).length, hasR = (n.r || []).length;
      const longest = list => Math.max(0, ...(list || []).map(s => s.length));
      const padL = hasL ? 18 + longest(n.l) * 9.4 : 12, padR = hasR ? 18 + longest(n.r) * 9.4 : 12;
      const used = new Set(visible.flatMap(w => [w[0], w[1]]));
      boxes += `<g><rect class="n-box" x="${n.x}" y="${n.y}" width="${n.w}" height="${bh}" rx="9"/>` +
        `<text class="n-title" x="${n.x + n.w / 2}" y="${n.y + 20}" text-anchor="middle">${esc(n.name)}</text>` +
        ART.into(n.art, n.x + padL, n.y + TOP + 2, Math.max(20, n.w - padL - padR), bh - TOP - 12);
      for (const side of ['l', 'r']) for (const pin of n[side] || []) {
        const p = pinAt(nodes, `${n.id}.${pin}`), left = side === 'l';
        const faded = upto && !used.has(`${n.id}.${pin}`) ? ' opacity=".45"' : '';
        boxes += `<g${faded}><circle class="pad" cx="${p.x}" cy="${p.y}" r="5"/><text class="n-pin" x="${p.x + (left ? 11 : -11)}" y="${p.y + 4.5}" text-anchor="${left ? 'start' : 'end'}">${esc(pin)}</text></g>`;
      }
      boxes += '</g>';
    }
    return `<svg class="wiring" viewBox="0 0 ${WIDTH} ${h}" role="img" aria-label="${esc(title)}. The same connections are listed below the drawing.">${boxes}${wiresOut}${labels}</svg>`;
  }

  const KIND = { power: 'Power', ground: 'Ground', cable: 'Cable', air: 'Wireless' };
  function table(dia, only) {
    const name = ref => { const dot = ref.indexOf('.'); const n = dia.nodes.find(q => q.id === ref.slice(0, dot)); return `${esc(n.name)}: ${esc(ref.slice(dot + 1))}`; };
    const rows = dia.wires.filter(w => !only || w[3] === only).map(w => `<tr><td>${name(w[0])}</td><td>${name(w[1])}</td><td>${KIND[w[2]] || 'Message'}</td></tr>`).join('');
    return `<div class="scroll"><table><thead><tr><th>From</th><th>To</th><th>Carries</th></tr></thead><tbody>${rows}</tbody></table></div>`;
  }

  return { draw, table };
})();
