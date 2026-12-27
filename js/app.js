// Pages, step walker, planner and progress.
{
  const main = document.getElementById('main');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = id => PROJECTS.find(p => p.id === id);
  const route = p => '#' + (p.guide ? p.id : 'p-' + p.id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const list = (items, cls = '') => `<ul class="${cls}">${items.map(i => `<li>${i}</li>`).join('')}</ul>`;
  let clean = [];

  // Progress stays in this browser. The page works fine without it.
  const store = {
    data: { done: {}, all: false, plan: [] },
    load() { try { Object.assign(this.data, JSON.parse(localStorage.getItem('workbench') || '{}')); } catch { /* start fresh */ } },
    save() { try { localStorage.setItem('workbench', JSON.stringify(this.data)); } catch { /* keep it in memory only */ } }
  };
  store.load();
  const doneIn = p => (store.data.done[p.id] || []).filter(id => p.steps.some(s => s.id === id));

  const LEVELS = [
    [1, 'Start here', 'An hour or two each, and hard to break.'],
    [2, 'Next steps', 'An afternoon each. Some need a small extra part.'],
    [3, 'Big builds', 'A weekend or more, with an adult on the team.'],
    [4, 'Dream builds', 'These need bigger purchases. Each has a budget and a cheap way to try the idea first.']
  ];
  const KINDS = [['all', 'Everything'], ['robots', 'Robots'], ['games', 'Games and lights'], ['spy', 'Spy gadgets'], ['science', 'Science'], ['house', 'Useful at home']];

  function cost(p) {
    if (p.budget) return `<span class="got">${p.budget}</span>`;
    if (!p.extras?.length) return '<span class="got">You have everything</span>';
    return `<span class="got">${p.extras.length === 1 ? '1 small extra' : p.extras.length + ' small extras'}</span>`;
  }
  const row = p => {
    const n = doneIn(p).length;
    return `<li><a class="row" href="${route(p)}"><span class="thumb mat">${ART.svg(p.art[0])}</span><span><h3>${p.name}</h3><p>${p.one}</p></span><p class="meta">${p.guide ? '' : cost(p) + '<br>'}${p.time}${n ? `<br>${n === p.steps.length ? 'Finished' : `${n} of ${p.steps.length} steps done`}` : ''}</p></a></li>`;
  };

  // ---------- home ----------
  let kind = 'all';
  function groups() {
    const guides = kind === 'all' ? `<div class="grouphead"><h3>Set up once</h3><p>Two short guides that most projects need.</p></div><ul class="rows">${PROJECTS.filter(p => p.guide).map(row).join('')}</ul>` : '';
    return guides + LEVELS.map(([n, name, about]) => {
      const found = PROJECTS.filter(p => !p.guide && p.level === n && (kind === 'all' || p.kind.includes(kind)));
      return found.length ? `<div class="grouphead"><h3>${name}</h3><p>${about}</p></div><ul class="rows">${found.map(row).join('')}</ul>` : '';
    }).join('');
  }
  function home() {
    const count = PROJECTS.filter(p => !p.guide).length;
    main.innerHTML = `
      <h1>What can we build with all this?</h1>
      <p class="lead">Here is everything on the table. Tap a part to find out what it is and which of the ${count} projects use it.</p>
      <ul class="mat table" id="table">${GEAR.map(g => `<li${g.wide ? ' class="wide"' : ''}><button type="button" class="item" data-gear="${g.id}" aria-pressed="false">${ART.svg(g.art)}<span>${g.name}</span></button></li>`).join('')}</ul>
      <div class="about" id="about" hidden></div>
      <section id="projects-list" aria-labelledby="pick"><h2 id="pick">Pick a project</h2>
        <p>Never done this before? Start with <a href="#p-nightlight">Night light that thinks</a>. Steps marked <span class="teamtag" style="margin:0">Team up</span> need an adult’s hands.</p>
        <div class="chips" role="group" aria-label="Show">${KINDS.map(([k, n]) => `<button type="button" data-kind="${k}" aria-pressed="${k === kind}">${n}</button>`).join('')}</div>
        <div id="groups">${groups()}</div>
      </section>`;
    const about = main.querySelector('#about'), items = [...main.querySelectorAll('.item')];
    const shut = focus => { const on = items.find(b => b.getAttribute('aria-pressed') === 'true'); items.forEach(b => b.setAttribute('aria-pressed', 'false')); about.hidden = true; if (focus) on?.focus(); };
    main.querySelector('#table').addEventListener('click', e => {
      const b = e.target.closest('.item'); if (!b) return;
      if (b.getAttribute('aria-pressed') === 'true') return shut();
      items.forEach(x => x.setAttribute('aria-pressed', x === b));
      const g = GEAR.find(x => x.id === b.dataset.gear), used = PROJECTS.filter(p => !p.guide && p.gear.includes(g.id));
      about.hidden = false;
      about.innerHTML = `<h3>${g.name}</h3><button type="button" class="plain shut">Close</button><p aria-live="polite">${g.what}</p>${g.link ? `<p><a href="${g.link[0]}">${g.link[1]}</a></p>` : ''}${used.length ? `<ul class="usedin"><li style="align-self:center">Used in</li>${used.map(p => `<li><a href="${route(p)}">${p.name}</a></li>`).join('')}</ul>` : ''}`;
      about.querySelector('.shut').addEventListener('click', () => shut(true));
    });
    main.querySelector('.chips').addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return; kind = b.dataset.kind;
      main.querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b));
      main.querySelector('#groups').innerHTML = groups();
    });
  }

  // ---------- copy buttons and code ----------
  function comments(text, file) {
    const re = /\.py$/.test(file) ? /(^|\s)(#(?!\w*!).*)$/ : /()(\/\/.*)$/;
    return text.split('\n').map(line => { const m = line.match(re); if (!m) return esc(line); const at = m.index + m[1].length; return esc(line.slice(0, at)) + `<span class="cm">${esc(line.slice(at))}</span>`; }).join('\n');
  }
  const cmd = text => `<div class="cmd"><div class="cmdbar"><span>Copy and paste</span><button type="button" data-copy>Copy</button></div><pre tabindex="0"><code>${esc(text)}</code></pre></div>`;
  const prog = file => `<div class="prog"><div class="cmdbar"><span>${/\.ino$/.test(file) ? 'Arduino program' : 'Python program'}: <b>${file}</b></span><button type="button" data-copy>Copy</button></div><pre tabindex="0"><code>${comments(CODE[file], file)}</code></pre></div>`;
  main.addEventListener('click', async e => {
    const b = e.target.closest('[data-copy]'); if (!b) return;
    const code = b.closest('.cmd, .prog').querySelector('code');
    try { await navigator.clipboard.writeText(code.textContent); b.textContent = 'Copied'; }
    catch { const r = document.createRange(); r.selectNodeContents(code); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Selected. Now copy'; }
    setTimeout(() => { b.textContent = 'Copy'; }, 2200);
  });

  // ---------- wiring figure ----------
  function key(dia) {
    const kinds = new Set(dia.wires.map(w => w[2])), out = [];
    if (kinds.has('power')) out.push('<li><i style="background:var(--power)"></i>Power</li>');
    if (kinds.has('ground')) out.push('<li><i style="background:var(--ground)"></i>Ground, the way back</li>');
    if ([...kinds].some(k => k.startsWith('data'))) out.push('<li><i style="background:linear-gradient(90deg,#ffc72c 33%,#6fdcf0 33% 66%,#f79ccb 66%)"></i>Messages</li>');
    if (kinds.has('cable')) out.push('<li><i style="background:#59646e"></i>Cable that does both</li>');
    if (kinds.has('air')) out.push('<li><i style="background:none;border:0;border-top:3px dotted #fff;height:0"></i>Through the air</li>');
    return `<ul class="key">${out.join('')}</ul>`;
  }
  function wiring(p) {
    let show = 'both', still = calm;
    const fig = document.createElement('figure');
    const kinds = p.diagram.wires.map(w => w[2]), power = kinds.some(k => k === 'power' || k === 'ground'), data = kinds.some(k => k.startsWith('data') || k === 'air');
    fig.innerHTML = `<div class="mat roomy"><div class="figbar">${power && data ? `<div class="seg" role="group" aria-label="Show">${[['both', 'Both'], ['power', 'Power'], ['data', 'Messages']].map(([k, n]) => `<button type="button" data-show="${k}" aria-pressed="${k === show}">${n}</button>`).join('')}</div>` : ''}<button type="button" class="quiet" data-still>${still ? 'Play' : 'Pause'}</button></div><div class="scroll" tabindex="0" aria-label="Wiring drawing"></div>${key(p.diagram)}</div><figcaption>${p.diagram.note}</figcaption><details><summary>See the connections as a list</summary>${Diagram.table(p.diagram)}</details>`;
    const draw = () => { fig.querySelector('.mat .scroll').innerHTML = Diagram.draw(p.diagram, { show, title: `How ${p.name} connects` }); fig.classList.toggle('still', still); };
    fig.addEventListener('click', e => {
      const s = e.target.closest('[data-show]'), q = e.target.closest('[data-still]');
      if (s) { show = s.dataset.show; fig.querySelectorAll('[data-show]').forEach(b => b.setAttribute('aria-pressed', b === s)); draw(); }
      if (q) { still = !still; q.textContent = still ? 'Play' : 'Pause'; fig.classList.toggle('still', still); }
    });
    draw(); return fig;
  }

  // ---------- one step ----------
  function stepSheet(p, i, single) {
    const s = p.steps[i], upto = p.steps.slice(0, i + 1).map(x => x.id), done = doneIn(p).includes(s.id), last = i === p.steps.length - 1;
    return `<article class="sheet" id="step-${s.id}">
      <p class="stepno">Step ${i + 1} of ${p.steps.length}</p><h3 tabindex="-1">${s.t}</h3>
      ${s.team ? '<p class="teamtag">Team up with an adult</p>' : ''}
      ${s.wires ? `<figure class="mat${calm ? ' still' : ''}"><div class="scroll" tabindex="0" aria-label="Wiring for this step">${Diagram.draw(p.diagram, { focus: s.id, upto, title: `Wiring for step ${i + 1}` })}</div></figure>` : ''}
      <ol class="do">${s.do.map(d => `<li>${d}</li>`).join('')}</ol>
      ${s.link ? `<p><a href="${s.link[0]}">${s.link[1]}</a></p>` : ''}
      ${s.wires ? `<details><summary>This step’s connections as a list</summary>${Diagram.table(p.diagram, s.id)}</details>` : ''}
      ${s.code ? prog(s.code) : ''}
      ${(s.cmd || []).map(cmd).join('')}
      ${s.check ? `<p class="check"><b>How to tell it worked.</b> ${s.check}</p>` : ''}
      ${s.why || s.read ? `<div class="why"><h4>What is happening</h4>${s.why ? `<p>${s.why}</p>` : ''}${s.read ? `<dl class="reads">${s.read.map(([a, b]) => `<dt><code>${esc(a)}</code></dt><dd>${b}</dd>`).join('')}</dl>` : ''}</div>` : ''}
      <div class="move">${single && i ? '<button type="button" class="plain" data-go="-1">Back</button>' : '<span></span>'}
        <button type="button" class="btn" data-done="${s.id}">${single ? (last ? (done ? 'Finished' : 'Finish') : 'Done, next step') : done ? 'Done. Undo' : 'Mark as done'}</button></div>
    </article>`;
  }
  function walker(p, box) {
    const first = p.steps.findIndex(s => !doneIn(p).includes(s.id)); let at = first < 0 ? 0 : first;
    const tick = '<svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 7.5l3.5 3.5L12 3.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const set = (id, on) => { const d = new Set(doneIn(p)); on ? d.add(id) : d.delete(id); store.data.done[p.id] = [...d]; store.save(); };
    function draw(jump) {
      const all = store.data.all, done = doneIn(p), wide = matchMedia('(min-width: 1100px)').matches, open = box.querySelector('details.steps')?.open ?? wide;
      box.innerHTML = `<details class="steps"${open || wide ? ' open' : ''}><summary>${done.length} of ${p.steps.length} steps done<span class="seelist">See the list</span></summary>
          <ol>${p.steps.map((s, i) => `<li><button type="button" data-step="${i}"${!all && i === at ? ' aria-current="step"' : ''}><span class="tick${done.includes(s.id) ? ' done' : ''}">${done.includes(s.id) ? tick : i + 1}</span><span>${s.t}</span></button></li>`).join('')}</ol>
          <p style="margin:12px 0 0"><button type="button" class="plain" data-all>${all ? 'Show one step at a time' : 'Show all steps'}</button></p></details>
        <div style="min-width:0">${all ? p.steps.map((_, i) => stepSheet(p, i, false)).join('') : stepSheet(p, at, true)}</div>`;
      if (jump) { const h = box.querySelector(all ? `#step-${p.steps[at].id} h3` : '.sheet h3'); h.focus({ preventScroll: true }); h.closest('.sheet').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' }); }
    }
    box.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      if (b.dataset.step) { at = +b.dataset.step; draw(true); }
      if (b.dataset.go) { at += +b.dataset.go; draw(true); }
      if ('all' in b.dataset) { store.data.all = !store.data.all; store.save(); draw(true); }
      if (b.dataset.done) {
        const id = b.dataset.done, had = doneIn(p).includes(id);
        if (store.data.all) { const y = scrollY; set(id, !had); draw(); scrollTo(0, y); return; }
        set(id, true);
        if (at < p.steps.length - 1) { at++; draw(true); }
        else { draw(); const left = p.steps.length - doneIn(p).length; const note = document.createElement('p'); note.className = 'lead'; note.setAttribute('role', 'status'); note.innerHTML = left ? `${left === 1 ? 'One step is' : left + ' steps are'} still open in the list.` : `You built it. Show someone how it works. Then look at <a href="#further" data-further>what to add next</a>.`; box.querySelector('.sheet').append(note); note.scrollIntoView({ block: 'center' }); }
      }
    });
    box.addEventListener('click', e => { if (e.target.closest('[data-further]')) { e.preventDefault(); main.querySelector('#further').scrollIntoView({ behavior: calm ? 'auto' : 'smooth' }); } });
    draw();
  }

  // ---------- a project ----------
  function project(p) {
    const level = LEVELS.find(l => l[0] === p.level), setup = p.setup && byId('setup-' + p.setup);
    main.innerHTML = `
      <a class="back" href="#projects">All projects</a>
      <h1>${p.name}</h1><p class="lead">${p.one}</p>
      <dl class="facts"><div><dt>Time</dt><dd>${p.time}</dd></div><div><dt>Brain</dt><dd>${p.brain}</dd></div>${p.guide ? '' : `<div><dt>Level</dt><dd>${level[1]}</dd></div><div><dt>${p.budget ? 'Budget' : 'To buy'}</dt><dd>${p.budget || (p.extras.length ? (p.extras.length === 1 ? '1 small extra' : p.extras.length + ' small extras') : 'Nothing')}</dd></div>`}<div><dt>Who</dt><dd>${p.team ? 'A kid and an adult' : 'A kid can lead'}</dd></div></dl>
      <p style="margin-top:22px">${p.intro}</p>
      ${p.caution ? `<div class="warn"><p><strong>Before you start.</strong> ${p.caution}</p></div>` : ''}
      ${p.sim ? `<section><h2>${p.sim.title}</h2><p>${p.sim.say}</p><div class="mat roomy"><div class="sim" id="sim"><div class="stage"></div><div class="panel"></div></div></div></section>` : ''}
      <section><h2>How it connects</h2><div id="wiring"></div></section>
      <section><h2>What you need</h2><div class="needs"><div><h3>${p.level === 4 ? 'You already have' : 'From the table'}</h3>${list(p.need)}${setup ? `<p>First time? Do <a href="${route(setup)}">${setup.name}</a> before this.</p>` : ''}</div>
        <div>${p.extras?.length ? `<h3>To buy</h3>${list(p.extras.map(([a, c, w]) => `${a}, <span class="cost">${c}</span>. ${w}`))}${p.budget ? '<p>Prices were checked in December 2026. Look again before you buy.</p>' : ''}` : p.guide ? '' : '<h3>To buy</h3><p>Nothing. It is all on the table already.</p>'}</div></div>
        ${p.learn ? `<h3 style="margin-top:22px">What you will learn</h3>${list(p.learn)}` : ''}</section>
      <section><h2>Build it</h2><div class="build" id="build"></div></section>
      <section><h2>If it doesn’t work</h2><dl class="qa">${p.stuck.map(([q, a]) => `<dt>${q}</dt><dd>${a}</dd>`).join('')}</dl></section>
      <section id="further"><h2>Go further</h2>${list(p.more)}</section>
      <section><h2>Read more</h2><ul class="srcs">${p.src.map(([n, u]) => `<li><a href="${u}">${n}</a></li>`).join('')}</ul></section>`;
    main.querySelector('#wiring').append(wiring(p));
    walker(p, main.querySelector('#build'));
    if (p.sim) { const s = main.querySelector('#sim'); clean.push(Sim.mount(p.sim.kind, s.children[0], s.children[1])); }
  }

  // ---------- other pages ----------
  function sensors() {
    main.innerHTML = `<h1>The 37 sensors</h1><p class="lead">What each little board in the blue box does, and one small experiment for it.</p>
      <p>Most have three pins: <b>+</b> to 5V, <b>−</b> to GND and <b>S</b>, for signal, to a numbered pin on the Snapino. Look at the tiny letters on your board, because a few are in a different order. To read one, open the Arduino app and choose File, Examples, 03.Analog, AnalogInOutSerial.</p>
      <div class="warn"><p><strong>Keep them with the Snapino.</strong> These boards expect 5 volts. A Raspberry Pi’s pins can be damaged by more than 3.3 volts, so do not connect their signal pins straight to a Pi.</p></div>
      ${SENSORS.map(([name, all]) => `<section><h2>${name}</h2><dl class="sensors">${all.map(([n, what, tryIt, care]) => `<div><dt>${n}</dt><dd>${what}</dd><dd><b>Try:</b> ${tryIt}</dd>${care ? `<dd class="care">${care}</dd>` : ''}</div>`).join('')}</dl></section>`).join('')}
      <section><h2>Projects that use this kit</h2><ul class="rows">${PROJECTS.filter(p => !p.guide && p.gear.includes('sensorkit')).map(row).join('')}</ul></section>`;
  }

  function plan() {
    const real = PROJECTS.filter(p => !p.guide);
    main.innerHTML = `<h1>What can stay built?</h1><p class="lead">Tick the projects you want to keep running at the same time. This works out which parts run short.</p>
      ${LEVELS.map(([n, name]) => `<fieldset class="pick"><legend><h3>${name}</h3></legend>${real.filter(p => p.level === n).map(p => `<label><input type="checkbox" value="${p.id}"${store.data.plan.includes(p.id) ? ' checked' : ''}>${p.name}</label>`).join('')}</fieldset>`).join('')}
      <div class="verdict" id="verdict" role="status"></div>
      <section><h2>One at a time is easier</h2><p>If you build one project, take it apart and build the next, you never run short. For Raspberry Pi projects, keep one memory card for each. Swap the card, and the Pi becomes the other project in a minute.</p></section>`;
    const verdict = main.querySelector('#verdict');
    const work = () => {
      const on = [...main.querySelectorAll('.pick input:checked')].map(i => i.value); store.data.plan = on; store.save();
      if (!on.length) { verdict.innerHTML = '<h3>Nothing ticked yet</h3><p>Try Pixel wall together with Critter cam.</p>'; return; }
      const short = [], fine = [];
      for (const [k, [have, name]] of Object.entries(HAVE)) {
        const who = on.map(byId).filter(p => p.uses?.[k]), want = who.reduce((n, p) => n + p.uses[k], 0);
        if (want > have) short.push(`<li><b>${name}</b>: you have ${have}, and these want ${want}: ${who.map(p => p.name).join(', ')}. ${FIXES[k]}</li>`); else if (want) fine.push(name);
      }
      const buy = [...new Set(on.map(byId).flatMap(p => p.extras.map(e => `${e[0]}, <span class="cost">${e[1]}</span>`)))];
      verdict.innerHTML = `<h3>${short.length ? 'These parts run short' : 'All of these can run together'}</h3>${short.length ? `<ul>${short.join('')}</ul>` : '<p>No part is needed twice.</p>'}${buy.length ? `<h3 style="margin-top:16px">Extras for this plan</h3>${list(buy)}` : ''}`;
    };
    main.querySelectorAll('.pick input').forEach(i => i.addEventListener('change', work)); work();
  }

  function shopping() {
    const dream = PROJECTS.filter(p => p.level === 4);
    main.innerHTML = `<h1>Shopping list</h1><p class="lead">You can build a lot without buying anything. These small extras open up the rest.</p>
      <div class="scroll" tabindex="0" aria-label="Small extras"><table><caption>Small extras</caption><thead><tr><th>What</th><th>About</th><th>Why</th><th>For</th></tr></thead><tbody>${SHOPPING.map(([a, b, c, d]) => `<tr><td><b>${a}</b></td><td>${b}</td><td>${c}</td><td>${d}</td></tr>`).join('')}</tbody></table></div>
      <section><h2>Dream builds</h2><p>Each page starts with a free or cheap way to try the idea, so you can find out if you like it before you spend.</p>
      <div class="scroll" tabindex="0" aria-label="Dream build budgets"><table><thead><tr><th>Build</th><th>Budget</th><th>Main purchase</th></tr></thead><tbody>${dream.map(p => `<tr><td><a href="${route(p)}">${p.name}</a></td><td>${p.budget}</td><td>${p.extras[0][0]}</td></tr>`).join('')}</tbody></table></div></section>
      <section><h2>Before you buy</h2>${list(['Prices were checked in December 2026 and they move. Look again.', 'For a power supply, match three things: the volts exactly, at least as many amps, and the same plug.', 'A cheap USB cable may carry power but no messages. Keep one good one and label it.', 'The LED panels and the e-paper screens come in many versions that look alike. Match the exact name printed on yours.'])}</section>`;
  }

  function safety() {
    const S = [
      ['Electricity', ['Everything here runs on 5 volts, which will not shock you. Too much current can still melt wires and burn skin.', 'Wall electricity is different. Never open a power supply or a smart plug.', 'Unplug first, then change wires. Every time.', 'If something smells hot or gets too hot to touch, unplug it and walk away for a minute.']],
      ['Protecting the parts', ['Check red and black twice before you plug in. Swapped power wires are the most common way to kill a board.', 'Raspberry Pi and ESP32 pins accept 3.3 volts at most. Do not connect a 5-volt signal to them.', 'Never give one board power from two supplies, unless its guide says that is fine.', 'Shut a Raspberry Pi down with <code>sudo poweroff</code> before you unplug it, or the card can be damaged.']],
      ['Batteries', ['The PiDog has a lithium battery. Charge it on a hard surface while someone is in the room.', 'Stop using any battery that is swollen, dented or hot, and take it to a battery recycling place.', 'Small coin batteries are very dangerous if swallowed. Keep them away from little kids and pets.']],
      ['Moving parts and bright lights', ['Keep fingers and hair away from robot joints while they have power.', 'LED panels are brighter than they look. Keep them at 40% or lower, and do not stare.', 'Fast flashing can cause seizures in some people. Avoid flashing patterns when you have guests.', 'The kit’s laser module, if you find one, must never point at faces, mirrors, pets or planes.']],
      ['Cameras, microphones and being fair', ['Tell people when a camera or microphone is on. Give them a way to say no.', 'Aim outdoor cameras at your own yard, not at neighbors or the street.', 'Do not put faces, names, addresses or school names into an AI tool or on a public website.', 'An adult sets the passwords. Use a new one for each gadget, and change the one it came with.']]
    ];
    main.innerHTML = `<h1>Stay safe</h1><p class="lead">Read this together once. After that, the “Team up” steps show where an adult’s hands are needed.</p>${S.map(([h, l]) => `<section><h2>${h}</h2>${list(l)}</section>`).join('')}`;
  }

  function mystery() {
    main.innerHTML = `<h1>The mystery box</h1><p class="lead">A plain brown box with a circuit board, brass posts, a cable and a telescoping antenna. What is it?</p>
      <div style="max-width:300px" class="mat"><div style="padding:24px">${ART.svg('mystery', '', 'A brown box with an antenna')}</div></div>
      <div class="warn"><p><strong>Do not power it yet.</strong> We do not know which voltage it wants, and a radio that sends can be damaged if its antenna is not connected.</p></div>
      <section><h2>Be the detective</h2><ol class="do"><li>Lay the board on white paper in good light. Photograph both sides, straight from above.</li><li>Find the biggest chip. Tilt the board until the tiny letters show, and write them all down.</li><li>Copy any other words, web addresses or version numbers printed on the board.</li><li>Count the sockets and draw them. Is there USB? A round antenna socket? Two long rows of 20 pins?</li><li>Search for the chip’s letters together with the word “board”. Compare pictures.</li></ol></section>
      <section><h2>What clues mean</h2><dl class="qa">
        <dt>Two rows of 20 holes, and brass posts</dt><dd>It probably sits on a Raspberry Pi. Boards like that are called HATs.</dd>
        <dt>A telescoping antenna</dt><dd>It is likely a radio of some kind. A metal rod like that is common for FM radio and for wide-range receivers.</dd>
        <dt>A chip name that starts with RTL, Si47, SX12 or CC11</dt><dd>These are families of radio chips. The name tells you which signals it can hear.</dd></dl>
        <p>These are only hints. The printing on the board is the real answer.</p></section>
      <section><h2>There is a mystery cable too</h2><p>One cable has only the code <b>Q3093-8000x</b> on it. Draw both of its ends and compare them with every socket on the table.</p></section>`;
  }

  // ---------- router ----------
  const PAGES = { sensors: [sensors, 'Sensors'], plan: [plan, 'Plan'], shopping: [shopping, 'Shopping list'], safety: [safety, 'Stay safe'], mystery: [mystery, 'The mystery box'] };
  let first = true, shown = '';
  function go() {
    const h = location.hash.slice(1) || 'home', atHome = h === 'home' || h === 'projects' || h === 'main';
    if (h === 'main') { main.focus(); if (!first) return; }
    const p = byId(h.startsWith('p-') ? h.slice(2) : h);
    if (!(atHome && shown === 'home')) { clean.splice(0).forEach(f => f()); main.innerHTML = ''; }
    let title = 'Family workbench';
    if (p) { project(p); title = p.name; shown = h; } else if (PAGES[h]) { PAGES[h][0](); title = PAGES[h][1]; shown = h; } else { if (shown !== 'home') home(); shown = 'home'; }
    document.title = title === 'Family workbench' ? title : `${title} | Family workbench`;
    document.querySelectorAll('.top nav a').forEach(a => { const on = a.getAttribute('href') === '#' + h || (p && a.getAttribute('href') === '#projects'); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
    if (h === 'projects') main.querySelector('#projects-list').scrollIntoView(); else if (!first) { scrollTo(0, 0); main.focus({ preventScroll: true }); }
    first = false;
  }
  addEventListener('hashchange', go);
  go();
}
