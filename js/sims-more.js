// More simulations: words, photos, robots, messages and the dream builds.
function wrapText(p, words, width, size, weight = 600) {
  p.g.font = `${weight} ${size}px Lexend, "Trebuchet MS", sans-serif`;
  const rows = [[]]; let used = 0;
  words.forEach((w, i) => { const wide = p.g.measureText(w + ' ').width; if (used + wide - size * .25 > width && rows.at(-1).length) { rows.push([]); used = 0; } rows.at(-1).push({ w, x: used, i }); used += wide; });
  return rows;
}

SIMS.hear = ui => {
  const p = ui.canvas(400, 270, { label: 'Sound turning into words' });
  const TALK = {
    ice: { name: 'Dessert', long: 3.4, steps: [[.4, 'I'], [.9, 'I scream'], [1.5, 'Ice cream is'], [2.1, 'Ice cream is in the'], [2.8, 'Ice cream is in the freezer']], end: 'Ice cream is in the freezer.', why: '“I scream” and “ice cream” sound the same. The word “is” settled it.' },
    dog: { name: 'Dog trouble', long: 4, steps: [[.4, 'There'], [.9, 'There dog'], [1.4, 'Their dog ate'], [1.9, 'Their dog ate the flour'], [3.2, 'Their dog ate the flower in the pot']], end: 'Their dog ate the flower in the pot.', why: 'It fixed “there” when it heard “dog”, and “flour” when it heard “pot”.' },
    name: { name: 'A name', long: 3, steps: [[.4, 'Can you'], [.9, 'Can you call'], [1.5, 'Can you call she'], [2.1, 'Can you call she von']], end: 'Can you call she von?', why: '“Siobhan” is said “shuh-VAWN”. It has rarely met that name, so it writes words it knows.', steps2: [[.4, 'Can you'], [.9, 'Can you call'], [1.5, 'Can you call Sean'], [2.1, 'Can you call Siobhan']], end2: 'Can you call Siobhan?', why2: 'Your list told it to expect Siobhan, and that tipped the balance.' }
  };
  const BRAIN = { tiny: [.24, 12], small: [.53, 8], medium: [.8, 7] };
  let pick = 'ice', t = 99, list = false, brain = 'small';
  ui.choose('Someone says', Object.entries(TALK).map(([k, v]) => [k, v.name]), pick, v => { pick = v; t = 0; loop.run(true); });
  ui.choose('Brain size', [['tiny', 'Tiny'], ['small', 'Small'], ['medium', 'Medium']], brain, v => { brain = v; draw(); });
  ui.buttons([['Play it', () => { t = 0; loop.run(true); }], ['Use the names list', b => { list = !list; b.setAttribute('aria-pressed', list); if (pick === 'name') { t = 0; loop.run(true); } draw(); }, false]]);
  const read = ui.read();
  const wave = x => (Math.sin(x * 1.7) + Math.sin(x * 3.9 + 1) * .6 + Math.sin(x * .63) * .8) * (.35 + .65 * Math.abs(Math.sin(x * .19)));
  function draw() {
    const s = TALK[pick], known = list && s.steps2, steps = known ? s.steps2 : s.steps, [late, wrong] = BRAIN[brain], done = t > s.long + late + .3;
    p.clear(); p.text('Sound reaching the microphone', 10, 16, { size: 15 }); p.box(10, 30, 380, 74, DARK, 8);
    const heard = clamp(t / s.long, 0, 1) * 364; for (let x = 0; x < 364; x += 4) { const h = Math.abs(wave(x + pick.length * 40)) * 13 + 1; p.box(18 + x, 67 - h, 2.6, h * 2, x < heard ? CYAN : 'rgba(255,255,255,.18)', 1); }
    if (t < s.long) { p.line([[18 + heard, 34], [18 + heard, 100]], '#fff', 2); const lx = 18 + clamp((t - late) / s.long, 0, 1) * 364; p.line([[lx, 34], [lx, 100]], YEL, 3); p.box(lx, 96, Math.max(0, 18 + heard - lx), 5, YEL); }
    p.box(10, 118, 380, 142, '#000', 10, '#59646e', 4);
    const now = done ? (known ? s.end2 : s.end) : (steps.filter(q => t - late >= q[0]).at(-1) || [0, ''])[1];
    wrapText(p, now.split(' '), 350, 30).forEach((row, r) => row.forEach(q => p.text(q.w, 26 + q.x, 148 + r * 38, { size: 30, weight: 600, fill: done ? '#fff' : '#ffd75e' })));
    read(`${done ? (known ? s.why2 : s.why) : t < s.long ? 'White line: now. Yellow line: how far it has finished thinking.' : 'Checking the whole sentence.'}<br>This brain needs about <b>${late}</b> seconds on a Pi 5 and gets about <b>${wrong}</b> words in 100 wrong.`);
  }
  p.onDraw(draw);
  const loop = ui.loop(dt => { t += dt * .8; draw(); if (t > TALK[pick].long + 2) loop.run(false); }, { button: false, start: false });
};

SIMS.readtest = ui => {
  const p = ui.canvas(400, 290, { label: 'A person talking with captions on a necklace' });
  const WORDS = 'So we drove up to the lake on Friday, and it was pouring. Uncle Ray had packed the tent but not the poles. We looked at each other and started laughing. In the end we slept in the van with two wet dogs and a bag of chips. In the morning the sun came out, and there was a moose standing right by the picnic table. Nobody moved for ten minutes. Then one of the dogs sneezed.'.split(' ');
  let style = 'lines', n = 0, away = 0, from = 0, result = '';
  ui.choose('Caption style', [['lines', 'Still lines'], ['scroll', 'Scrolling'], ['word', 'One word']], style, v => { style = v; result = ''; draw(); });
  const speed = ui.slider('Talking speed', { min: 90, max: 210, step: 10, value: 150, show: v => v + ' words a minute' });
  ui.buttons([['Look at their face', () => { if (!loop.on) loop.run(true); away = 2.6; from = Math.floor(n); result = ''; }]]);
  const read = ui.read();
  let seen = [0, 0];
  function draw() {
    const count = Math.min(WORDS.length, Math.floor(n) + 1), look = away > 0, talk = loop?.on && n < WORDS.length ? Math.abs(Math.sin(n * 7)) * 7 : 1;
    p.clear(); p.box(120, 98, 160, 150, '#2f6fb3', [50, 50, 0, 0]); p.dot(200, 58, 44, '#c98d62'); p.g.beginPath(); p.g.arc(200, 50, 45, Math.PI * 1.02, -.02); p.g.fillStyle = '#3b2b20'; p.g.fill();
    p.dot(184, 58, 3.6, INK); p.dot(216, 58, 3.6, INK); p.g.beginPath(); p.g.ellipse(200, 80, 10, 2 + talk, 0, 0, 7); p.g.fillStyle = '#7c2c20'; p.g.fill();
    p.line([[164, 100], [120, 136]], '#d63a2c', 5); p.line([[236, 100], [280, 136]], '#d63a2c', 5);
    p.box(60, 134, 280, 146, '#000', 10, '#39434b', 5); p.g.save(); p.g.beginPath(); p.g.rect(66, 140, 268, 134); p.g.clip();
    if (style === 'lines') { const rows = wrapText(p, WORDS.slice(0, count), 252, 23), last = rows.slice(-4); seen = [last[0][0].i, count]; if (!look) last.forEach((r, i) => r.forEach(q => p.text(q.w, 74 + q.x, 160 + i * 31, { size: 23, weight: 600 }))); }
    if (style === 'scroll') { p.g.font = '600 50px Lexend, "Trebuchet MS", sans-serif'; const wide = WORDS.map(w => p.g.measureText(w + ' ').width); let end = 0; for (let i = 0; i < Math.min(WORDS.length, Math.floor(n)); i++) end += wide[i]; end += (wide[Math.floor(n)] || 0) * (n % 1); let x = 334 - end, first = count; for (let i = 0; i < WORDS.length && x < 334; i++) { if (x >= 60) first = Math.min(first, i); if (!look && x + wide[i] > 60) p.text(WORDS[i], x, 206, { size: 50, weight: 600 }); x += wide[i]; } seen = [first, count]; }
    if (style === 'word') { seen = [count - 1, count]; if (!look) p.text(WORDS[count - 1], 200, 206, { size: 42, weight: 600, align: 'center' }); }
    p.g.restore();
    if (look) { p.text('You are watching their face', 200, 206, { align: 'center', size: 16, fill: 'rgba(255,255,255,.7)' }); p.dot(200, 58, 54, null, YEL, 4); }
    read(look ? 'The talk goes on while you look away…' : result || `<b>${seen[1] - seen[0]}</b> ${seen[1] - seen[0] === 1 ? 'word is' : 'words are'} on the screen at this moment.`);
  }
  let loop; p.onDraw(draw);
  loop = ui.loop(dt => { n += dt * speed.value / 60; if (n >= WORDS.length + 6) { n = 0; from = 0; result = ''; } if (away > 0) { away -= dt; if (away <= 0) { draw(); const to = Math.min(WORDS.length, Math.floor(n) + 1), gone = to - from, left = clamp(to - Math.max(from, seen[0]), 0, gone); result = `<b>${gone}</b> words went by while you looked away. <b>${left}</b> of them ${left === 1 ? 'is' : 'are'} still there to read.`; } } draw(); });
};

SIMS.graymix = ui => {
  const W = 120, H = 90, p = ui.canvas(400, 316, { grab: true, label: 'A photo in color, in brightness and in four grays' });
  const WEIGH = { eye: [.299, .587, .114], same: [1 / 3, 1 / 3, 1 / 3], blue: [0, 0, 1] };
  let scene = 'apple', weigh = 'eye', levels = 4, dots = true, spot = [58, 56];
  const layers = [0, 1, 2].map(() => ui.el('canvas', { width: W, height: H }));
  const list = Object.keys(SCENES);
  ui.buttons([['Next photo', () => { scene = list[(list.indexOf(scene) + 1) % list.length]; draw(); }], ['Scatter the dots', b => { dots = !dots; b.setAttribute('aria-pressed', dots); draw(); }, true]]);
  ui.choose('How much each color counts', [['eye', 'Like an eye'], ['same', 'All the same'], ['blue', 'Only blue']], weigh, v => { weigh = v; draw(); });
  ui.choose('Grays on the screen', [[2, '2'], [4, '4'], [16, '16']], levels, v => { levels = v; draw(); });
  const read = ui.read();
  const pickSpot = (x, y) => { const px = clamp((x - 6) / 190 * W, 0, W - 1), py = clamp((y - 26) / 132 * H, 0, H - 1); spot = [Math.round(px), Math.round(py)]; draw(); };
  p.onDrag((x, y) => { if (x > 200 || y > 166) return false; pickSpot(x, y); }, pickSpot);
  function draw() {
    const rgb = [], gray = new Float32Array(W * H); for (let i = 0; i < W * H; i++) { rgb[i] = SCENES[scene]((i % W) / W, Math.floor(i / W) / H).map(v => clamp(v, 0, 255)); gray[i] = bright(rgb[i], WEIGH[weigh]); }
    const out = squeeze(gray, W, H, levels, dots);
    [i => rgb[i], i => [gray[i], gray[i], gray[i]], i => [out[i], out[i], out[i]]].forEach((f, k) => { const g = layers[k].getContext('2d'), im = g.createImageData(W, H); for (let i = 0; i < W * H; i++) { const c = f(i); im.data.set([c[0], c[1], c[2], 255], i * 4); } g.putImageData(im, 0, 0); });
    p.clear(); p.g.imageSmoothingEnabled = false;
    p.text('1. Color photo', 6, 13, { size: 15 }); p.text('2. Brightness only', 204, 13, { size: 15 });
    p.g.drawImage(layers[0], 6, 26, 190, 132); p.g.drawImage(layers[1], 204, 26, 190, 132);
    p.text(`3. ${levels} grays`, 6, 178, { size: 15 }); p.box(2, 190, 196, 124, '#d7d9d2', 4); p.g.drawImage(layers[2], 8, 196, 184, 112);
    const i = spot[1] * W + spot[0], [r, g, b] = rgb[i].map(Math.round), sx = 6 + spot[0] / W * 190, sy = 26 + spot[1] / H * 132; p.dot(sx, sy, 8, null, '#000', 5); p.dot(sx, sy, 8, null, '#fff', 2.5); p.dot(sx + 198, sy, 8, null, '#000', 5); p.dot(sx + 198, sy, 8, null, '#fff', 2.5);
    p.text('The dot in the ring', 210, 178, { size: 15 }); [['Red', r, '#ff6a55'], ['Green', g, '#5ad184'], ['Blue', b, '#74b4ff']].forEach(([n, v, c], k) => { const y = 200 + k * 24; p.text(n, 210, y, { size: 15 }); p.box(260, y - 7, 90, 14, 'rgba(0,0,0,.3)', 3); p.box(260, y - 7, 90 * v / 255, 14, c, 3); p.text(String(v), 394, y, { align: 'right', size: 15 }); });
    const v = Math.round(gray[i]); p.box(210, 272, 38, 32, `rgb(${v},${v},${v})`, 4, '#fff', 2); p.text(`Brightness ${v}`, 258, 288);
    read(weigh === 'same' && scene === 'apple' ? 'Look at step 2. The apple nearly vanishes, because red and green now come out the same.' : weigh === 'blue' ? 'Counting only blue makes warm things go dark. Old photo film saw the world a bit like this.' : 'Drag the ring over the photo. Green counts most, because your eyes notice it most.');
  }
  p.onDraw(draw);
};

SIMS.gait = ui => {
  const p = ui.canvas(400, 270, { label: 'A robot dog walking' }); let ph = 0, move = 'trot', far = 0;
  ui.choose('Move', [['trot', 'Trot'], ['crawl', 'One leg at a time'], ['push', 'Push-ups'], ['sit', 'Sit']], move, v => { move = v; if (!loop.on) loop.run(true); });
  const speed = ui.slider('Speed', { min: 1, max: 10, value: 5 }), read = ui.read();
  const leg = i => { // hip and knee angles, in degrees
    if (move === 'trot') { const a = ph + (i % 3 ? Math.PI : 0); return [Math.sin(a) * 24, 52 + Math.max(0, Math.cos(a)) * 34]; }
    if (move === 'crawl') { const a = (ph / 6.283 + i * .25) % 1; return a < .25 ? [mix(-20, 20, a * 4), 52 + Math.sin(a * 4 * Math.PI) * 36] : [mix(20, -20, (a - .25) / .75), 52]; }
    if (move === 'push') { const d = (Math.sin(ph) + 1) / 2; return i < 2 ? [d * 26, 52 + d * 44] : [0, 52]; }
    return i < 2 ? [-6, 30] : [44, 118];
  };
  function draw() {
    p.clear(); const G = 236, d = (Math.sin(ph) + 1) / 2, front = move === 'push' ? d * 24 : 0, back = move === 'sit' ? 40 : 0;
    p.line([[8, G], [392, G]], '#fff', 3); for (let i = 0; i < 9; i++) { const x = ((i * 48 - far * 60) % 432 + 432) % 432 - 16; p.line([[x, G + 8], [x - 10, G + 18]], 'rgba(255,255,255,.55)', 3); }
    const hipF = [262, 128 + front], hipB = [132, 128 + back], bob = move === 'trot' ? Math.abs(Math.sin(ph)) * 4 : 0;
    const drawLeg = (i, off, shade) => { const [hx, hy] = i < 2 ? hipF : hipB, [a, k] = leg(i), r = v => v * Math.PI / 180, up = r(90 + 26 + a), x1 = hx + off + Math.cos(up) * 50, y1 = hy - bob + Math.sin(up) * 50, dn = up - r(k), x2 = x1 + Math.cos(dn) * 60, y2 = Math.min(G - 4, y1 + Math.sin(dn) * 60); p.line([[hx + off, hy - bob], [x1, y1], [x2, y2]], shade, 14); p.dot(hx + off, hy - bob, 8, '#d3dae0'); p.dot(x1, y1, 6, '#d3dae0'); p.dot(x2, y2, 6, '#14181c'); return [x1, y1, hx + off, hy - bob, a, k]; };
    drawLeg(1, 18, '#2f3940'); drawLeg(3, 18, '#2f3940');
    p.g.save(); p.g.translate(197, 118 - bob + (front + back) / 2); p.g.rotate(Math.atan2(front - back, 130)); p.box(-88, -22, 176, 40, '#6b7782', 10); p.box(-50, -30, 100, 12, '#24644a', 3); for (let i = 0; i < 9; i++) p.dot(-40 + i * 10, -24, 2.6, [RED, YEL, CYAN][(i + Math.floor(ph * 2)) % 3]); p.g.restore();
    const hy = 82 - bob + front, wag = Math.sin(ph * (move === 'sit' ? 2.4 : 1)) * 14; p.line([[108, 108 + back], [82, 74 + back + wag * .2], [76 + wag, 48 + back]], '#59646e', 8);
    p.box(272, hy - 38, 66, 50, '#7d8994', 12); p.dot(296, hy - 14, 10, '#d3dae0'); p.dot(322, hy - 14, 10, '#d3dae0'); p.dot(296, hy - 14, 5, INK); p.dot(322, hy - 14, 5, INK); p.shape([[276, hy - 34], [272, hy - 56], [292, hy - 37]], '#59646e'); p.shape([[318, hy - 37], [338, hy - 56], [335, hy - 34]], '#59646e');
    drawLeg(2, -8, '#4a545d'); const [kx, ky, hx, hyy, a, k] = drawLeg(0, -8, '#4a545d');
    p.dot(hx, hyy, 14, null, YEL, 3); p.dot(kx, ky, 12, null, CYAN, 3);
    p.text(`Hip ${Math.round(a)}°`, 312, 164, { fill: YEL, weight: 600 }); p.text(`Knee ${Math.round(k)}°`, 312, 190, { fill: CYAN, weight: 600 });
    read({ trot: 'Legs work in diagonal pairs. Two feet are always down while two swing.', crawl: 'Three feet always hold it up. Slow, but it cannot tip over.', push: 'Only the front four motors change. The back legs just hold their angles.', sit: 'Back knees fold, front legs stay straight, and the tail does the rest.' }[move]);
  }
  p.onDraw(draw);
  const loop = ui.loop(dt => { ph += dt * speed.value * 1.3; if (move === 'trot') far += dt * speed.value * .3; if (move === 'crawl') far += dt * speed.value * .1; draw(); });
};

SIMS.moods = ui => {
  const p = ui.canvas(400, 330, { label: 'A robot puppy, its rules and its moods' });
  const MOOD = { resting: ['#c3ccd4', 62, 226], curious: ['#ffd75e', 62, 296], happy: [PINK, 170, 226], nervous: ['#ff8d7d', 170, 296] };
  let mood = 'resting', since = 0, stroke = 0, swap = false, t = 0;
  const dist = ui.slider('Your hand is', { min: 4, max: 100, value: 80, show: v => v + ' cm away' }, () => { if (!loop.on) loop.run(true); });
  ui.buttons([['Stroke its head', () => { stroke = 1.6; if (!loop.on) loop.run(true); }], ['Swap the first two rules', b => { swap = !swap; b.setAttribute('aria-pressed', swap); draw(); }, false]]);
  const read = ui.read();
  const rules = () => { const cm = dist.value, r = [['Being stroked?', 'happy', stroke > 0], ['Under 12 cm away?', 'nervous', cm < 12], ['Under 50 cm away?', 'curious', cm < 50], ['Quiet for 8 s?', 'resting', since > 8]]; return swap ? [r[1], r[0], r[2], r[3]] : r; };
  function draw() {
    const r = rules(), win = r.findIndex(q => q[2]), cm = dist.value; p.clear();
    const back = mood === 'nervous' ? -14 : 0, low = mood === 'resting' ? 22 : 0, wag = mood === 'happy' ? Math.sin(t * 16) * 14 : 0, tilt = mood === 'curious' ? .22 : 0;
    p.box(8, 8, 384, 180, 'rgba(0,0,0,.18)', 10); p.line([[20, 172], [380, 172]], 'rgba(255,255,255,.6)', 3);
    const X = 70 + back; [X, X + 18, X + 62, X + 80].forEach(x => p.line([[x, 126 + low], [x - 6, 150 + low / 2], [x + 2, 168]], '#3b454d', 9)); p.line([[X - 8, 112 + low], [X - 24 + wag, 84 + low]], '#59646e', 8); p.box(X - 12, 102 + low, 106, 32, '#6b7782', 9); p.box(X + 6, 96 + low, 62, 9, MOOD[mood][0], 4);
    p.g.save(); p.g.translate(X + 104, 88 + low); p.g.rotate(tilt); p.box(-28, -22, 56, 42, '#7d8994', 10); p.shape([[-26, -18], [-26, -38], [-10, -21]], '#59646e'); p.shape([[10, -21], [26, -38], [26, -18]], '#59646e'); [-11, 13].forEach(x => { if (mood === 'resting') p.line([[x - 6, 0], [x + 6, 0]], INK, 3); else { p.dot(x, 0, 8, '#e6ebef'); p.dot(x + 2, 0, mood === 'nervous' ? 2.6 : 4.4, INK); } }); p.g.restore();
    const hx = 214 + cm * 1.2; p.box(hx, 78, 34, 22, '#c98d62', 9); for (let i = 0; i < 4; i++) p.box(hx - 18, 74 + i * 7, 24, 6, '#c98d62', 3); p.box(hx + 30, 80, 60, 18, '#2f6fb3', 5); if (stroke > 0) { p.box(X + 88 + Math.sin(t * 8) * 10, 40 + low, 36, 12, '#c98d62', 5); }
    for (const [k, [c, x, y]] of Object.entries(MOOD)) { p.box(x - 52, y - 22, 100, 44, k === mood ? c : 'rgba(255,255,255,.14)', 22, k === mood ? '#fff' : null, 3); p.text(k, x - 2, y, { align: 'center', weight: 600, fill: k === mood ? INK : '#fff' }); }
    r.forEach(([q, , yes], i) => { const y = 214 + i * 30; p.box(232, y - 13, 160, 26, i === win ? YEL : 'rgba(255,255,255,.1)', 5); p.text(q, 312, y, { align: 'center', size: 15, fill: i === win ? INK : yes ? '#fff' : 'rgba(255,255,255,.75)', weight: i === win ? 600 : 500 }); });
    read(win < 0 ? `No rule matches, so it stays <b>${mood}</b>.` : `“${r[win][0]}” is the first rule that fits, so it is <b>${r[win][1]}</b>.${stroke > 0 && cm < 12 ? '<br>Two rules match right now. Only the higher one counts.' : ''}`);
  }
  p.onDraw(draw);
  const loop = ui.loop(dt => { t += dt; since += dt; stroke -= dt; const w = rules().find(q => q[2]); if (w && w[1] !== mood) { mood = w[1]; since = 0; } draw(); });
};

SIMS.agent = ui => {
  const p = ui.canvas(400, 300, { label: 'An AI helper working through a request' });
  const JOBS = {
    clear: ['A clear request', ['“Make an animal quiz with 5', 'questions. Show the score.”'], [['y', 'Read the request'], ['b', 'Writing quiz.html'], ['g', 'File saved'], ['b', 'Opening it to test'], ['g', 'Question 3 is broken'], ['b', 'Fixing question 3'], ['g', 'All 5 questions work'], ['', 'Done. Now you test it.']], 'It checked its own work and fixed a mistake. It could still have a wrong fact, so you test it too.'],
    vague: ['A vague one', ['“Make a game.”'], [['y', 'Read the request'], ['b', 'Writing game.html'], ['g', 'File saved'], ['', 'Done: a number game.']], 'Is that what you pictured? It had to guess everything you did not say.'],
    risky: ['A risky one', ['“Clean up my files.”'], [['y', 'Read the request'], ['b', 'Looking in your folders'], ['g', 'Found 214 old files'], ['ask', 'May I delete 214 files?']], 'It is waiting for a person. What do you say?']
  };
  let job = 'clear', at = 0, wait = 0, extra = [], note = '';
  const go = v => { job = v; at = 0; wait = 0; extra = []; note = ''; ask.hidden = true; loop.run(true); draw(); };
  ui.choose('Your request', Object.entries(JOBS).map(([k, v]) => [k, v[0]]), job, go);
  const [yes] = ui.buttons([['Yes, delete them', () => { extra = [['b', 'Deleting'], ['g', '214 files deleted'], ['', 'Your homework was there.']]; note = 'Always read what it wants to do. Deleting cannot be undone.'; ask.hidden = true; loop.run(true); }], ['No, show me the list', () => { extra = [['b', 'Making a list'], ['g', 'List is ready'], ['', 'You choose. Nothing lost.']]; note = 'Good call. Looking first costs a minute. Undoing can be impossible.'; ask.hidden = true; loop.run(true); }]]);
  const ask = yes.parentNode; ask.hidden = true; ui.buttons([['Play it again', () => go(job)]]); const read = ui.read();
  const COLOR = { y: YEL, b: '#5aa9ff', g: '#5fd38a', ask: '#5aa9ff', '': '#d3dae0' };
  function draw() {
    const [, words, base, end] = JOBS[job], steps = [...base, ...extra], now = steps[Math.min(at, steps.length - 1)]; p.clear();
    p.art('distiller', 4, 56, 130, 170); p.dot(69, 246, 15, COLOR[now[0]], '#fff', 3); p.g.globalAlpha = .3; p.dot(69, 246, 24, COLOR[now[0]]); p.g.globalAlpha = 1;
    p.text({ y: 'heard you', b: 'using a tool', g: 'tool finished', ask: 'needs you', '': 'finished' }[now[0]], 69, 284, { align: 'center' });
    words.forEach((w, i) => p.text(w, 144, 18 + i * 20, { size: 16, weight: 600 }));
    steps.slice(0, at + 1).slice(-7).forEach(([k, s], i, all) => { const y = 72 + i * 32, last = i === all.length - 1; p.box(144, y - 13, 250, 27, last ? PALE : 'rgba(255,255,255,.14)', 6); p.dot(160, y, 6, COLOR[k]); p.text(s, 174, y + .5, { size: 15, fill: last ? INK : '#fff' }); });
    read(at >= steps.length - 1 ? note || end : 'It decides on a step, does it, looks at the result, and decides again.');
  }
  ui.pictures(['distiller'], draw); p.onDraw(draw);
  const loop = ui.loop(dt => { const n = JOBS[job][2].length + extra.length; wait += dt; if (wait > 1.15) { wait = 0; if (at < n - 1) at++; if (at >= n - 1) { loop.run(false); if (job === 'risky' && !extra.length) ask.hidden = false; } } draw(); }, { button: false, start: !ui.calm });
};

SIMS.mqtt = ui => {
  const p = ui.canvas(400, 310, { label: 'Messages passing through a post office' });
  let mail = [], next = 0, turn = 0; const got = { square: '', phone: '', lamp: '' };
  const temp = ui.slider('Temperature', { min: 55, max: 90, value: 70, show: v => v + ' °F' }, () => { turn = 0; next = 0; if (!loop.on) loop.run(true); }), light = ui.slider('Room light', { value: 60, show: v => v + '%' }, () => { turn = 1; next = 0; if (!loop.on) loop.run(true); });
  const subs = { square: ['house/color', true, 'Light square', 'esp32matrix'], phone: ['house/#', true, 'Phone', 'phone'], lamp: ['house/light', true, 'Lamp plug', 'lamp'] };
  ui.buttons(Object.entries(subs).map(([k, v]) => [v[2], b => { v[1] = !v[1]; b.setAttribute('aria-pressed', v[1]); draw(); }, true]));
  const read = ui.read(), shade = () => { const t = temp.value; return t < 65 ? ['blue', '#5aa9ff'] : t < 73 ? ['green', '#5fd38a'] : t < 80 ? ['orange', '#ff9d3c'] : ['red', '#ff5a4a']; };
  const wants = (k, topic) => subs[k][1] && (k === 'phone' || subs[k][0] === topic), Y = { square: 52, phone: 154, lamp: 256 };
  function draw() {
    p.clear(); [['snapino', 'Sensors', 100], ['freenove', 'Home base', 226]].forEach(([a, n, y]) => { p.box(6, y - 38, 90, 76, PALE, 8); p.art(a, 12, y - 34, 78, 50); p.text(n, 51, y + 26, { align: 'center', size: 14, fill: INK }); });
    p.box(148, 104, 104, 100, PALE, 10); p.art('broker', 160, 110, 80, 62); p.text('Post office', 200, 186, { align: 'center', size: 15, fill: INK, weight: 600 });
    for (const [k, [topic, on, name, art]] of Object.entries(subs)) { const y = Y[k]; p.g.globalAlpha = on ? 1 : .4; p.box(290, y - 44, 106, 88, PALE, 8); p.art(art, 304, y - 40, 78, 46); p.text(name, 343, y + 15, { align: 'center', size: 14, fill: INK, weight: 600 }); p.text(on ? got[k] || 'waiting' : 'not listening', 343, y + 32, { align: 'center', size: 13, fill: INK }); if (k === 'square' && on && got.square) p.box(364, y - 38, 26, 26, shade()[1], 4, '#fff', 2); p.g.globalAlpha = 1; }
    for (const m of mail) { const f = clamp(m.at, 0, 1); let x, y; if (m.leg === 0) { x = mix(98, 148, f); y = mix(m.from === 'pi' ? 226 : 100, 154, f); } else { x = mix(252, 290, f); y = mix(154, Y[m.to], f); } p.box(x - 13, y - 9, 26, 18, m.c, 3, INK, 2); p.line([[x - 12, y - 8], [x, y + 2], [x + 12, y - 8]], INK, 2); }
    const m = mail.at(-1); p.text(m ? `${m.topic}: ${m.v}` : 'No mail right now', 8, 292, { mono: true, size: 15 });
    read(`The post office does not know what the messages mean. It only reads the topic and makes copies. The phone asked for <b>house/#</b>, so it gets everything.`);
  }
  ui.pictures(['snapino', 'freenove', 'broker', 'esp32matrix', 'phone', 'lamp'], draw); p.onDraw(draw);
  const loop = ui.loop(dt => {
    next -= dt; if (next <= 0) { next = 1.7; const all = [['house/temperature', temp.value, YEL, 'uno'], ['house/light', light.value, '#fff', 'uno'], ['house/color', shade()[0], shade()[1], 'pi']], [topic, v, c, from] = all[turn % 3]; mail.push({ leg: 0, at: 0, topic, v, c, from }); turn = turn % 3 === 0 ? 2 : turn % 3 === 2 ? 1 : 0; }
    for (const m of [...mail]) { m.at += dt * 1.5; if (m.at < 1) continue; mail.splice(mail.indexOf(m), 1); if (m.leg === 0) for (const k in subs) { if (wants(k, m.topic)) mail.push({ ...m, leg: 1, at: 0, to: k }); } else got[m.to] = m.to === 'lamp' ? (m.v < 30 ? 'dark: on' : 'bright: off') : String(m.v) + (m.topic.endsWith('ture') ? ' °F' : m.topic.endsWith('light') ? '% light' : ''); } draw();
  });
};

SIMS.planes = ui => {
  const p = ui.canvas(400, 270, { grab: true, label: 'Planes, hills and an antenna' });
  const ground = x => 226 + ((x - 60) / 340) ** 2 * 26 * (x > 60 ? 1 : .2) - 70 * Math.exp(-(((x - 176) / 28) ** 2)) - 34 * Math.exp(-(((x - 290) / 34) ** 2));
  const fleet = [{ x: 120, y: 44, v: 17 }, { x: 260, y: 72, v: 13 }, { x: 330, y: 152, v: 9 }, { x: 250, y: 122, v: 8 }, { x: 380, y: 100, v: 11 }]; let t = 0;
  const high = ui.slider('Antenna height', { min: 0, max: 100, value: 15, show: v => v < 20 ? 'on a table' : v < 50 ? 'upstairs window' : v < 80 ? 'attic' : 'roof' }, draw), read = ui.read();
  p.onDrag((x, y) => { if (x > 110) return false; high.value = clamp((214 - y) / 1.1, 0, 100); draw(); }, (x, y) => { high.value = clamp((214 - y) / 1.1, 0, 100); draw(); });
  function draw() {
    p.clear(); p.box(0, 0, 400, 270, '#0d2c4d', 8); const tip = [54, 214 - high.value * 1.1]; let heard = 0;
    fleet.forEach(f => { let clear = true; for (let i = 1; i < 50; i++) { const s = i / 50, x = mix(tip[0], f.x, s), y = mix(tip[1], f.y, s); if (y > ground(x)) { clear = false; break; } } f.ok = clear; if (clear) { heard++; const s = (t * .9 + f.x * .01) % 1; p.line([[f.x, f.y], tip], 'rgba(255,199,44,.35)', 2); p.dot(mix(f.x, tip[0], s), mix(f.y, tip[1], s), 4, YEL); } });
    const pts = [[0, 270]]; for (let x = 0; x <= 400; x += 5) pts.push([x, ground(x)]); pts.push([400, 270]); p.shape(pts, '#3f7a52');
    fleet.forEach(f => p.art('plane', f.x - 24, f.y - 17, 48, 34, f.ok ? 1 : .35));
    p.box(18, 190, 40, 38, PALE, 2); p.shape([[12, 192], [38, 170], [64, 192]], '#b7493a'); p.line([[54, 226], tip], '#d3dae0', 3); p.line([[46, tip[1] - 12], tip, [62, tip[1] - 12]], YEL, 4);
    read(`You can hear <b>${heard}</b> of ${fleet.length} planes. ${heard < fleet.length ? 'Hills are in the way of the faded ones.' : 'Nothing is in the way now.'}`);
  }
  ui.pictures(['plane'], draw); p.onDraw(draw);
  ui.loop(dt => { t += dt; fleet.forEach(f => { f.x += f.v * dt; if (f.x > 420) f.x = 96; }); draw(); });
};

SIMS.birds = ui => {
  const p = ui.canvas(400, 280, { label: 'A picture of a bird song' });
  // Each song is a list of notes: start, end, first pitch, last pitch (in thousands of wobbles a second)
  const SONG = {
    chickadee: ['Chickadee', [[.3, .75, 4.1, 4], [.85, 1.35, 3.5, 3.4], [2, 2.45, 4.1, 4], [2.55, 3.05, 3.5, 3.4]], 'Two clear notes, the second one lower.'],
    robin: ['Robin', [[.1, .3, 2.2, 3.2], [.34, .55, 3.1, 2.3], [.6, .82, 2.3, 3], [1.1, 1.3, 2.9, 2], [1.35, 1.55, 2.1, 3.1], [1.6, 1.8, 3.2, 2.6], [2.1, 2.35, 2.2, 3], [2.4, 2.6, 3, 2.2], [2.65, 2.9, 2.4, 3.3]], 'Short phrases that go up and down, as if asking and answering.'],
    owl: ['Owl', [[.2, .5, .42, .4], [.7, .8, .4, .4], [.86, .98, .4, .4], [1.3, 1.7, .4, .36], [2.1, 2.5, .4, .36]], 'Deep, slow hoots, right at the bottom.'],
    crow: ['Crow', [[.3, .65, 1.5, 1.2], [1, 1.35, 1.5, 1.2], [1.7, 2.05, 1.5, 1.2]], 'Rough, noisy caws that smear across many pitches.']
  };
  let who = 'chickadee', t = 3.2; const wind0 = Array.from({ length: 420 }, () => [Math.random(), Math.random() ** 1.7, Math.random()]);
  ui.choose('Bird', Object.entries(SONG).map(([k, v]) => [k, v[0]]), who, v => { who = v; t = 0; loop.run(true); });
  const wind = ui.slider('Wind', { max: 10, value: 1 }, draw);
  ui.buttons([['Draw it again', () => { t = 0; loop.run(true); }], ['Play the sound', () => {
    const a = ui.sound(); if (!a) return; for (const [s, e, f0, f1] of SONG[who][1]) for (const h of who === 'crow' ? [.7, 1, 1.4, 1.9] : [1]) { const o = a.createOscillator(), v = a.createGain(), n = a.currentTime + .05; o.type = who === 'crow' ? 'sawtooth' : 'sine'; o.frequency.setValueAtTime(f0 * h * 1000, n + s); o.frequency.linearRampToValueAtTime(f1 * h * 1000, n + e); v.gain.setValueAtTime(.0001, n + s); v.gain.linearRampToValueAtTime(who === 'crow' ? .02 : who === 'owl' ? .16 : .06, n + s + .03); v.gain.linearRampToValueAtTime(.0001, n + e); o.connect(v).connect(a.destination); o.start(n + s); o.stop(n + e + .02); }
    t = 0; loop.run(true);
  }]]);
  const read = ui.read(), Y = f => 172 - f / 5 * 160, X = s => 44 + s / 3.2 * 346;
  function draw() {
    p.clear(); p.box(44, 8, 346, 168, '#0b1420', 4); [1, 2, 3, 4].forEach(f => { p.line([[44, Y(f)], [390, Y(f)]], 'rgba(255,255,255,.12)', 1); p.text(String(f), 36, Y(f), { align: 'right', size: 15 }); }); p.text('time', 217, 188, { align: 'center', size: 14 }); p.g.save(); p.g.translate(12, 92); p.g.rotate(-Math.PI / 2); p.text('pitch', 0, 0, { align: 'center', size: 14 }); p.g.restore();
    const lim = X(Math.min(t, 3.2)); wind0.slice(0, wind.value * 42).forEach(([a, b, c]) => { const x = 46 + a * 340; if (x < lim) p.box(x, 172 - b * 110, 5, 3, `rgba(150,200,235,${.25 + c * .5})`, 1); });
    for (const [s, e, f0, f1] of SONG[who][1]) if (t > s) { const q = Math.min(1, (t - s) / (e - s)), x1 = X(s + (e - s) * q); if (who === 'crow') for (let h = 0; h < 7; h++) p.line([[X(s), Y(.8 + h * .32)], [(X(s) + x1) / 2, Y(.95 + h * .33)], [x1, Y(.75 + h * .3)]], `rgba(255,199,44,${.85 - h * .09})`, 3.4); else p.line([[X(s), Y(f0)], [x1, Y(mix(f0, f1, q))]], YEL, 6); }
    if (t < 3.2) p.line([[lim, 8], [lim, 176]], '#fff', 2);
    const heard = clamp(t / 2.4, 0, 1), sure = heard * clamp(.96 - wind.value * (who === 'owl' ? .075 : who === 'crow' ? .05 : .045), .1, 1), others = Object.keys(SONG).filter(k => k !== who);
    [[SONG[who][0], sure], [SONG[others[0]][0], (1 - sure) * .4], [SONG[others[1]][0], (1 - sure) * .25]].forEach(([n, v], i) => { const y = 212 + i * 25; p.text(n, 104, y, { align: 'right' }); p.box(114, y - 8, 226, 16, 'rgba(0,0,0,.28)', 4); p.box(114, y - 8, Math.max(3, 226 * v), 16, i ? '#9fb1c1' : CYAN, 4); p.text(Math.round(v * 100) + '%', 390, y, { align: 'right' }); });
    read(`${SONG[who][2]}${wind.value > 6 ? ' The wind is hiding it, so the program is less sure.' : ''}`);
  }
  p.onDraw(draw); const loop = ui.loop(dt => { t += dt; draw(); if (t > 3.4) loop.run(false); }, { button: false, start: false });
};

SIMS.bigwall = ui => {
  const p = ui.canvas(400, 260, { label: 'Four panels in a row that fold into a square' }); let fold = 0, want = 0, map = false; const T = 48;
  const tile = (w, h, fn) => { const c = ui.el('canvas', { width: w, height: h }); fn(c.getContext('2d')); return c; };
  const wide = tile(T * 4, T, g => { g.fillStyle = '#0c1013'; g.fillRect(0, 0, T * 4, T); g.font = '700 30px Lexend, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; 'WALL'.split('').forEach((ch, i) => { g.fillStyle = ['#ffc72c', '#6fdcf0', '#f79ccb', '#7be0a0'][i]; g.fillText(ch, T * i + T / 2, T / 2 + 2); }); });
  const square = tile(T * 2, T * 2, g => { g.fillStyle = '#0c1013'; g.fillRect(0, 0, T * 2, T * 2); g.fillStyle = '#ffc72c'; g.beginPath(); g.arc(T, T, 40, 0, 7); g.fill(); g.fillStyle = '#14202b'; g.beginPath(); g.arc(T - 14, T - 10, 6, 0, 7); g.arc(T + 14, T - 10, 6, 0, 7); g.fill(); g.lineWidth = 6; g.strokeStyle = '#14202b'; g.lineCap = 'round'; g.beginPath(); g.arc(T, T + 2, 22, .3, Math.PI - .3); g.stroke(); });
  const [f, m] = ui.buttons([['Fold the chain', () => { want = 1 - want; f.textContent = want ? 'Unfold it' : 'Fold the chain'; loop.run(true); }], ['Turn on the U-mapper', () => { map = !map; m.setAttribute('aria-pressed', map); draw(); }, false]]), read = ui.read();
  function draw() {
    p.clear(); p.g.imageSmoothingEnabled = false; const S = mix(88, 108, fold), flat = i => [24 + 44 + i * 88, 130, 0], sq = [[146, 74, 0], [254, 74, 0], [254, 182, Math.PI], [146, 182, Math.PI]], at = [];
    for (let i = 0; i < 4; i++) { const a = flat(i), b = sq[i], lift = Math.sin(fold * Math.PI) * (i > 1 ? 40 : 0); at.push([mix(a[0], b[0], fold), mix(a[1], b[1], fold) + lift, mix(a[2], b[2], fold)]); }
    p.line(at.map(q => [q[0], q[1]]), YEL, 5);
    at.forEach(([x, y, r], i) => { const g = p.g; g.save(); g.translate(x, y); g.rotate(r); g.fillStyle = '#39434b'; g.fillRect(-S / 2 - 1, -S / 2 - 1, S - 2, S - 2); if (!map) g.drawImage(wide, i * T, 0, T, T, -S / 2 + 2, -S / 2 + 2, S - 8, S - 8); else { const [qx, qy, turn] = [[0, 0, 0], [T, 0, 0], [T, T, 1], [0, T, 1]][i]; if (turn) g.rotate(Math.PI); const o = turn ? 6 : 2; g.drawImage(square, qx, qy, T, T, -S / 2 + o, -S / 2 + o, S - 8, S - 8); } g.restore(); p.dot(x - S / 2 + 14, y - S / 2 + 14, 11, '#fff'); p.text(String(i + 1), x - S / 2 + 14, y - S / 2 + 14.5, { align: 'center', fill: INK, size: 14, weight: 600 }); });
    read(!map ? fold < .5 ? 'One long strip. The Pi writes W, A, L, L from left to right.' : 'Folded, panels 3 and 4 are upside down and in the wrong order.' : fold < .5 ? 'The U-mapper has turned two pieces around. It looks wrong in a row. Now fold it.' : 'With the U-mapper on, every piece lands in the right place.');
  }
  p.onDraw(draw); const loop = ui.loop(dt => { fold += Math.sign(want - fold) * Math.min(Math.abs(want - fold), dt * .9); draw(); if (fold === want) loop.run(false); }, { button: false, start: false });
};

SIMS.mesh = ui => {
  const p = ui.canvas(400, 300, { grab: true, label: 'Radios on a map passing a message' });
  const nodes = [{ n: 'A', x: 46, y: 236, c: YEL }, { n: 'B', x: 350, y: 60, c: YEL }, { n: '1', x: 140, y: 170, c: PALE }, { n: '2', x: 246, y: 134, c: PALE }, { n: '3', x: 270, y: 246, c: PALE }]; let hold, sent = -1, t = 0, hops = [], phase = 0;
  p.onDrag((x, y) => { hold = nodes.find(q => Math.hypot(q.x - x, q.y - y) < 28); if (!hold) return false; }, (x, y) => { hold.x = clamp(x, 20, 380); hold.y = clamp(y, 20, 270); sent = -1; draw(); });
  const range = ui.slider('Radio range', { min: 60, max: 260, step: 5, value: 125, show: v => (v / 40).toFixed(1) + ' miles' }, () => { sent = -1; draw(); });
  ui.buttons([['Send from A to B', () => { hops = nodes.map(() => Infinity); hops[0] = 0; for (let h = 0; h < 4; h++) nodes.forEach((a, i) => { if (hops[i] === h) nodes.forEach((b, j) => { if (hops[j] === Infinity && near(a, b)) hops[j] = h + 1; }); }); sent = 1; t = 0; loop.run(true); }]]);
  const read = ui.read(), near = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) <= range.value;
  function draw() {
    p.clear(); p.box(0, 0, 400, 300, '#2c6a4a', 8); p.g.save(); p.g.beginPath(); p.g.rect(0, 0, 400, 300); p.g.clip(); p.line([[-10, 80], [110, 96], [180, 40], [260, 20], [300, -10]], '#4a90c8', 16); p.line([[60, 310], [120, 230], [220, 200], [330, 180], [410, 190]], '#c9bfa4', 7);
    nodes.forEach((a, i) => nodes.forEach((b, j) => { if (j > i && near(a, b)) p.line([[a.x, a.y], [b.x, b.y]], 'rgba(255,255,255,.55)', 2, [4, 6]); }));
    if (sent > 0) nodes.forEach((a, i) => { const h = hops[i], q = t - h; if (h < 4 && q > 0 && q < 1 && h <= 3) p.dot(a.x, a.y, q * range.value, null, `rgba(255,199,44,${1 - q})`, 4); });
    nodes.forEach((a, i) => { const got = sent > 0 && t >= hops[i]; p.dot(a.x, a.y, 20, got ? '#ffc72c' : i < 2 ? '#fff' : '#cfd8df', INK, 3); p.text(a.n, a.x, a.y + 1, { align: 'center', weight: 600, fill: INK, size: 18 }); }); p.g.restore();
    const h = hops[1]; read(sent < 0 ? 'Drag any radio. Dashed lines join the ones that can hear each other.' : t < Math.min(h, 4) ? 'Every radio that hears the message repeats it once.' : h <= 4 ? `It arrived after <b>${h - 1}</b> ${h === 2 ? 'helper' : 'helpers'} passed it on. The helpers could not read it.` : 'It never reached B. Move a helper closer, or raise the range.');
  }
  p.onDraw(draw); const loop = ui.loop(dt => { t += dt * 1.1; draw(); if (t > 5.2) loop.run(false); }, { button: false, start: false });
};

SIMS.nightsky = ui => {
  const p = ui.canvas(400, 300, { label: 'The night sky with different exposure times' }), TIMES = [1 / 30, 1, 5, 15, 30, 120, 600, 3600, 10800], NAMES = ['1/30 second', '1 second', '5 seconds', '15 seconds', '30 seconds', '2 minutes', '10 minutes', '1 hour', '3 hours'];
  let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, pole = [150, 110], stars = Array.from({ length: 520 }, () => ({ r: 6 + rnd() ** .6 * 330, a: rnd() * 6.283, m: rnd() ** 7, c: ['#ffffff', '#cfe0ff', '#ffe6c4', '#ffd2b0'][Math.floor(rnd() * 4)] }));
  const time = ui.slider('Shutter open for', { max: 8, value: 1, show: v => NAMES[v] }, draw), city = ui.slider('City lights nearby', { max: 10, value: 2 }, draw), read = ui.read();
  function draw() {
    const s = TIMES[time.value], fog = clamp(city.value * Math.pow(s, .4) * .011, 0, .8), turn = s / 86164 * 6.283; let seen = 0; p.clear(); p.g.save(); p.g.beginPath(); p.g.roundRect(0, 0, 400, 300, 10); p.g.clip();
    const sky = p.g.createLinearGradient(0, 0, 0, 300); sky.addColorStop(0, `rgb(${mix(5, 150, fog)},${mix(9, 112, fog)},${mix(24, 84, fog)})`); sky.addColorStop(1, `rgb(${mix(10, 240, fog)},${mix(16, 168, fog)},${mix(38, 100, fog)})`); p.box(0, 0, 400, 300, sky);
    for (const q of stars) { const power = (q.m + .0035) * Math.pow(s, .72) * 1.5 - fog * .55 - .012; if (power <= 0) continue; seen++; const al = clamp(.3 + power, 0, 1), size = clamp(.7 + power * .7 + q.m * 1.6, .7, 2.6); p.g.globalAlpha = al; if (turn * q.r < 1.4) p.dot(pole[0] + Math.cos(q.a) * q.r, pole[1] + Math.sin(q.a) * q.r, size, q.c); else { p.g.beginPath(); p.g.arc(pole[0], pole[1], q.r, q.a, q.a + turn); p.g.strokeStyle = q.c; p.g.lineWidth = size * 1.2; p.g.stroke(); } } p.g.globalAlpha = 1;
    p.shape([[0, 300], [0, 262], [40, 268], [62, 224], [84, 266], [120, 270], [136, 236], [152, 270], [250, 276], [250, 246], [276, 226], [302, 246], [302, 276], [400, 264], [400, 300]], '#04070c'); p.box(268, 250, 14, 14, '#ffd978'); p.g.restore();
    read(`<b>${seen}</b> stars show up. ${s < 1 ? 'That is about what your eye catches in one glance.' : s <= 30 ? 'The stars are still sharp points.' : `The Earth turned <b>${(turn * 57.3).toFixed(turn > .1 ? 0 : 1)}°</b> while the shutter was open, so the stars draw lines.`}${fog > .35 ? ' The city’s glow is washing the picture out.' : ''}`);
  }
  p.onDraw(draw);
};

SIMS.mapper = ui => {
  const MAP = ['########################', '#.........#............#', '#.........#............#', '#.........#............#', '#......................#', '#.........#....##......#', '#.........#....##......#', '####..#####............#', '#.........#####..#######', '#.........#............#', '#..###.................#', '#..###....#.........##.#', '#.........#.........##.#', '########################'], C = 16.6, H = MAP.length, W = MAP[0].length;
  const p = ui.canvas(400, 234, { grab: true, label: 'A robot drawing a map with a laser' }), wall = (x, y) => (MAP[Math.floor(y)] || '')[Math.floor(x)] !== '.'; let bot = { x: 3.5, y: 3.5 }, seen = new Uint8Array(W * H), real = false, goal = null;
  const pad = ui.el('div', { className: 'pad-grid' }), step = (dx, dy) => { goal = null; move(dx * .5, dy * .5); draw(); };
  const move = (dx, dy) => { for (const [a, b] of [[dx, 0], [0, dy]]) { const x = bot.x + a, y = bot.y + b, r = .32; if (![[r, r], [-r, r], [r, -r], [-r, -r]].some(([i, j]) => wall(x + i, y + j))) { bot.x = x; bot.y = y; } } };
  [null, ['Up', 0, -1, 'M10 3l7 10H3z'], null, ['Left', -1, 0, 'M3 10l10-7v14z'], ['Down', 0, 1, 'M10 17l7-10H3z'], ['Right', 1, 0, 'M17 10L7 3v14z']].forEach(b => { if (!b) return pad.append(ui.el('span')); const k = ui.el('button', { type: 'button', innerHTML: `<svg viewBox="0 0 20 20" aria-hidden="true"><path d="${b[3]}" fill="currentColor"/></svg>` }); k.setAttribute('aria-label', 'Drive ' + b[0].toLowerCase()); k.addEventListener('click', () => step(b[1], b[2])); pad.append(k); });
  const [show] = ui.buttons([['Show the real house', () => { real = !real; show.setAttribute('aria-pressed', real); draw(); }, false], ['Forget the map', () => { seen.fill(0); draw(); }]]); show.parentNode.before(pad); const read = ui.read();
  ui.key(k => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k]; if (!d) return false; step(...d); return true; });
  p.onDrag((x, y) => { goal = [x / C, y / C]; loop.run(true); }, (x, y) => { goal = [x / C, y / C]; loop.run(true); });
  function draw() {
    p.clear(); const rays = []; for (let i = 0; i < 120; i++) { const a = i / 120 * 6.283; let d = 0; while (d < 9) { d += .12; const x = bot.x + Math.cos(a) * d, y = bot.y + Math.sin(a) * d; seen[Math.floor(y) * W + Math.floor(x)] = 1; if (wall(x, y)) break; } rays.push([bot.x + Math.cos(a) * d, bot.y + Math.sin(a) * d]); }
    let known = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = seen[y * W + x]; if (s) known++; p.g.fillStyle = s || real ? MAP[y][x] === '#' ? '#14202b' : s ? '#f4f7f9' : '#9db4ca' : 'rgba(0,0,0,.34)'; p.g.fillRect(x * C + .5, y * C + .5, C + .3, C + .3); }
    rays.forEach((r, i) => { if (i % 4 === 0) p.line([[bot.x * C, bot.y * C], [r[0] * C, r[1] * C]], 'rgba(232,65,47,.35)', 1); p.dot(r[0] * C, r[1] * C, 1.8, '#e8412f'); }); p.dot(bot.x * C, bot.y * C, 9, '#205ea6', '#fff', 3);
    read(`Mapped: <b>${Math.round(known / (W * H) * 100)}%</b>. Red dots are where the laser hits something. Use the pad, the arrow keys, or drag to where it should go.`);
  }
  p.onDraw(draw); const loop = ui.loop(dt => { if (!goal) return loop.run(false); const dx = goal[0] - bot.x, dy = goal[1] - bot.y, l = Math.hypot(dx, dy); if (l < .15) { goal = null; return draw(); } const before = [bot.x, bot.y], s = Math.min(l, dt * 5); move(dx / l * s, dy / l * s); if (Math.hypot(bot.x - before[0], bot.y - before[1]) < .004) goal = null; draw(); }, { button: false, start: false });
};

SIMS.arm = ui => {
  const p = ui.canvas(400, 290, { grab: true, label: 'A robot arm learning to pick up a block' }), Y = 226, base = [200, 236]; let block = 120, taught = [], bump = 0, run = null, hand = [200, 90], score = [0, 0], note = '';
  p.onDrag((x, y) => { if (run || y < 150) return false; block = clamp(x, 40, 300); draw(); }, x => { block = clamp(x, 40, 300); note = ''; draw(); });
  ui.buttons([['Show it how', () => { if (run) return; taught.push(block); run = { to: block, t: 0, teach: true }; note = 'You guide the arm to the block and into the bowl. The cameras record it.'; loop.run(true); }], ['Test it', () => { if (run) return; if (!taught.length) { note = 'It has seen nothing yet. Show it at least once.'; return draw(); } run = { to: guess(), t: 0 }; note = ''; loop.run(true); }]]);
  ui.buttons([['Bump the camera', b => { bump = bump ? 0 : 34; b.setAttribute('aria-pressed', !!bump); draw(); }, false], ['Forget everything', () => { taught = []; score = [0, 0]; note = ''; draw(); }]]); const read = ui.read();
  const guess = () => { const near = taught.map(q => [Math.abs(q - block), q]).sort((a, b) => a[0] - b[0]), sorted = [...taught].sort((a, b) => a - b), lo = sorted.filter(q => q <= block).at(-1), hi = sorted.find(q => q >= block), known = near[0][0] < 16 || (lo !== undefined && hi !== undefined && hi - lo < 90); return (known ? block : near[0][1]) + bump; };
  function draw() {
    p.clear(); p.box(10, Y + 14, 380, 40, '#8a6a48', 6); taught.forEach(q => { p.box(q - 16, Y + 18, 32, 9, 'rgba(255,199,44,.55)', 4); }); p.text(taught.length ? 'Yellow marks: places you taught' : 'Drag the block along the table', 200, 276, { align: 'center', size: 15 });
    p.box(330, Y - 14, 52, 30, '#d3dae0', [4, 4, 20, 20]); const held = run?.held, bx = held ? hand[0] : run?.dropped ? 356 : block, by = held ? hand[1] + 14 : run?.dropped ? Y - 14 : Y; if (!(run?.dropped)) p.box(bx - 13, by - 12, 26, 26, '#5aa9ff', 4, '#fff', 2); else p.box(343, Y - 24, 26, 26, '#5aa9ff', 4, '#fff', 2);
    p.art('camera', 6 + bump * .6, 6, 52, 52); p.text('camera', 32 + bump * .6, 70, { align: 'center', size: 14 });
    const dx = hand[0] - base[0], dy = hand[1] - 16 - base[1] + 20, d = clamp(Math.hypot(dx, dy), 30, 218), L = 110, a = Math.atan2(dy, dx), b = Math.acos(clamp(d / 2 / L, -1, 1)), s = dx > 0 ? -1 : 1, ex = base[0] + Math.cos(a + b * s) * L, ey = base[1] - 20 + Math.sin(a + b * s) * L; p.box(170, 214, 60, 26, '#2a3239', 5); p.line([[base[0], base[1] - 20], [ex, ey], [hand[0], hand[1] - 16]], '#f0a93a', 13); [[base[0], base[1] - 20], [ex, ey], [hand[0], hand[1] - 16]].forEach(q => p.dot(q[0], q[1], 8, '#3b454d')); const gap = held ? 14 : 19; p.line([[hand[0] - gap, hand[1] + 12], [hand[0] - gap, hand[1] - 8], [hand[0] + gap, hand[1] - 8], [hand[0] + gap, hand[1] + 12]], '#3b454d', 6);
    read(`Examples: <b>${taught.length}</b>. Tests passed: <b>${score[0]}</b> of ${score[1]}.<br>${note || 'Teach it in two or three spots, then move the block and test.'}`);
  }
  ui.pictures(['camera'], draw); p.onDraw(draw);
  const loop = ui.loop(dt => { if (!run) return loop.run(false); run.t += dt * .55; const t = run.t, home = [200, 90], ok = Math.abs(run.to - block) < 14, path = [[0, home], [.35, [run.to, 130]], [.6, [run.to, Y - 8]], [.7, [run.to, Y - 8]], [1, [run.to, 120]], [1.4, [356, 120]], [1.55, [356, 170]], [1.65, [356, 170]], [2, home]];
    let i = path.findIndex(q => q[0] > t); if (i < 0) { if (!run.teach) { score[1]++; if (ok) score[0]++; note = ok ? 'It worked, in a spot it had to work out from your examples.' : bump ? 'It missed. The camera moved, so everything looks shifted to it.' : 'It missed. That spot is too far from anything you showed it.'; } hand = home; run = null; draw(); return; }
    const [t0, a] = path[i - 1], [t1, b] = path[i], f = (t - t0) / (t1 - t0), e = f * f * (3 - 2 * f); hand = [mix(a[0], b[0], e), mix(a[1], b[1], e)]; if (t > .68 && ok) run.held = t < 1.6; if (t >= 1.6 && ok) { run.held = false; run.dropped = true; } draw(); }, { button: false, start: false });
};
