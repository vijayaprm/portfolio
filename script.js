const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// Runs start() while an element is on screen and stop() when it leaves.
function whileVisible(el, start, stop) {
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(el);
}

// Hero: the stack
{
  const layers = [ // bottom to top
    { name: 'Infrastructure', say: 'Kubernetes on AWS, with pods that start when traffic needs them.', face: '#2547d9', edge: '#1a349f',
      art: [0, 1, 2].flatMap(r => [0, 1, 2].map(c => `<rect x="${45 + c * 75}" y="${45 + r * 75}" width="60" height="60" rx="8"/>`)).join('') },
    { name: 'Data', say: 'Aggregation pipelines in TypeScript and data services in Python.', face: '#3a5cf0', edge: '#2743c4',
      art: '<path d="M40 70H120L150 150H260M40 150H260M40 230H120L150 150"/><circle cx="150" cy="150" r="24"/><circle cx="60" cy="70" r="8"/><circle cx="60" cy="230" r="8"/>' },
    { name: 'API', say: 'Node.js, Express, Sails.js and FastAPI, with tests around them.', face: '#5946bd', edge: '#3b2f8a',
      art: '<path d="M105 80L45 150L105 220M195 80L255 150L195 220M172 70L128 230"/>' },
    { name: 'Interface', say: 'React screens, including complex data visualizations.', face: '#7d92ff', edge: '#5367d6',
      art: '<rect x="40" y="40" width="220" height="220" rx="14"/><path d="M40 90H260M62 65h2M84 65h2M65 225V180M105 225V135M145 225V160M185 225V120M225 225V150"/>' },
  ];
  $('stack').innerHTML = layers.map((l, i) => `<div class="slab" style="--i:${i};--face:${l.face};--edge:${l.edge}"><svg viewBox="0 0 300 300"><rect class="face" width="300" height="300"/><g class="ink">${l.art}</g></svg></div>`).join('');
  const order = [3, 2, 1, 0];
  $('layers').innerHTML = order.map(i => `<button data-i="${i}">${layers[i].name}</button>`).join('');
  const slabs = [...$('stack').children], buttons = [...$('layers').children];
  let now = 3, timer;
  const pick = i => {
    now = i;
    slabs.forEach((s, n) => s.classList.toggle('on', n === i));
    buttons.forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === i));
    $('say').textContent = layers[i].say;
  };
  const stop = () => clearInterval(timer);
  let touched = calm;
  buttons.forEach(b => b.onclick = () => { touched = true; stop(); pick(+b.dataset.i); });
  pick(3);
  $('say').setAttribute('aria-live', 'off');
  $('layers').addEventListener('click', () => $('say').setAttribute('aria-live', 'polite'), { once: true, capture: true });
  whileVisible($('stack'), () => { stop(); if (!touched) timer = setInterval(() => pick((now + 3) % 4), 2800); }, stop);
  if (!calm && matchMedia('(hover: hover)').matches) $('top').addEventListener('pointermove', e => {
    $('stack').style.setProperty('--rx', ((e.clientX / innerWidth - .5) * -26).toFixed(1));
    $('stack').style.setProperty('--ry', ((e.clientY / innerHeight - .5) * -12).toFixed(1));
  });
}

// Experience: drawings
{
  const things = [
    ['Lamp', '<path d="M45 62L62 24H88L105 62ZM75 62V104M55 106H95"/>'],
    ['Mug', '<path d="M42 40H92V94a10 10 0 0 1-10 10H52a10 10 0 0 1-10-10ZM92 54h10a12 12 0 0 1 0 28H92"/>'],
    ['Shirt', '<path d="M52 30L28 48L40 66L50 60V104H100V60L110 66L122 48L98 30Q75 48 52 30Z"/>'],
    ['Clock', '<circle cx="75" cy="66" r="38"/><path d="M75 42V66L92 76"/>'],
    ['Bag', '<path d="M36 50H114L106 106H44ZM56 50a19 22 0 0 1 38 0"/>'],
    ['Chair', '<path d="M50 24V106M50 68H98V106M50 24H60V68"/>']];
  $('cards').innerHTML = things.map(([n, p], i) => `<g transform="translate(${40 + i % 3 * 165} ${118 + (i / 3 | 0) * 172})"><g class="pop" style="--d:${i * .13}"><rect width="150" height="156" rx="12" fill="${i % 2 ? '#ffc63a' : '#e9ecff'}"/><g fill="none" stroke="#1d1647" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${p}</g><text x="75" y="142" text-anchor="middle" font-size="19" font-weight="700" fill="#1d1647">${n}</text></g></g>`).join('');

  $('tests').innerHTML = ['returns the list', 'filters by date', 'rejects a bad id', 'handles an empty page', 'checks permissions', 'sorts newest first'].map((t, i) => {
    const y = 122 + i * 54;
    return `<text x="116" y="${y + 6}" class="mono" style="fill:#e9ecff">${t}</text><g class="pop" style="--d:${i * .22}"><circle cx="78" cy="${y}" r="17" fill="#ffc63a"/><path d="M70 ${y}l6 7 11-13" fill="none" stroke="#1d1647" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  }).join('');

  let dots = '';
  const tint = ['#ffc63a', '#fff', '#7d92ff', '#1d1647'];
  for (let i = 0; i < 52; i++) {
    const g = i % 4;
    dots += `<circle class="dot" r="8" cx="20" fill="${tint[g]}" style="--d:${(i * .077).toFixed(2)};--y0:${70 + (i * 137) % 340}px;--y1:${100 + g * 90 + (i * 7) % 24 - 12}px;--y2:${100 + g * 90}px"/>`;
  }
  $('funnel').innerHTML = dots + [['$match', 60], ['$group', 200], ['$sort', 340]].map(([t, x]) => `<rect x="${x + 6}" y="440" width="86" height="34" rx="8" fill="#fff"/><text x="${x + 49}" y="463" text-anchor="middle" class="mono" style="font-size:17px">${t}</text>`).join('')
    + [150, 118, 84, 52].map((w, g) => `<rect class="bar" style="--d:${.4 + g * .12}" x="378" y="${84 + g * 90}" width="${w}" height="32" rx="6" fill="${tint[g]}"/>`).join('');

  const crew = ['Frontend', 'Frontend', 'API', 'Python', 'Testing', 'Testing', 'Testing'];
  const at = i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 7; return [280 + Math.cos(a) * 200, 240 + Math.sin(a) * 178]; };
  $('team').innerHTML = crew.map((_, i) => { const [x, y] = at(i); return `<path class="spoke" style="--d:${i * .1}" d="M280 240L${x} ${y}" stroke="#7d92ff" stroke-width="4"/>`; }).join('')
    + crew.map((t, i) => { const [x, y] = at(i); return `<g class="pop" style="--d:${.2 + i * .1}"><rect x="${x - 58}" y="${y - 25}" width="116" height="50" rx="25" fill="${{ F: '#e9ecff', A: '#7d92ff', P: '#7d92ff', T: '#fff' }[t[0]]}"/><text x="${x}" y="${y + 7}" text-anchor="middle" font-size="20" font-weight="700" fill="#1d1647">${t}</text></g>`; }).join('')
    + '<circle cx="280" cy="240" r="58" fill="#ffc63a"/><text x="280" y="249" text-anchor="middle" font-size="27" font-weight="800" fill="#1d1647">Vijay</text>';

  $('pods').innerHTML = '<i></i>'.repeat(24);
  const scale = () => {
    const n = +$('traffic').value;
    [...$('pods').children].forEach((p, i) => { p.className = i < n ? 'up' : ''; });
    $('podcount').textContent = n === 1 ? '1 pod running' : `${n} pods running`;
    $('pods').setAttribute('aria-label', $('podcount').textContent);
  };
  $('traffic').oninput = scale;
  scale();
}

// Scrolling: progress bar, current section, experience scenes
{
  const scenes = [...document.querySelectorAll('.stage .s')], steps = [...$('steps').children];
  const ground = ['#2547d9', '#3b2f8a', '#2547d9', '#1d1647', '#3b2f8a'];
  const links = [...document.querySelectorAll('#nav a[href^="#"]:not(.name)')];
  const parts = links.map(a => document.querySelector(a.hash));
  let active = -1, queued = false;
  const update = () => {
    queued = false;
    const vh = innerHeight, max = document.documentElement.scrollHeight - vh;
    $('progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    if (scrollY < vh && !calm && innerWidth > 860) $('stack').style.setProperty('--gap', 105 + scrollY / vh * 130 + 'px');
    const line = vh * (innerWidth > 860 ? .55 : .72), box = $('steps').getBoundingClientRect();
    $('steps').style.setProperty('--done', clamp((line - box.top) / box.height, 0, 1));
    let i = steps.findLastIndex(s => s.getBoundingClientRect().top < line);
    i = Math.max(0, i);
    if (i !== active) {
      active = i;
      scenes.forEach((s, n) => s.classList.toggle('on', n === i));
      steps.forEach((s, n) => s.classList.toggle('on', n === i));
      $('stage').style.background = ground[i];
    }
    const here = parts.findLastIndex(p => p.getBoundingClientRect().top < vh * .4);
    const end = scrollY > max - 4;
    links.forEach((a, n) => a.classList.toggle('here', n === (end ? links.length - 1 : here)));
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
  // A clipped element never counts as visible, so watch its parent instead.
  document.querySelectorAll('.rise').forEach(el => {
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect(); } }, { rootMargin: '0px 0px -8% 0px' });
    io.observe(el.parentElement);
  });
}

// Classy
{
  const skin = ['#8a5a3c', '#a86f4a', '#6f452d', '#94623f'], shirt = ['#fff', '#7d92ff', '#e9ecff'];
  $('room').innerHTML = Array.from({ length: 12 }, (_, i) => `<button class="seen" aria-pressed="${i !== 6}" aria-label="Desk ${i + 1}, student present"><svg viewBox="0 0 112 100" aria-hidden="true"><g class="kid"><path d="M26 84C26 52 86 52 86 84Z" fill="${shirt[i % 3]}"/><circle cx="56" cy="40" r="17" fill="${skin[i * 3 % 4]}"/><path d="M38 40a18 18 0 0 1 36 0c-8-9-26-9-36 0Z" fill="#0c0825"/></g><rect class="frame" x="29" y="14" width="54" height="52" rx="4"/><path d="M8 80H104V92H8Z" fill="#c98f4b"/></svg></button>`).join('');
  const kids = [...$('room').children];
  const count = () => { $('present').textContent = `${kids.filter(k => k.getAttribute('aria-pressed') === 'true').length} of 12 present`; };
  kids.forEach(k => k.onclick = () => { k.setAttribute('aria-pressed', k.getAttribute('aria-pressed') !== 'true'); count(); });
  kids.forEach((k, i) => k.setAttribute('aria-label', `Desk ${i + 1}, student present`));
  count();
  // The scan line re-checks each column as it passes
  let t;
  if (!calm) whileVisible($('room'), () => { clearInterval(t); t = setInterval(() => {
    const x = document.querySelector('.scan').getBoundingClientRect().left;
    kids.forEach(k => { const r = k.getBoundingClientRect(); k.classList.toggle('seen', !(x > r.left && x < r.left + r.width * .5)); });
  }, 120); }, () => clearInterval(t));
}

// Trader: random candles and the risk gate
{
  let bars = [], price = 100;
  const next = () => { const o = price, c = clamp(o + (Math.random() - .5) * 90, 40, 180); price = c; return { o, c, h: Math.max(o, c) + Math.random() * 12, l: Math.min(o, c) - Math.random() * 12 }; };
  for (let i = 0; i < 19; i++) bars.push(next());
  const draw = () => {
    $('chart').innerHTML = bars.map((b, i) => {
      const x = 18 + i * 29, y = v => 212 - v, color = b.c >= b.o ? '#ffc63a' : '#7d92ff';
      return `<path d="M${x} ${y(b.h)}V${y(b.l)}" stroke="${color}" stroke-width="3"/><rect x="${x - 9}" y="${y(Math.max(b.o, b.c))}" width="18" height="${Math.max(3, Math.abs(b.c - b.o))}" rx="2" fill="${color}"/>`;
    }).join('');
  };
  draw();
  let t;
  if (!calm) whileVisible($('chart'), () => { clearInterval(t); t = setInterval(() => {
    const b = bars.at(-1); b.c = price = clamp(b.c + (Math.random() - .5) * 26, 40, 180); b.h = Math.max(b.h, b.c); b.l = Math.min(b.l, b.c);
    if (Math.random() < .3) { bars.shift(); bars.push(next()); }
    draw();
  }, 260); }, () => clearInterval(t));

  const gate = document.querySelector('.gate');
  let run = 0;
  const send = async big => {
    const me = ++run, w = $('track').clientWidth, token = $('token');
    token.getAnimations().forEach(a => a.cancel());
    $('order').textContent = 'Checking the order';
    const go = (from, to, ms) => token.animate([{ left: from + 'px', opacity: 1, transform: `scale(${big ? 1.8 : 1})` }, { left: to + 'px', opacity: 1, transform: `scale(${big ? 1.8 : 1})` }], { duration: calm ? 1 : ms, easing: 'cubic-bezier(.4,0,.2,1)', fill: 'forwards' }).finished.catch(() => {});
    const before = w / 2 - gate.offsetWidth / 2 - 20;
    await go(30, before, 800);
    if (me !== run) return;
    if (big) {
      gate.classList.remove('no'); void gate.offsetWidth; gate.classList.add('no');
      $('order').textContent = 'Blocked. It never reached the broker.';
      await go(before, 30, 600);
    } else {
      await go(before, w - 40, 900);
      if (me !== run) return;
      $('order').textContent = 'Passed the checks and went to the broker.';
    }
    if (me === run) token.getAnimations().forEach(a => a.cancel());
  };
  $('ok').onclick = () => send(false);
  $('big').onclick = () => send(true);
}

// Sketch to photo: a wipe between two drawings
{
  const easel = $('easel'), slide = $('reveal');
  const set = v => easel.style.setProperty('--at', v + '%');
  slide.oninput = () => { cancelAnimationFrame(raf); played = true; set(slide.value); };
  const buttons = [...$('hair').children];
  const dye = b => {
    buttons.forEach(x => x.setAttribute('aria-pressed', x === b));
    easel.style.setProperty('--hair', b.dataset.c);
    easel.style.setProperty('--shine', b.dataset.s);
  };
  buttons.forEach(b => b.onclick = () => dye(b));
  dye(buttons[0]);
  // The first time it shows, the photo sweeps in over the sketch
  let raf, played = calm;
  set(calm ? 50 : 0);
  if (!calm) new IntersectionObserver(([e], io) => {
    if (!e.isIntersecting) return;
    io.disconnect();
    const t0 = performance.now();
    const step = now => {
      if (played) return;
      const k = clamp((now - t0 - 300) / 1800, 0, 1), v = 62 * (1 - (1 - k) ** 3);
      set(v); slide.value = v;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }, { threshold: .5 }).observe(easel);
}

// InfinityCast: the viewer repeats the host a moment later
{
  const h = $('host'), v = $('viewer'), hc = h.getContext('2d'), vc = v.getContext('2d');
  let points = [], drawing = false, touched = false, raf, last = 0, pen = 0;
  const lag = 260, life = 5000;
  const paint = (c, at) => {
    c.clearRect(0, 0, 520, 400);
    c.lineCap = 'round'; c.lineWidth = 11;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      if (b.t > at || b.pen !== a.pen) continue;
      c.globalAlpha = clamp(1 - (at - b.t) / life, 0, 1);
      c.strokeStyle = b.pen % 2 ? '#7d92ff' : '#ffc63a';
      c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke();
    }
    c.globalAlpha = 1;
    const p = points.findLast(q => q.t <= at);
    if (p) { c.fillStyle = '#fff'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x + 10, p.y + 36); c.lineTo(p.x + 17, p.y + 21); c.lineTo(p.x + 33, p.y + 18); c.fill(); }
  };
  const frame = now => {
    if (!touched && now - last > 16) {
      last = now;
      const a = now / 900;
      points.push({ x: 260 + Math.sin(a) * 180 + Math.sin(a * 2.7) * 28, y: 195 + Math.sin(a * 2) * 110, t: now, pen });
    }
    while (points.length && now - points[0].t > life + lag) points.shift();
    paint(hc, now); paint(vc, now - lag);
    raf = requestAnimationFrame(frame);
  };
  const add = e => { const r = h.getBoundingClientRect(); points.push({ x: (e.clientX - r.left) / r.width * 520, y: (e.clientY - r.top - 22) / (r.height - 22) * 400, t: performance.now(), pen }); };
  h.addEventListener('pointerdown', e => { if (!touched) points = []; touched = true; drawing = true; pen++; add(e); });
  h.addEventListener('pointermove', e => { if (drawing) add(e); });
  addEventListener('pointerup', () => { drawing = false; });
  addEventListener('pointercancel', () => { drawing = false; });
  if (calm) touched = true;
  whileVisible(h, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(frame); }, () => cancelAnimationFrame(raf));
}

// clipwin
{
  const clips = ['npm run build', 'Leaf pattern', 'Meeting moved to 4 pm', 'git push origin main'];
  const list = $('clips'), popup = $('popup');
  const show = () => {
    const q = $('find').value.trim().toLowerCase();
    list.replaceChildren(...clips.filter(c => c.toLowerCase().includes(q)).map(c => {
      const b = document.createElement('button');
      b.textContent = c === 'Leaf pattern' ? 'Image' : c;
      if (c === 'Leaf pattern') { b.className = 'pic'; b.setAttribute('aria-label', 'Image, leaf pattern'); }
      b.onclick = () => { toggle(false); $('copied').textContent = c === 'Leaf pattern' ? 'The image is ready to paste. That was the whole point.' : `“${c}” is ready to paste.`; $('keys').focus({ preventScroll: true }); };
      return b;
    }));
    if (!list.children.length) list.textContent = 'Nothing matches.';
  };
  const toggle = open => { popup.classList.toggle('shut', !open); $('keys').setAttribute('aria-expanded', open); if (open) { $('find').value = ''; show(); } };
  $('keys').onclick = () => toggle(popup.classList.contains('shut'));
  $('find').oninput = show;
  popup.addEventListener('keydown', e => { if (e.key === 'Escape') { toggle(false); $('keys').focus(); } });
  show();
}

// Panels cover each other, so bring one back when the keyboard moves into it
{
  const panels = [...document.querySelectorAll('article')];
  panels.forEach((a, i) => a.addEventListener('focusin', e => {
    const r = e.target.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
    if (!hit || a.contains(hit) || getComputedStyle(a).position !== 'sticky') return;
    const first = panels[0].previousElementSibling.getBoundingClientRect().bottom + scrollY;
    scrollTo({ top: first + panels.slice(0, i).reduce((t, p) => t + p.offsetHeight - 36, 0) - 48, behavior: 'instant' });
  }));
}
