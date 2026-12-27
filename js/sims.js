// The small simulations. Each one is a function that gets "ui", a box of helpers, and draws itself.
const SIMS = {};
const Sim = (() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const pictures = {};
  let audio;

  const el = (tag, props = {}, ...kids) => {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(props)) k in node ? node[k] = v : node.setAttribute(k, v);
    node.append(...kids);
    return node;
  };

  // Drawing helpers that sit on top of a normal canvas
  function pen(g) {
    const api = {
      g,
      box(x, y, w, h, fill, r = 0, stroke, width = 2) {
        g.beginPath(); g.roundRect(x, y, w, h, r);
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
      },
      dot(x, y, r, fill, stroke, width = 2) {
        g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7);
        if (fill) { g.fillStyle = fill; g.fill(); }
        if (stroke) { g.strokeStyle = stroke; g.lineWidth = width; g.stroke(); }
      },
      line(points, stroke = '#fff', width = 2, dash = []) {
        g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.setLineDash(dash); g.strokeStyle = stroke; g.lineWidth = width; g.lineCap = g.lineJoin = 'round'; g.stroke(); g.setLineDash([]);
      },
      shape(points, fill) { g.beginPath(); points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fill; g.fill(); },
      text(s, x, y, { size = 16, fill = '#fff', align = 'left', weight = 500, mono = false } = {}) {
        size = Math.max(size, 13 / (api.shown || 1)); // stays readable on a phone
        g.font = `${weight} ${size}px ${mono ? '"JetBrains Mono", Menlo, monospace' : 'Lexend, "Trebuchet MS", sans-serif'}`;
        g.fillStyle = fill; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
      },
      art(key, x, y, w, h, alpha = 1) {
        const img = pictures[key];
        if (!img?.ready) return;
        const [aw, ah] = [img.naturalWidth || img.width, img.naturalHeight || img.height], k = Math.min(w / aw, h / ah);
        g.globalAlpha = alpha; g.drawImage(img, x + (w - aw * k) / 2, y + (h - ah * k) / 2, aw * k, ah * k); g.globalAlpha = 1;
      }
    };
    return api;
  }

  function mount(kind, stage, panel) {
    const stops = [];
    const ui = {
      calm: calm.matches,
      el,
      canvas(w, h, { grab = false, label = 'Simulation' } = {}) {
        const c = el('canvas', { className: grab ? 'grab' : '' });
        c.setAttribute('role', 'img'); c.setAttribute('aria-label', label);
        const g = c.getContext('2d'), tools = pen(g); let drawNow = () => {};
        const fit = () => {
          tools.shown = Math.min(1, (c.clientWidth || w) / w);
          const k = Math.min(3, Math.max(1, (c.clientWidth || w) / w * devicePixelRatio));
          c.width = Math.round(w * k); c.height = Math.round(h * k); c.style.aspectRatio = `${w} / ${h}`;
          g.setTransform(k, 0, 0, k, 0, 0); drawNow();
        };
        stage.append(c);
        const watch = new ResizeObserver(fit); watch.observe(c); stops.push(() => watch.disconnect());
        const at = e => { const b = c.getBoundingClientRect(); return [(e.clientX - b.left) * w / b.width, (e.clientY - b.top) * h / b.height]; };
        return Object.assign(tools, {
          c, w, h, clear() { g.clearRect(0, 0, w, h); },
          onDraw(fn) { drawNow = fn; fit(); document.fonts?.ready.then(() => fn()); },
          onDrag(start, move, end) {
            let on = false;
            c.addEventListener('pointerdown', e => { on = start(...at(e)) !== false; if (on) { c.setPointerCapture(e.pointerId); c.style.cursor = 'grabbing'; } });
            c.addEventListener('pointermove', e => { if (on) move?.(...at(e)); });
            const up = e => { if (on) end?.(...at(e)); on = false; c.style.cursor = ''; };
            c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
          }
        });
      },
      // Get part pictures ready, then draw again
      pictures(keys, redraw) {
        for (const key of keys) {
          if (pictures[key]) { if (!pictures[key].ready) pictures[key].addEventListener('load', redraw); continue; }
          const [w, h, inner] = ART.parts[key], img = new Image();
          img.addEventListener('load', () => { img.ready = true; redraw(); });
          img.width = (w + 18) * 3; img.height = (h + 16) * 3;
          img.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${(w + 18) * 3}" height="${(h + 16) * 3}" viewBox="-9 -10 ${w + 18} ${h + 16}" font-family="Trebuchet MS, sans-serif">${inner}</svg>`);
          pictures[key] = img;
        }
      },
      slider(label, { min = 0, max = 100, step = 1, value = 50, show = v => v }, change) {
        const out = el('output', { textContent: show(value) });
        const input = el('input', { type: 'range', min, max, step });
        input.value = value;
        const use = () => { out.textContent = show(+input.value); input.setAttribute('aria-valuetext', out.textContent); };
        use();
        input.addEventListener('input', () => { use(); change?.(+input.value); });
        panel.append(el('label', { className: 'slide' }, el('span', {}, label, out), input));
        return { get value() { return +input.value; }, set value(v) { input.value = v; use(); }, input };
      },
      buttons(list) {
        const row = el('div', { className: 'ctl' });
        const made = list.map(([text, press, pressed]) => {
          const b = el('button', { type: 'button', textContent: text });
          if (pressed !== undefined) b.setAttribute('aria-pressed', pressed);
          b.addEventListener('click', () => press(b)); row.append(b); return b;
        });
        panel.append(row); return made;
      },
      choose(label, options, value, change) {
        const row = el('div', { className: 'ctl', role: 'group' }); row.setAttribute('aria-label', label);
        const all = options.map(([id, text]) => {
          const b = el('button', { type: 'button', textContent: text });
          b.setAttribute('aria-pressed', id === value);
          b.addEventListener('click', () => { value = id; all.forEach((x, i) => x.setAttribute('aria-pressed', options[i][0] === id)); change(id); });
          row.append(b); return b;
        });
        panel.append(el('p', { textContent: label, style: 'margin-bottom:6px' }), row);
        return { get value() { return value; } };
      },
      read() { const p = el('p', { className: 'read' }); p.setAttribute('aria-live', 'off'); panel.append(p); return html => { if (p.innerHTML !== html) p.innerHTML = html; }; },
      // Runs fn(seconds since last time, seconds in total) while playing
      loop(fn, { button = true, start = !calm.matches } = {}) {
        let on = false, id = 0, last = 0, total = 0, b;
        const tick = now => { const dt = Math.max(0, Math.min(.05, (now - last) / 1000)); last = now; // the first tick can be a little early
          total += dt; fn(dt, total); if (on) id = requestAnimationFrame(tick); };
        const run = want => { if (want === on) return; on = want; if (b) b.textContent = on ? 'Pause' : 'Play'; cancelAnimationFrame(id); if (on) { last = performance.now(); id = requestAnimationFrame(tick); } };
        if (button) [b] = ui.buttons([['Play', () => run(!on)]]);
        const see = new IntersectionObserver(([e]) => { if (!e.isIntersecting) { ctl.wasOn = on; run(false); } else if (ctl.wasOn) run(true); });
        const ctl = { run, get on() { return on; }, wasOn: false };
        see.observe(stage); stops.push(() => { see.disconnect(); run(false); });
        if (start) run(true);
        return ctl;
      },
      timer(fn, ms) { const id = setTimeout(fn, ms); stops.push(() => clearTimeout(id)); return id; },
      key(fn) { const f = e => { if (/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; const b = stage.getBoundingClientRect(); if (b.bottom < 0 || b.top > innerHeight) return; if (fn(e.key)) e.preventDefault(); }; addEventListener('keydown', f); stops.push(() => removeEventListener('keydown', f)); },
      // Sound only after a press, as browsers ask
      sound() {
        try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume()?.catch?.(() => {}); } catch { return null; }
        return audio;
      },
      beep(freq, seconds = .1, loud = .08, type = 'square') {
        const a = ui.sound(); if (!a) return;
        const o = a.createOscillator(), v = a.createGain(); o.type = type; o.frequency.value = freq;
        v.gain.setValueAtTime(loud, a.currentTime); v.gain.exponentialRampToValueAtTime(.0001, a.currentTime + seconds);
        o.connect(v).connect(a.destination); o.start(); o.stop(a.currentTime + seconds);
      },
      onStop(fn) { stops.push(fn); }
    };
    SIMS[kind](ui);
    return () => stops.splice(0).forEach(f => f());
  }
  return { mount };
})();

const YEL = '#ffc72c', RED = '#ff6a55', CYAN = '#6fdcf0', PINK = '#f79ccb', DARK = '#0f1822', PALE = '#f4f7f9', DIM = 'rgba(255,255,255,.28)', INK = '#14202b';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, t) => a + (b - a) * t;

SIMS.nightlight = ui => {
  const p = ui.canvas(400, 250, { label: 'A room, the sensor number and the LED' });
  const light = ui.slider('Room light', { value: 80, show: v => v + '%' }, draw);
  const dark = ui.slider('Switch point (DARK)', { max: 1000, step: 10, value: 400 }, draw);
  const read = ui.read();
  function draw() {
    const level = light.value / 100, n = Math.round(1010 - 960 * Math.pow(level, .55)), on = n > dark.value;
    const glow = on ? (n - dark.value) / (1023 - dark.value) * .96 + .04 : 0;
    p.clear();
    p.box(10, 10, 210, 190, `rgb(${mix(14, 236, level)},${mix(20, 226, level)},${mix(44, 196, level)})`, 8);
    p.box(30, 28, 66, 70, `rgb(${mix(10, 178, level)},${mix(16, 220, level)},${mix(50, 250, level)})`, 3, '#fff', 4); p.line([[63, 28], [63, 98]], '#fff', 3); p.line([[30, 63], [96, 63]], '#fff', 3);
    if (on) { const s = p.g.createRadialGradient(150, 130, 4, 150, 130, 100); s.addColorStop(0, `rgba(255,70,50,${.25 + glow * .7})`); s.addColorStop(1, 'rgba(255,70,50,0)'); p.g.save(); p.g.beginPath(); p.g.rect(10, 10, 210, 190); p.g.clip(); p.dot(150, 130, 100, s); p.g.restore(); }
    p.box(143, 150, 4, 34, '#98a3ad'); p.box(153, 150, 4, 28, '#98a3ad'); p.box(136, 116, 28, 38, on ? `rgb(255,${120 - glow * 40},${100 - glow * 50})` : '#7e2a24', [14, 14, 2, 2]);
    const y = v => 200 - v / 1023 * 180;
    p.box(292, 20, 30, 180, DARK, 4); p.box(292, y(n), 30, 200 - y(n), on ? RED : CYAN, 4);
    p.line([[282, y(dark.value)], [332, y(dark.value)]], YEL, 4); p.text('switch', 338, y(dark.value), { size: 15, fill: YEL });
    p.text(String(n), 284, clamp(y(n), 28, 192), { align: 'right', size: 18, weight: 600 });
    p.text('Your room', 115, 224, { align: 'center' }); p.text('Pin A0', 307, 224, { align: 'center' });
    read(on ? `The number is <b>${n}</b>, above <b>${dark.value}</b>, so the LED is on at <b>${Math.round(glow * 100)}%</b>. The darker the room, the brighter it gets.` : `The number is <b>${n}</b>. It has to pass <b>${dark.value}</b> before the LED comes on.`);
  }
  p.onDraw(draw);
};

SIMS.tilt = ui => {
  const p = ui.canvas(400, 250, { grab: true, label: 'A square of 64 lights and a circle for tilting' });
  let tx = .35, ty = .2, x = 3.5, y = 3.5, vx = 0, vy = 0;
  const cx = 320, cy = 110, R = 58;
  const set = (a, b) => { const dx = (a - cx) / R, dy = (b - cy) / R, l = Math.max(1, Math.hypot(dx, dy)); tx = dx / l; ty = dy / l; };
  p.onDrag((a, b) => { if (Math.hypot(a - cx, b - cy) > R + 30) return false; set(a, b); }, set);
  const ice = ui.slider('Friction', { min: 0, max: 10, value: 2, show: v => v === 0 ? 'none' : v > 6 ? 'high' : v > 3 ? 'medium' : 'low' });
  ui.buttons([['Hold it level', () => { tx = ty = 0; }]]);
  const read = ui.read();
  function draw() {
    p.clear(); p.box(14, 14, 208, 208, '#1b2126', 10);
    const mx = Math.round(x), my = Math.round(y);
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const on = r === my && c === mx, near = Math.hypot(c - x, r - y);
      p.box(23 + c * 24, 23 + r * 24, 18, 18, on ? '#ffb43a' : `rgba(255,170,60,${.09 + Math.max(0, .22 - near * .09)})`, 4);
    }
    p.dot(cx, cy, R, 'rgba(255,255,255,.12)', '#fff', 2); p.line([[cx, cy], [cx + tx * R, cy + ty * R]], YEL, 4); p.dot(cx + tx * R, cy + ty * R, 13, YEL, '#fff', 3);
    p.text('Tilt', cx, cy + R + 24, { align: 'center' });
  }
  p.onDraw(draw);
  ui.loop(dt => {
    const k = dt * 60, drag = Math.pow(1 - ice.value / 100, k);
    vx = (vx + tx * .035 * k) * drag; vy = (vy + ty * .035 * k) * drag; x += vx * k; y += vy * k;
    if (x < 0) { x = 0; vx *= -.6; } if (x > 7) { x = 7; vx *= -.6; } if (y < 0) { y = 0; vy *= -.6; } if (y > 7) { y = 7; vy *= -.6; }
    draw(); read(`Tilt: <b>${tx.toFixed(2)}</b> sideways, <b>${ty.toFixed(2)}</b> up and down.<br>Marble speed: <b>${(Math.hypot(vx, vy) * 60).toFixed(0)}</b> lights a second.`);
  });
  read('Drag the yellow knob to tilt the board.');
};

SIMS.boot = ui => {
  const p = ui.canvas(400, 300, { label: 'The start-up sequence, part by part' });
  const STEPS = [['psu', 'Power supply', 'gives a steady 5 volts'], ['pi5', 'Pi wakes up', 'and looks for a memory card'], ['microsd', 'Card is read', 'and Linux is copied into memory'], ['fan', 'Parts are found', 'fans, lights and camera'], ['monitor7', 'Desktop appears', 'ready for you']];
  let t = -1, card = true;
  const loop = ui.loop(dt => { if (t >= 0) t = Math.min(t + dt * .62, card ? 5 : 1.99); draw(); if (t >= (card ? 5 : 1.99)) loop.run(false); }, { button: false, start: false });
  const [sw, cd] = ui.buttons([['Switch on', () => { if (t < 0) { t = 0; loop.run(true); } else { t = -1; loop.run(false); draw(); } label(); }], ['Take the card out', () => { card = !card; t = -1; loop.run(false); draw(); label(); }]]);
  const read = ui.read();
  const label = () => { sw.textContent = t < 0 ? 'Switch on' : 'Switch off'; cd.textContent = card ? 'Take the card out' : 'Put the card back'; };
  function draw() {
    p.clear();
    STEPS.forEach(([a, name, what], i) => {
      const y = 8 + i * 58, on = t >= i && !(i === 2 && !card), part = clamp(t - i, 0, 1);
      p.box(10, y, 380, 50, on ? PALE : 'rgba(255,255,255,.14)', 9);
      p.art(a, 18, y + 4, 60, 42, on ? 1 : .35);
      p.text(name, 92, y + 17, { weight: 600, fill: on ? INK : '#fff' }); p.text(i === 2 && !card ? 'missing' : what, 92, y + 36, { size: 14, fill: on ? '#3c4c59' : 'rgba(255,255,255,.8)' });
      if (on && part < 1) p.box(10, y + 46, 380 * part, 4, '#e8412f', 2);
    });
    read(t < 0 ? 'Everything is off.' : !card && t >= 1.9 ? 'The Pi woke up, but it has nothing to run. Without a card it knows how to look for one and little else.' : t >= 5 ? 'Done. A real Pi 5 takes about 20 to 30 seconds.' : `Now: <b>${STEPS[Math.min(4, Math.floor(t))][1]}</b>.`);
  }
  ui.pictures(STEPS.map(s => s[0]), draw); p.onDraw(draw);
};

SIMS.echo = ui => {
  const p = ui.canvas(400, 230, { grab: true, label: 'A distance sensor, a sound chirp and a hand' });
  const NOTES = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880], NAMES = ['C', 'D', 'E', 'G', 'A', 'C', 'D', 'E', 'G', 'A'];
  let cm = 24, wave = 0, osc = null, vol = null;
  const X = v => 84 + v * 5.2;
  const set = x => { cm = clamp((x - 84) / 5.2, 4, 58); draw(); };
  p.onDrag(x => set(x), x => set(x));
  const dist = ui.slider('Hand distance', { min: 4, max: 58, value: 24, show: v => v + ' cm' }, v => { cm = v; draw(); });
  const [snd] = ui.buttons([['Turn sound on', () => {
    if (osc) { osc.stop(); osc = null; snd.textContent = 'Turn sound on'; return; }
    const a = ui.sound(); if (!a) return;
    osc = a.createOscillator(); vol = a.createGain(); osc.type = 'square'; vol.gain.value = 0; osc.connect(vol).connect(a.destination); osc.start(); snd.textContent = 'Turn sound off'; draw();
  }]]);
  ui.onStop(() => osc?.stop());
  const read = ui.read();
  const step = () => cm >= 5 && cm <= 45 ? clamp(Math.floor((cm - 5) / 40 * 10), 0, 9) : -1;
  function draw() {
    p.clear(); dist.value = Math.round(cm);
    const n = step(), hx = X(cm), there = wave < .5, w = there ? wave * 2 : 2 - wave * 2, wx = mix(78, hx - 10, w);
    p.art('ultrasonic', 0, 50, 78, 80);
    for (let i = 0; i < 3; i++) { const r = 10 + i * 7; p.g.beginPath(); p.g.strokeStyle = there ? YEL : CYAN; p.g.globalAlpha = 1 - i * .28; p.g.lineWidth = 4; there ? p.g.arc(wx - r, 88, r + 6, -.8, .8) : p.g.arc(wx + r, 88, r + 6, Math.PI - .8, Math.PI + .8); p.g.stroke(); } p.g.globalAlpha = 1;
    p.box(hx, 66, 20, 48, '#d99a6c', 8); for (let i = 0; i < 4; i++) p.box(hx + 1 + i * 4.8, 40, 4.2, 34, '#d99a6c', 2); p.box(hx - 7, 74, 12, 7, '#d99a6c', 3);
    p.line([[78, 136], [hx, 136]], '#fff', 2, [5, 6]); p.text(`${Math.round(cm)} cm`, (78 + hx) / 2, 152, { align: 'center' });
    for (let i = 0; i < 10; i++) { p.box(20 + i * 36, 180, 32, 38, i === n ? YEL : PALE, 4); p.text(NAMES[i], 36 + i * 36, 200, { align: 'center', fill: INK, weight: 600 }); }
    if (osc) { const a = ui.sound(); vol.gain.setTargetAtTime(n < 0 ? 0 : .05, a.currentTime, .02); if (n >= 0) osc.frequency.setTargetAtTime(NOTES[n], a.currentTime, .01); }
    read(`The trip out and back takes <b>${Math.round(cm * 2 / .0343)}</b> millionths of a second. ${n < 0 ? 'The hand is out of range, so there is no note.' : `That picks <b>${NAMES[n]}</b> (${NOTES[n]} wobbles a second).`}`);
  }
  ui.pictures(['ultrasonic'], draw); p.onDraw(draw);
  ui.loop(dt => { wave = (wave + dt * 26 / Math.max(12, cm)) % 1; draw(); });
};

SIMS.safe = ui => {
  const p = ui.canvas(400, 270, { label: 'A safe dial with two switch traces' });
  let secret, found, dial = 0, trace = [], msg = '', flash = 0;
  const fresh = () => { secret = [0, 0, 0].map(() => Math.floor(Math.random() * 20)); found = 0; msg = 'The first number is waiting.'; };
  fresh();
  const turn = d => {
    dial = (dial + d + 20) % 20; const warm = found < 3 && dial === secret[found];
    trace.push(...(d > 0 ? [[1, 0], [1, 1], [0, 1], [0, 0]] : [[0, 1], [1, 1], [1, 0], [0, 0]])); trace = trace.slice(-36);
    ui.beep(warm ? 500 : 1500, .03); msg = warm ? 'That tick sounded lower.' : ''; flash = warm ? 1 : 0; draw();
  };
  const press = () => {
    if (found === 3) { fresh(); draw(); return; }
    if (dial === secret[found]) { found++; ui.beep(1000 + found * 300, .15); msg = found === 3 ? 'Open! Press again for a new safe.' : 'Yes. Now the next number.'; } else { found = 0; ui.beep(150, .4); msg = 'Wrong number. It starts over.'; }
    flash = 0; draw();
  };
  ui.buttons([['Turn left', () => turn(-1)], ['Turn right', () => turn(1)], ['Press the knob', press]]);
  const read = ui.read();
  ui.key(k => k === 'ArrowLeft' ? (turn(-1), true) : k === 'ArrowRight' ? (turn(1), true) : false);
  function draw() {
    p.clear(); p.box(10, 10, 220, 220, '#59646e', 14, '#39434b', 5); p.dot(120, 120, 92, '#2a3239');
    for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 - 1.571; p.line([[120 + Math.cos(a) * 84, 120 + Math.sin(a) * 84], [120 + Math.cos(a) * 90, 120 + Math.sin(a) * 90]], '#fff', 2); if (i % 5 === 0) p.text(String(i), 120 + Math.cos(a) * 70, 120 + Math.sin(a) * 70, { align: 'center', size: 16 }); }
    const a = dial / 20 * 6.283 - 1.571; p.dot(120, 120, 52, '#d3dae0'); p.dot(120, 120, 42, '#e9edf0'); p.line([[120 + Math.cos(a) * 26, 120 + Math.sin(a) * 26], [120 + Math.cos(a) * 48, 120 + Math.sin(a) * 48]], '#d63a2c', 6); p.text(String(dial), 120, 120, { align: 'center', size: 26, fill: INK, weight: 600 });
    [['#35b36a', found === 3], [YEL, flash], ['#e5402f', found < 3]].forEach(([c, on], i) => p.dot(268 + i * 44, 30, 13, on ? c : 'rgba(0,0,0,.35)', '#fff', 2));
    [0, 1].forEach(s => { const y = 96 + s * 62; p.text(s ? 'B' : 'A', 246, y, { weight: 600 }); const pts = []; trace.forEach((v, i) => { const x = 268 + i * 3.4, yy = y + 14 - v[s] * 28; if (i) pts.push([x, pts[pts.length - 1][1]]); pts.push([x, yy]); }); if (pts.length) p.line(pts, s ? CYAN : YEL, 3); else p.line([[268, y + 14], [390, y + 14]], s ? CYAN : YEL, 3); });
    for (let i = 0; i < 3; i++) { p.box(258 + i * 44, 194, 36, 36, i < found ? '#35b36a' : 'rgba(0,0,0,.35)', 6, '#fff', 2); p.text(i < found ? String(secret[i]) : '?', 276 + i * 44, 213, { align: 'center', weight: 600 }); }
    p.text('Whichever switch moves first gives the direction.', 200, 253, { align: 'center', size: 15 });
    read(`<b>${found}</b> of 3 cracked. ${msg}`);
  }
  p.onDraw(draw);
};

SIMS.snake = ui => {
  const N = 16, S = 24, p = ui.canvas(400, 400, { label: 'LED Snake on a 16 by 16 panel' });
  let snake, dir, next, food, score = 0, best = 0, dead = false, string = false, wait = 0;
  const start = () => { snake = [[5, 8], [4, 8], [3, 8]]; dir = next = [1, 0]; score = 0; dead = false; place(); };
  const place = () => { do food = [Math.floor(Math.random() * N), Math.floor(Math.random() * N)]; while (snake.some(s => s[0] === food[0] && s[1] === food[1])); };
  start();
  const go = (x, y) => { if (dead) start(); if (x !== -dir[0] || y !== -dir[1]) next = [x, y]; if (!loop.on) { loop.run(true); play.textContent = 'Pause'; } };
  const pad = ui.el('div', { className: 'pad-grid' });
  [null, ['Up', 0, -1, 'M10 3l7 10H3z'], null, ['Left', -1, 0, 'M3 10l10-7v14z'], ['Down', 0, 1, 'M10 17l7-10H3z'], ['Right', 1, 0, 'M17 10L7 3v14z']].forEach(b => {
    if (!b) return pad.append(ui.el('span'));
    const k = ui.el('button', { type: 'button', innerHTML: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${b[3]}" fill="currentColor"/></svg>` }); k.setAttribute('aria-label', b[0]); k.addEventListener('click', () => go(b[1], b[2])); pad.append(k);
  });
  const [play, str] = ui.buttons([['Play', () => { if (dead) start(); loop.run(!loop.on); play.textContent = loop.on ? 'Pause' : 'Play'; }], ['Show the hidden string', () => { string = !string; str.setAttribute('aria-pressed', string); draw(); }, false]]);
  play.parentNode.after(pad);
  const read = ui.read();
  ui.key(k => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (!d) return false; go(...d); return true; });
  const number = (x, y) => y * N + (y % 2 ? N - 1 - x : x);
  function draw() {
    p.clear(); p.box(2, 2, 396, 396, '#15191c', 8);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const i = snake.findIndex(s => s[0] === x && s[1] === y), f = food[0] === x && food[1] === y;
      p.box(9 + x * S, 9 + y * S, S - 5, S - 5, i === 0 ? '#d6ffe2' : i > 0 ? (dead ? '#b4473a' : '#38c46d') : f ? '#ff7a2e' : '#2c3339', 4);
    }
    if (string) { const pts = []; for (let i = 0; i < 256; i++) { const y = Math.floor(i / N), x = y % 2 ? N - 1 - i % N : i % N; pts.push([18.5 + x * S, 18.5 + y * S]); } p.line(pts, 'rgba(255,199,44,.75)', 3); p.dot(18.5, 18.5, 7, RED, '#fff'); p.dot(18.5, 18.5 + 15 * S, 7, '#fff'); }
    const [hx, hy] = snake[0];
    read(`${dead ? 'Crash! Press Play. ' : ''}Score <b>${score}</b>, best <b>${best}</b>.<br>The head is at column ${hx + 1}, row ${hy + 1}. On the string, that is light number <b>${number(hx, hy)}</b>.`);
  }
  const loop = ui.loop(dt => {
    wait += dt; if (wait < Math.max(.075, .17 - score * .004)) return; wait = 0; dir = next;
    const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= N || h[1] >= N || snake.slice(0, -1).some(s => s[0] === h[0] && s[1] === h[1])) { dead = true; best = Math.max(best, score); loop.run(false); play.textContent = 'Play'; return draw(); }
    snake.unshift(h); if (h[0] === food[0] && h[1] === food[1]) { score++; best = Math.max(best, score); place(); } else snake.pop(); draw();
  }, { button: false, start: false });
  p.onDraw(draw);
};

SIMS.radar = ui => {
  const p = ui.canvas(400, 228, { grab: true, label: 'A radar screen with objects to drag' });
  const cx = 200, cy = 214, R = 188, things = [{ x: 110, y: 130, w: 40, c: PINK }, { x: 256, y: 84, w: 54, c: CYAN }];
  let angle = 15, way = 1, hold = null, seen = {};
  p.onDrag((x, y) => { hold = things.find(t => Math.abs(x - t.x) < t.w / 2 + 12 && Math.abs(y - t.y) < 28); if (!hold) return false; }, (x, y) => { hold.x = clamp(x, 24, 376); hold.y = clamp(y, 20, 170); draw(); });
  const speed = ui.slider('Sweep speed', { min: 1, max: 10, value: 4 }), [show] = ui.buttons([['Hide the real objects', () => { real = !real; show.setAttribute('aria-pressed', !real); draw(); }, false]]);
  let real = true; const read = ui.read();
  const hit = deg => { const a = deg * Math.PI / 180; for (let r = 12; r < R; r += 2) { const x = cx - Math.cos(a) * r, y = cy - Math.sin(a) * r; if (things.some(t => Math.abs(x - t.x) < t.w / 2 && Math.abs(y - t.y) < 13)) return r; } return 0; };
  function draw() {
    p.clear(); p.g.save(); p.g.beginPath(); p.g.arc(cx, cy, R + 6, Math.PI, 0); p.g.closePath(); p.g.fillStyle = DARK; p.g.fill(); p.g.restore();
    for (let i = 1; i < 4; i++) { p.g.beginPath(); p.g.arc(cx, cy, R * i / 3, Math.PI, 0); p.g.strokeStyle = DIM; p.g.lineWidth = 1.5; p.g.stroke(); p.text(`${i * 20} cm`, cx + 4, cy - R * i / 3 + 12, { size: 14, fill: 'rgba(255,255,255,.8)' }); }
    if (real) things.forEach(t => p.box(t.x - t.w / 2, t.y - 13, t.w, 26, null, 5, t.c, 2.5));
    for (const [d, r] of Object.entries(seen)) if (r) { const a = d * Math.PI / 180, age = Math.abs(angle - d) / 150; p.dot(cx - Math.cos(a) * r, cy - Math.sin(a) * r, 4, `rgba(255,199,44,${1 - age * .7})`); }
    const a = angle * Math.PI / 180, r = hit(angle) || R; p.line([[cx, cy], [cx - Math.cos(a) * r, cy - Math.sin(a) * r]], '#8fe0a8', 3); p.dot(cx, cy, 9, '#8fe0a8');
    const cm = hit(angle) / R * 60; read(`Angle <b>${Math.round(angle)}°</b>. ${cm ? `Something is <b>${Math.round(cm)} cm</b> away.` : 'Nothing there.'}<br>Yellow dots are what it remembers, so they are always a little out of date.`);
  }
  p.onDraw(draw);
  ui.loop(dt => { const before = angle; angle += way * dt * speed.value * 14; if (angle > 165) { angle = 165; way = -1; } if (angle < 15) { angle = 15; way = 1; } for (let d = Math.ceil(Math.min(before, angle) / 2) * 2; d <= Math.max(before, angle); d += 2) seen[d] = hit(d); draw(); });
};

SIMS.life = ui => {
  const N = 64, C = 6, p = ui.canvas(384, 384, { grab: true, label: 'Game of Life on a 64 by 64 panel' });
  let cells = new Uint8Array(N * N), age = new Uint8Array(N * N), wait = 0, row = 0, turns = 0;
  const fill = () => { for (let i = 0; i < N * N; i++) { cells[i] = Math.random() < .24 ? 1 : 0; age[i] = 0; } turns = 0; };
  const next = () => { const n = new Uint8Array(N * N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { let c = 0; for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) if (i || j) c += cells[(y + j + N) % N * N + (x + i + N) % N]; const k = y * N + x; n[k] = c === 3 || (c === 2 && cells[k]) ? 1 : 0; age[k] = n[k] && cells[k] ? Math.min(60, age[k] + 1) : 0; } cells = n; turns++; };
  const paint = (x, y) => { const a = Math.floor(x / C), b = Math.floor(y / C); for (const [i, j] of [[0, 0], [1, 0], [0, 1]]) { const X = a + i, Y = b + j; if (X >= 0 && Y >= 0 && X < N && Y < N) { cells[Y * N + X] = 1; age[Y * N + X] = 0; } } draw(); };
  fill(); p.onDrag(paint, paint);
  const speed = ui.slider('Turns each second', { min: 1, max: 20, value: 8 });
  const scan = ui.slider('Row scan', { min: 0, max: 10, value: 10, show: v => v === 10 ? 'real speed' : v > 5 ? 'slow' : 'very slow' }, () => draw());
  ui.buttons([['Clear', () => { cells.fill(0); age.fill(0); draw(); }], ['New random world', () => { fill(); draw(); }], ['One turn', () => { next(); draw(); }]]);
  const read = ui.read();
  function draw() {
    p.clear(); p.box(0, 0, 384, 384, '#0b0e10', 4); const slow = scan.value < 10; let alive = 0;
    for (let y = 0; y < N; y++) { const lit = !slow || y % 32 === Math.floor(row) % 32; for (let x = 0; x < N; x++) { const k = y * N + x; if (cells[k]) { alive++; const h = 47 + age[k] / 60 * 180; p.g.fillStyle = `hsl(${h} 100% ${lit ? 58 : 13}%)`; } else p.g.fillStyle = lit && slow ? '#39434c' : '#1a2025'; p.g.fillRect(x * C + 1, y * C + 1, C - 1.6, C - 1.6); } }
    read(slow ? `Rows <b>${Math.floor(row) % 32 + 1}</b> and <b>${Math.floor(row) % 32 + 33}</b> are lit. All the others are dark. At full speed your eyes cannot tell.` : `<b>${alive}</b> living cells after <b>${turns}</b> turns. Yellow is new. Blue is old.`);
  }
  p.onDraw(draw);
  ui.loop(dt => { const slow = scan.value < 10; if (slow) { row += dt * (2 + scan.value ** 2 * 1.4); return draw(); } wait += dt; if (wait > 1 / speed.value) { wait = 0; next(); draw(); } });
};

SIMS.motion = ui => {
  const p = ui.canvas(400, 290, { label: 'A garden scene and the picture of what changed' }), W = 80, H = 48;
  let fox = -20, t = 0, shots = [], rest = 0, change = 0, before = null, diff = new Float32Array(W * H), wasFox = 0;
  const frame = () => { const f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let v = y > 32 ? 70 : 165; if (y < 32 && x > 56 && Math.hypot(x - 66 - Math.sin(t * 2.2 + y * .2) * 1.6, (y - 15) * .9) < 12) v = 95 + (Math.floor(x + Math.sin(t * 3) * 2) % 3) * 16; if (Math.abs(x - 66) < 2 && y > 24 && y < 38) v = 60; const dx = x - fox, dy = y - 36; if (dx > -9 && dx < 9 && dy > -4 && dy < 4 || dx >= 7 && dx < 14 && dy > -9 && dy < -1 || dx < -8 && dx > -17 && Math.abs(dy + 2) < 2.4) v = 200; f[y * W + x] = v; } return f; };
  const trig = ui.slider('Trigger (SENSITIVITY)', { min: 1, max: 20, value: 2, show: v => v }), wind = ui.slider('Wind in the leaves', { max: 10, value: 5 });
  ui.buttons([['Send the fox', () => { fox = -18; loop.run(true); }]]);
  const read = ui.read();
  function draw() {
    p.clear(); p.g.save(); p.g.beginPath(); p.g.roundRect(8, 8, 250, 150, 8); p.g.clip(); p.g.translate(8, 8); const k = 250 / W;
    p.box(0, 0, 250, 104, '#b8dcf2'); p.box(0, 100, 250, 50, '#7fa86a'); p.box(63 * k, 24 * k, 5 * k, 14 * k, '#7a5a3a'); for (let i = 0; i < 9; i++) { const a = i / 9 * 6.28; p.dot(66 * k + Math.cos(a) * 24 + Math.sin(t * 2.2 + i) * wind.value * .6, 15 * k + Math.sin(a) * 20, 17, i % 2 ? '#3f8a4c' : '#4e9c58'); }
    const fx = fox * k, fy = 36 * k; p.box(fx - 28, fy - 12, 56, 22, '#d9702a', 9); p.box(fx + 20, fy - 28, 24, 20, '#d9702a', 6); p.shape([[fx + 22, fy - 26], [fx + 25, fy - 38], [fx + 32, fy - 27]], '#d9702a'); p.shape([[fx + 34, fy - 27], [fx + 41, fy - 38], [fx + 43, fy - 26]], '#d9702a'); p.dot(fx + 38, fy - 19, 2.2, '#14202b'); p.line([[fx - 28, fy - 4], [fx - 52, fy - 12]], '#f0e2d2', 9); [-18, -6, 8, 20].forEach((q, i) => p.line([[fx + q, fy + 8], [fx + q + Math.sin(t * 9 + i * 2) * 5, fy + 21]], '#8a431b', 5)); p.g.restore();
    p.box(270, 8, 122, 76, '#000', 6); for (let i = 0; i < W * H; i++) if (diff[i] > 8) { p.g.fillStyle = `rgba(255,255,255,${Math.min(1, diff[i] / 90)})`; p.g.fillRect(271 + (i % W) * 1.5, 10 + Math.floor(i / W) * 1.5, 1.7, 1.7); } p.text('What changed', 331, 100, { align: 'center', size: 15 });
    const m = v => 272 + Math.min(1, v / 20) * 116; p.box(272, 122, 118, 14, DARK, 7); p.box(272, 122, Math.max(1, m(change) - 272), 14, change > trig.value ? RED : CYAN, 7); p.line([[m(trig.value), 116], [m(trig.value), 142]], YEL, 4);
    p.text('Saved photos', 10, 178, { size: 15 }); for (let i = 0; i < 6; i++) { const s = shots[i]; p.box(10 + i * 64, 192, 58, 42, s ? '#b8dcf2' : 'rgba(255,255,255,.14)', 4); if (s) { p.box(10 + i * 64, 220, 58, 14, '#7fa86a', [0, 0, 4, 4]); if (s.fox > -10 && s.fox < 92) p.box(14 + i * 64 + clamp(s.fox / 80, 0, 1) * 34, 212, 16, 8, '#d9702a', 3); else p.text('leaves', 39 + i * 64, 206, { align: 'center', size: 13, fill: INK }); } }
    const good = shots.filter(s => s.fox > -10 && s.fox < 92).length, bad = shots.length - good;
    p.text(`${good} with the fox, ${bad} with only leaves`, 10, 258, { size: 16 });
    read(`Change right now: <b>${change.toFixed(1)}</b>. A photo is taken above <b>${trig.value}</b>.<br>${bad > 1 ? 'Too jumpy. Raise the trigger.' : good ? 'Got it.' : 'Send the fox and see.'}`);
  }
  p.onDraw(draw);
  let acc = 0; const loop = ui.loop(dt => { t += dt * (.2 + wind.value * .22); if (fox < 100) fox += dt * 22; acc += dt; if (acc > .2) { acc = 0; const now = frame(); if (before) { let s = 0; for (let i = 0; i < now.length; i++) { diff[i] = Math.abs(now[i] - before[i]); s += diff[i]; } change = s / now.length; } before = now; rest -= .2; if (change > trig.value && rest <= 0) { shots.unshift({ fox }); shots = shots.slice(0, 6); rest = 1; } } draw(); });
};

SIMS.rfid = ui => {
  const p = ui.canvas(400, 270, { label: 'A card reader, a list and a latch' });
  const CARDS = [['Blue card', '#3f8fe0', '53 A1 0C 7E'], ['Key tag', '#f08a3c', '9B 27 D4 11'], ['Bus card', '#9a7be0', '04 6F 88 C2']];
  let allowed = [true, false, false], tap = 0, t = 1, angle = 0, verdict = '';
  ui.choose('Tap this card', CARDS.map((c, i) => [i, c[0]]), 0, i => { tap = i; t = 0; verdict = ''; loop.run(true); });
  const boxes = CARDS.map((c, i) => { const b = ui.el('input', { type: 'checkbox', checked: allowed[i] }); b.addEventListener('change', () => { allowed[i] = b.checked; draw(); }); return ui.el('label', { style: 'display:flex;gap:10px;align-items:center;min-height:40px' }, b, `${c[0]} is on the list`); });
  const group = ui.el('div', { style: 'margin-bottom:12px' }, ...boxes); const [again] = ui.buttons([['Tap it again', () => { t = 0; loop.run(true); }]]); again.parentNode.before(group);
  const read = ui.read();
  function draw() {
    p.clear(); const [, color, id] = CARDS[tap], near = clamp(t / .8, 0, 1), y = mix(16, 74, near), talking = t > .8 && t < 2;
    p.art('rc522', 18, 90, 120, 120); if (talking) for (let i = 0; i < 3; i++) p.dot(78, 142, 20 + ((t * 40 + i * 16) % 48), null, YEL, 2.5);
    p.box(32, y, 92, 56, color, 7, '#fff', 2); p.dot(78, y + 28, 12, null, 'rgba(255,255,255,.9)', 2.5); p.text(CARDS[tap][0], 78, 232, { align: 'center', size: 15 });
    p.box(160, 18, 226, 132, PALE, 8); p.text('Cards on the list', 174, 38, { fill: INK, weight: 600 });
    CARDS.forEach((c, i) => { const yy = 64 + i * 30, hit = t > 1.4 && i === tap && allowed[i]; if (hit) p.box(168, yy - 13, 210, 26, '#ffe08a', 5); p.dot(182, yy, 6, allowed[i] ? c[1] : '#c2cad1'); p.text(allowed[i] ? c[2] : 'empty', 198, yy, { fill: allowed[i] ? INK : '#5b6872', size: 15, mono: allowed[i] }); });
    p.box(160, 164, 226, 90, 'rgba(0,0,0,.25)', 8); p.box(286, 188, 84, 54, '#b98a57', 4); p.box(278, 178, 100, 12, '#cda371', 3); p.g.save(); p.g.translate(250, 214); p.box(-20, -8, 40, 34, '#2d7ac7', 4); p.dot(0, -8, 9, '#fff'); p.g.rotate((90 - angle) * Math.PI / 180); p.box(-4, -36, 8, 36, '#fff', 3); p.g.restore();
    p.text(verdict || 'Waiting', 172, 186, { size: 15, fill: verdict === 'Open' ? '#a6f0bd' : verdict ? '#ffc4bb' : '#fff' });
    read(t > .8 ? `The card said its number: <b>${id}</b>. ${t > 1.4 ? allowed[tap] ? 'It is on the list, so the latch turns.' : 'It is not on the list, so nothing moves.' : ''}` : 'The card has no battery. The reader’s magnetic field powers it.');
  }
  ui.pictures(['rc522'], draw); p.onDraw(draw);
  const loop = ui.loop(dt => { t += dt; const ok = t > 1.4 && allowed[tap]; if (t > 1.4) verdict = ok ? 'Open' : 'Stay shut'; angle += ((ok && t < 4 ? 90 : 0) - angle) * Math.min(1, dt * 7); draw(); if (t > 5) { verdict = ''; draw(); loop.run(false); } }, { button: false, start: false });
};

SIMS.lamp = ui => {
  const p = ui.canvas(400, 260, { label: 'A person, a sensor, a Pi, a router and a lamp' });
  let x = -30, sit = false, still = false, msgs = [], left = 0, on = false;
  const stay = ui.slider('Stay on for', { min: 2, max: 12, value: 5, show: v => v + ' s' });
  ui.buttons([['Walk past', () => { x = -30; sit = still = false; loop.run(true); }], ['Walk in and sit still', () => { x = -30; sit = true; still = false; loop.run(true); }]]);
  const read = ui.read(), spots = [[92, 196], [186, 196], [270, 196], [352, 196]];
  const send = v => msgs.push({ at: 0, v });
  function draw() {
    p.clear(); p.box(8, 8, 384, 142, on ? '#dfc083' : '#26374a', 8); p.box(8, 138, 384, 12, on ? '#b58d5a' : '#40362d', [0, 0, 8, 8]);
    if (on) { const s = p.g.createRadialGradient(338, 74, 6, 338, 74, 130); s.addColorStop(0, 'rgba(255,214,110,.95)'); s.addColorStop(1, 'rgba(255,214,110,0)'); p.g.save(); p.g.beginPath(); p.g.rect(8, 8, 384, 142); p.g.clip(); p.dot(338, 74, 130, s); p.g.restore(); }
    p.art('lamp', 306, 56, 66, 88); p.shape([[30, 22], [150, 138], [22, 138]], 'rgba(111,220,240,.16)'); p.box(18, 14, 22, 14, '#fff', 4);
    const bob = still ? 0 : Math.sin(x * .25) * 2; p.dot(x, 78 + bob, 12, '#b97a50'); p.box(x - 11, 91 + bob, 22, still ? 34 : 28, '#7a4fa3', 8); if (still) { p.box(x - 20, 120, 40, 18, '#8d99a4', 4); } else { const s = Math.sin(x * .2) * 9; p.line([[x, 116], [x - s, 138]], INK, 6); p.line([[x, 116], [x + s, 138]], INK, 6); }
    p.line([[92, 196], [352, 196]], 'rgba(255,255,255,.5)', 2, [3, 7]);
    [['pir', 'Sensor'], ['pi4', 'Pi'], ['router', 'Wi-Fi'], ['kasa', 'Plug']].forEach(([a, n], i) => { const [sx, sy] = spots[i]; p.box(sx - 36, sy - 32, 72, 56, PALE, 8); p.art(a, sx - 30, sy - 28, 60, 48); p.text(n, sx, sy + 42, { align: 'center' }); });
    msgs.forEach(m => { const i = Math.min(2, Math.floor(m.at)), f = m.at - i; p.dot(mix(spots[i][0], spots[i + 1][0], f), 196, 9, m.v ? YEL : '#fff', INK, 2); });
    read(on ? `The lamp is on. ${left > 0 ? `No movement for a while turns it off in <b>${Math.ceil(left)}</b> s.` : ''}${still ? '<br>The person is there but not moving, so the sensor thinks the room is empty.' : ''}` : still ? 'The lamp went off, and someone is still sitting there. This sensor only notices warm things that <b>move</b>.' : 'The lamp is off. The sensor is watching for warm things that move.');
  }
  ui.pictures(['pir', 'pi4', 'router', 'kasa', 'lamp'], draw); p.onDraw(draw);
  let sent = false; const loop = ui.loop(dt => {
    if (!still && x < 440) x += dt * 62; if (sit && x > 92) still = true; const moving = !still && x > 24 && x < 146;
    if (moving) { left = stay.value; if (!sent) { send(true); sent = true; } } else if (left > 0) { left -= dt; if (left <= 0 && sent) { send(false); sent = false; } }
    msgs = msgs.filter(m => { m.at += dt * 2.2; if (m.at >= 3) { on = m.v; return false; } return true; }); draw();
  });
};

SIMS.eink = ui => {
  const p = ui.canvas(400, 260, { grab: true, label: 'A row of e-paper capsules' }), n = 8, w = 47;
  let want = [1, 0, 0, 1, 1, 0, 1, 0], now = want.map(Number), power = true;
  const dots = want.map(() => Array.from({ length: 24 }, () => [Math.random(), Math.random()]));
  p.onDrag(x => { const i = clamp(Math.floor((x - 12) / w), 0, n - 1); if (power) { want[i] = 1 - want[i]; loop.run(true); } else note = 'Nothing happened. Moving the specks takes power.'; draw(); });
  let note = '';
  const [plug] = ui.buttons([['Unplug the power', () => { power = !power; plug.textContent = power ? 'Unplug the power' : 'Plug it back in'; note = power ? '' : 'The power is gone, and the picture is still there.'; draw(); }], ['Flip them all', () => { if (power) { want = want.map(v => 1 - v); loop.run(true); } else { note = 'It needs power to change.'; draw(); } }]]);
  const read = ui.read();
  function draw() {
    p.clear(); p.text('What you see from above', 12, 18);
    for (let i = 0; i < n; i++) { const v = now[i], g = Math.round(mix(236, 26, v)); p.box(12 + i * w, 34, w - 1, 34, `rgb(${g},${g},${g - 4})`); }
    p.text('Inside, from the side', 12, 92);
    p.box(12, 106, n * w - 1, 6, 'rgba(255,255,255,.75)', 3); p.box(12, 220, n * w - 1, 6, power ? '#dcb450' : '#59646e', 3);
    for (let i = 0; i < n; i++) { const cx = 12 + i * w + w / 2; p.g.beginPath(); p.g.ellipse(cx, 166, w / 2 - 2, 50, 0, 0, 7); p.g.fillStyle = '#c4dcea'; p.g.fill();
      dots[i].forEach(([a, b], j) => { const black = j % 2, up = black ? now[i] : 1 - now[i], y = 166 + mix(33, -33, up) + (b - .5) * 24, half = Math.sqrt(Math.max(0, 1 - ((y - 166) / 50) ** 2)) * (w / 2 - 6); p.dot(cx + (a - .5) * 2 * half, y, 3.6, black ? '#14181c' : '#fff', black ? null : '#8fa3b2', 1); });
      if (power) p.text(want[i] ? '+' : '−', cx, 240, { align: 'center', weight: 600, size: 18, fill: want[i] ? '#ffb1a6' : '#a9e6f5' }); }
    read(note || 'Tap a capsule. The plate below pushes one color up and pulls the other down.');
  }
  p.onDraw(draw);
  const loop = ui.loop(dt => { let busy = false; now = now.map((v, i) => { const d = want[i] - v; if (Math.abs(d) > .005) busy = true; return Math.abs(d) < .005 ? want[i] : v + Math.sign(d) * Math.min(Math.abs(d), dt * 1.5); }); note = ''; draw(); if (!busy) loop.run(false); }, { button: false, start: false });
};

// A small picture made of numbers, used by two simulations. Returns [red, green, blue] at a spot.
const SCENES = {
  hills(x, y) { const sun = Math.hypot(x - .76, y - .24); if (sun < .11) return [255, 224, 110]; const h1 = .62 + Math.sin(x * 5) * .08, h2 = .78 + Math.sin(x * 7 + 2) * .06; if (y > h2) return [46 + y * 30, 120 + x * 40, 58]; if (y > h1) return [96, 108 + x * 40, 150]; return [130 + y * 150, 176 + y * 80, 236]; },
  apple(x, y) { const d = Math.hypot((x - .5) * 1.5, y - .56); if (x > .49 && x < .53 && y > .17 && y < .32) return [110, 70, 40]; if (Math.hypot((x - .64) * 1.5, (y - .24) * 2.2) < .16) return [70, 150, 60]; if (d < .3) { const s = clamp(1.14 - Math.hypot((x - .42) * 1.5, y - .44) * .75, .8, 1.06); return [clamp(240 * s, 0, 255), 46 * s, 44 * s]; } return y > .9 ? [170, 130, 86] : [58, 190, 80]; },
  cat(x, y) { const d = Math.hypot((x - .5) * 1.5, (y - .58) * 1.12), ear = s => { const ex = (x - .5) * s; return ex > .07 && ex < .2 && y > .16 && y < .4 && y > .16 + Math.abs(ex - .15) * 2.4; }; for (const s of [-1, 1]) { const e = Math.hypot((x - .5 - s * .095) * 1.5, (y - .52)); if (e < .022) return [16, 20, 20]; if (e < .06) return [126, 200, 90]; } if (Math.hypot((x - .5) * 1.5, (y - .655) * 1.5) < .035) return [240, 130, 140]; if (d < .33 || ear(1) || ear(-1)) { const stripe = Math.sin(x * 60 + Math.sin(y * 8) * 2) > .55 && (y < .42 || Math.abs(x - .5) > .14); return stripe ? [150, 86, 36] : [232 - y * 40, 152 - y * 20, 78]; } return [24 + x * 30, 40, 92]; }
};
const bright = ([r, g, b], w = [.299, .587, .114]) => r * w[0] + g * w[1] + b * w[2];
function squeeze(gray, W, H, levels, dots) {
  const v = Float32Array.from(gray), out = new Uint8ClampedArray(W * H), top = levels - 1;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, q = clamp(Math.round(v[i] / 255 * top), 0, top) * 255 / top, e = v[i] - q; out[i] = q; if (dots) { if (x + 1 < W) v[i + 1] += e * 7 / 16; if (y + 1 < H) { if (x) v[i + W - 1] += e * 3 / 16; v[i + W] += e * 5 / 16; if (x + 1 < W) v[i + W + 1] += e / 16; } } }
  return out;
}

SIMS.dither = ui => {
  const W = 192, H = 144, p = ui.canvas(384, 288, { label: 'A gray picture made with only black and white dots' });
  let mode = 'dots', scene = 'cat'; const c = ui.el('canvas', { width: W, height: H }), g = c.getContext('2d');
  ui.choose('Method', [['gray', 'Real grays'], ['cut', 'Cut-off'], ['dots', 'Scattered dots']], mode, v => { mode = v; draw(); });
  ui.choose('Picture', [['cat', 'Cat'], ['apple', 'Apple'], ['hills', 'Hills']], scene, v => { scene = v; draw(); });
  const cut = ui.slider('Brightness', { min: -80, max: 80, value: 0, show: v => (v > 0 ? '+' : '') + v }, draw), read = ui.read();
  function draw() {
    const gray = new Float32Array(W * H); for (let i = 0; i < W * H; i++) gray[i] = clamp(bright(SCENES[scene]((i % W) / W, Math.floor(i / W) / H)) + cut.value, 0, 255);
    const out = mode === 'gray' ? gray : squeeze(gray, W, H, 2, mode === 'dots'), im = g.createImageData(W, H); let black = 0;
    for (let i = 0; i < W * H; i++) { im.data.set([out[i], out[i], out[i], 255], i * 4); if (out[i] < 1) black++; } g.putImageData(im, 0, 0);
    p.clear(); p.g.imageSmoothingEnabled = false; p.g.drawImage(c, 0, 0, 384, 288);
    read({ gray: 'This is what the computer has: 256 shades. E-paper like this cannot show them.', cut: 'Every spot darker than the middle turns black. Most of the detail is gone.', dots: `Only black and white, with <b>${Math.round(black / W / H * 100)}%</b> black dots. Step back, and your eyes mix them into gray.` }[mode]);
  }
  p.onDraw(draw);
};
