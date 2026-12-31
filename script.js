const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (n, a, b) => Math.min(b, Math.max(a, n));

// Runs start() while an element is on screen and stop() when it leaves.
function whileVisible(el, start, stop) {
  new IntersectionObserver(([e]) => e.isIntersecting ? start() : stop()).observe(el);
}

// The moving light behind the first and last screens (WebGL, with a still CSS gradient if it is missing)
{
  const code = `precision highp float; uniform vec2 size, mouse; uniform float t;
    float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * f * (f * (f * 6. - 15.) + 10.);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    void main() {
      vec2 p = gl_FragCoord.xy / size;
      vec2 q = p + (mouse - .5) * .12;
      float a = noise(q * 1.5 + vec2(t * .06, -t * .04)), b = noise(q * 1.8 + vec2(-t * .05, t * .07) + 7.);
      q += (vec2(a, b) - .5) * .75;
      vec3 c = mix(vec3(.08, .16, .48), vec3(.10, .66, .70), smoothstep(.02, .48, q.x));
      c = mix(c, vec3(.98, .72, .60), smoothstep(.42, .78, q.x) * smoothstep(-.1, .55, q.y));
      c = mix(c, vec3(.86, .22, .46), smoothstep(.66, 1.02, q.x + (b - .5) * .3));
      c = mix(c, vec3(.36, .10, .46), smoothstep(.55, -.1, q.y) * .85);
      c *= .92 + .34 * a;
      gl_FragColor = vec4(c + (hash(gl_FragCoord.xy + t) - .5) / 220., 1);
    }`;
  const light = box => {
    const canvas = box.firstElementChild, gl = canvas.getContext('webgl', { antialias: false });
    if (!gl) return canvas.remove();
    const program = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, 'attribute vec2 p; void main() { gl_Position = vec4(p, 0, 1); }'], [gl.FRAGMENT_SHADER, code]]) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, src); gl.compileShader(shader); gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return canvas.remove();
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
    const u = n => gl.getUniformLocation(program, n), size = u('size'), mouse = u('mouse'), time = u('t');
    let raf, mx = .5, my = .5, x = .5, y = .5;
    const draw = now => {
      x += (mx - x) * .03; y += (my - y) * .03;
      gl.uniform2f(size, canvas.width, canvas.height); gl.uniform2f(mouse, x, y); gl.uniform1f(time, 20 + now / 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const loop = now => { draw(now); raf = requestAnimationFrame(loop); };
    // The picture is soft, so a small canvas looks the same and costs little
    new ResizeObserver(() => { canvas.width = Math.max(2, box.clientWidth / 2.5); canvas.height = Math.max(2, box.clientHeight / 2.5); gl.viewport(0, 0, canvas.width, canvas.height); draw(calm ? 0 : performance.now()); }).observe(box);
    if (calm) return;
    addEventListener('pointermove', e => { mx = e.clientX / innerWidth; my = 1 - e.clientY / innerHeight; }, { passive: true });
    whileVisible(box, () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(loop); }, () => cancelAnimationFrame(raf));
  };
  light($('sky')); light($('dusk'));
}

// Entrances, one after another within a group, and numbers that count up
{
  const count = el => {
    const to = +el.dataset.to, t0 = performance.now();
    const step = now => { const k = clamp((now - t0 - 300) / 1500, 0, 1); el.textContent = Math.round(to * (1 - (1 - k) ** 4)); if (k < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  };
  const io = new IntersectionObserver(entries => {
    let n = 0;
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      io.unobserve(e.target);
      e.target.style.setProperty('--n', n++);
      e.target.classList.add('in');
      if (!calm) e.target.querySelectorAll('[data-to]').forEach(count);
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll('.r').forEach(el => io.observe(el));
  document.querySelectorAll('.crew i').forEach((el, i) => { el.style.setProperty('--q', i); el.style.setProperty('--p', i / 6 * 100 + '%'); });
}

// Pods follow the traffic
{
  $('pods').innerHTML = Array.from({ length: 24 }, (_, i) => `<i style="--p:${i % 12 / 11 * 100}%"></i>`).join('');
  const scale = () => {
    const n = +$('traffic').value;
    [...$('pods').children].forEach((p, i) => { p.className = i < n ? 'up' : ''; });
    $('podcount').textContent = n === 1 ? '1 pod running' : `${n} pods running`;
    $('pods').setAttribute('aria-label', $('podcount').textContent);
  };
  $('traffic').oninput = scale;
  scale();
}

// Scrolling: the hero settles back, the menu and the career list follow, project cards stack
{
  const menu = [...document.querySelectorAll('#nav a[href^="#"]:not(.name)')], parts = menu.map(a => document.querySelector(a.hash));
  const jobs = [...document.querySelectorAll('#rail a')], roles = [...$('roles').children], cards = [...$('deck').children];
  cards.forEach((c, i) => c.style.setProperty('--i', i));
  let at = scrollY, raf = 0, job = -1;
  const last = (list, line) => list.findLastIndex(e => e.getBoundingClientRect().top < line);
  const place = () => {
    raf = 0;
    const vh = innerHeight;
    at += (scrollY - at) * (calm ? 1 : .14);
    if (Math.abs(scrollY - at) < .5) at = scrollY;
    const p = clamp(at / vh, 0, 1);
    if (!calm) {
      $('sky').style.clipPath = `inset(0 ${p * 5}vw ${p * 8}vh round ${p * 48}px)`;
      $('hello').style.transform = `translateY(${p * 90}px)`;
      $('hello').style.opacity = 1 - p * 1.3;
      const stacked = getComputedStyle(cards[0]).position === 'sticky';
      cards.forEach((c, i) => {
        const next = cards[i + 1];
        if (!stacked || !next) { c.style.transform = ''; return; }
        const k = clamp(1 - (next.getBoundingClientRect().top - 100) / (vh * .8), 0, 1);
        c.style.transform = k ? `scale(${1 - k * .05})` : '';
        c.style.filter = k ? `brightness(${1 - k * .45})` : '';
      });
    }
    if (at !== scrollY) raf = requestAnimationFrame(place);
  };
  const follow = () => {
    $('nav').classList.toggle('solid', scrollY > 40);
    const here = last(parts, innerHeight * .45);
    menu.forEach((a, i) => a.classList.toggle('here', i === here));
    const j = Math.max(0, last(roles, innerHeight * .45));
    if (j !== job) {
      job = j;
      jobs.forEach((a, i) => { a.classList.toggle('here', i === j); a.toggleAttribute('aria-current', i === j); });
      const li = jobs[j].parentElement;
      $('mark').style.transform = `translateY(${li.offsetTop}px)`;
      $('mark').style.height = li.offsetHeight + 'px';
    }
    if (!raf) raf = requestAnimationFrame(place);
  };
  addEventListener('scroll', follow, { passive: true });
  addEventListener('resize', () => { job = -1; follow(); });
  document.fonts?.ready.then(() => { job = -1; follow(); });
  follow();

  // Cards cover each other, so bring one back when the keyboard moves into it
  cards.forEach((c, i) => c.addEventListener('focusin', e => {
    if (!e.target.matches(':focus-visible') || getComputedStyle(c).position !== 'sticky') return;
    setTimeout(() => {
      const r = e.target.getBoundingClientRect(), hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
      if (hit && c.contains(hit)) return;
      const first = $('deck').getBoundingClientRect().top + scrollY;
      scrollTo({ top: first + cards.slice(0, i).reduce((t, p) => t + p.offsetHeight + 40, 0) - 90, behavior: 'instant' });
    });
  }));

}

// Classy
{
  const skin = ['#8a5a3c', '#a86f4a', '#6f452d', '#94623f'], shirt = ['#e9e9ee', '#4a78d0', '#c9c9d2'];
  $('room').innerHTML = Array.from({ length: 12 }, (_, i) => `<button class="seen" aria-pressed="${i !== 6}" aria-label="Desk ${i + 1}, student present"><svg viewBox="0 0 112 100" aria-hidden="true"><g class="kid"><path d="M26 84C26 52 86 52 86 84Z" fill="${shirt[i % 3]}"/><circle cx="56" cy="40" r="17" fill="${skin[i * 3 % 4]}"/><path d="M38 40a18 18 0 0 1 36 0c-8-9-26-9-36 0Z" fill="#0b0b0d"/></g><rect class="frame" x="29" y="14" width="54" height="52" rx="4"/><path d="M8 80H104V92H8Z" fill="#3a3a42"/></svg></button>`).join('');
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
      const x = 18 + i * 29, y = v => 192 - v, color = b.c >= b.o ? '#45d3cd' : '#ff5c8a';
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
    gate.classList.remove('no');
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
    c.lineCap = 'round'; c.lineWidth = 9;
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1], b = points[i];
      if (b.t > at || b.pen !== a.pen) continue;
      c.globalAlpha = clamp(1 - (at - b.t) / life, 0, 1);
      c.strokeStyle = b.pen % 2 ? '#45d3cd' : '#ff5c8a';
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
  const add = e => { const r = h.getBoundingClientRect(); points.push({ x: (e.clientX - r.left) / r.width * 520, y: (e.clientY - r.top - 18) / (r.height - 18) * 400, t: performance.now(), pen }); };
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
