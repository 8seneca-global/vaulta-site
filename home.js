/* Vaulta home page. No libraries, no requests, no storage. The page is complete without this file. */
(() => {
  const $ = (id) => document.getElementById(id);
  const W = JSON.parse($('words').textContent), vi = W.lang === 'vi';
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => still.matches;
  document.documentElement.classList.toggle('live', !calm());
  still.addEventListener('change', () => document.documentElement.classList.toggle('live', !calm()));

  /* ---------- the film: poster first, sound and controls once someone presses play */
  const film = $('bob'), coin = $('film-coin'), play = $('film-play'), note = $('film-note');
  const rest = () => { film.controls = false; coin.hidden = play.hidden = false; play.style.visibility = ''; note.textContent = W.filmNote; };
  const start = () => {
    film.controls = true; coin.hidden = true; play.style.visibility = 'hidden';
    film.play().then(() => { note.textContent = W.playing; film.focus({ preventScroll: true }); }).catch((e) => { if (e.name === 'AbortError') return; rest(); note.textContent = W.filmErr; });
    film.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  };
  rest(); coin.onclick = play.onclick = start;
  film.addEventListener('ended', () => { film.load(); rest(); });

  // The film's own English captions sit low in the picture, so the Vietnamese ones go to the top.
  const track = film.querySelector('track');
  if (vi) track.addEventListener('load', () => { for (const c of track.track.cues) if (c.line === 'auto') { c.snapToLines = false; c.line = 6; } });

  /* ---------- the tower. One unit is $1,000 or 10 million dong. */
  const stage = $('stage'), tower = $('tower'), rider = $('rider'), hop = rider.firstElementChild;
  const slab = Object.fromEntries([...tower.querySelectorAll('.slab')].map((e) => [e.dataset.c, e]));
  const ORDER = ['property', 'stocks', 'crypto', 'cash', 'gold', 'vehicle'];
  const STEPS = [{}, { property: 100 }, { property: 100, stocks: 48 }, { property: 100, stocks: 48, crypto: 21, cash: 15, gold: 10 }, { property: 100, stocks: 48, crypto: 21, cash: 15, gold: 10, loan: 35 }];
  STEPS.push({ ...STEPS[4] });
  const money = (u) => (vi ? `${Math.round(u * 1e7 / 1e6) * 1e6}`.replace(/\B(?=(\d{3})+$)/g, '.') + ' ₫' : '$' + Math.round(u * 1000).toLocaleString('en-US'));
  const brief = (u) => (vi ? (u >= 100 ? `${(u / 100).toLocaleString('de-DE')} tỷ ₫` : `${u * 10} tr ₫`) : money(u));
  const sum = (h) => ORDER.reduce((a, c) => a + (h[c] || 0), 0);
  let now = { ...STEPS[4] }, timers = [], shown = 159, counter = 0;

  function count(to) {
    cancelAnimationFrame(counter);
    const from = shown, t0 = performance.now();
    if (calm()) { shown = to; $('worth').textContent = money(to); return; }
    const tick = (t) => { const k = Math.min(1, (t - t0) / 520), e = 1 - (1 - k) ** 3; shown = from + (to - from) * e; $('worth').textContent = money(shown); if (k < 1) counter = requestAnimationFrame(tick); };
    counter = requestAnimationFrame(tick);
  }
  /** Whole percentages that always add up to 100. */
  function shares(h) {
    const total = sum(h) || 1, rows = ORDER.filter((c) => h[c]).map((c) => { const p = h[c] / total * 100; return { c, n: Math.floor(p), r: p % 1 }; });
    let left = rows.length ? 100 - rows.reduce((a, x) => a + x.n, 0) : 0;
    for (const x of [...rows].sort((a, b) => b.r - a.r)) if (left-- > 0) x.n++;
    return Object.fromEntries(rows.map((x) => [x.c, x.n]));
  }
  /** Heights as in the app: by share, with a readable minimum for small ones. */
  const heightOf = (u) => Math.max(11.4, u * 0.445);
  const mood = (m) => { rider.dataset.mood = m; };
  const squash = (el, k = 1) => el.animate([{ transform: 'scale(1)' }, { transform: `scale(${1 + 0.09 * k},${1 - 0.24 * k})`, offset: 0.22 }, { transform: `scale(${1 - 0.03 * k},${1 + 0.07 * k})`, offset: 0.6 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
  const jump = (from) => hop.animate([{ transform: `translateY(${from}px) scale(1.1,.85)` }, { transform: 'translateY(-46px) scale(.95,1.08)', offset: 0.45, easing: 'cubic-bezier(.55,0,.9,.55)' }, { transform: 'translateY(0) scale(1.12,.84)', offset: 0.82 }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.2,.8,.4,1)' });

  function stackTo(next, quiet) {
    timers.forEach(clearTimeout); timers = [];
    const before = now, H = tower.offsetHeight; now = { ...next };
    let base = 0, k = 0; const pct = shares(next), animate = !quiet && !calm();
    for (const c of ORDER) {
      const el = slab[c], had = !!before[c], has = !!next[c];
      el.getAnimations().forEach((a) => a.cancel());
      if (has) {
        const was = parseFloat(el.style.bottom), h = heightOf(next[c]);
        el.hidden = false; el.style.height = h + '%'; el.style.bottom = base + '%'; el.lastElementChild.textContent = pct[c] + '%'; base += h;
        if (!animate) continue;
        if (!had) {
          const wait = k++ * 170;
          el.animate([{ transform: `translateY(${-stage.offsetHeight}px)` }, { transform: 'none' }], { duration: 480, delay: wait, easing: 'cubic-bezier(.55,0,.9,.55)', fill: 'backwards' });
          timers.push(setTimeout(() => { squash(el); ORDER.forEach((o) => o !== c && next[o] && squash(slab[o], 0.3)); }, wait + 480));
        } else if (before[c] !== next[c]) squash(el);
        else if (Math.abs(was - parseFloat(el.style.bottom)) > 0.1) el.animate([{ transform: `translateY(${(parseFloat(el.style.bottom) - was) / 100 * H}px)` }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
      } else if (had && animate) {
        el.animate([{ transform: 'none' }, { transform: `translateY(${-stage.offsetHeight}px)` }], { duration: 420, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => { el.hidden = true; };
      } else el.hidden = true;
    }
    tower.style.scale = base > 102 ? 100 / base : 1;   // room for the number above
    // the loan lands and goes under
    const loan = slab.loan; loan.getAnimations().forEach((a) => a.cancel());
    if (next.loan) { loan.hidden = false; loan.lastElementChild.textContent = brief(next.loan); if (!before.loan && animate) loan.animate([{ transform: `translateY(${-stage.offsetHeight}px)` }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.55,0,.9,.55)', fill: 'backwards' }); }
    else if (before.loan && animate) loan.animate([{ transform: 'none' }, { transform: `translateY(${-stage.offsetHeight * 1.2}px) rotate(14deg)` }], { duration: 620, easing: 'cubic-bezier(.5,0,.8,.4)' }).onfinish = () => { loan.hidden = true; };
    else loan.hidden = true;

    // Penny waits for the last block, then hops on top of it
    const old = parseFloat(rider.style.bottom), wait = !animate ? 0 : k ? 480 + (k - 1) * 170 : next.loan && !before.loan ? 600 : 0;
    const settle = () => {
      rider.style.bottom = base + '%'; mood(next.loan && !before.loan ? 'oops' : k || (before.loan && !next.loan) ? 'happy' : 'wink');
      if (animate) { hop.getAnimations().forEach((a) => a.cancel()); jump((base - old) / 100 * H); }
      count(sum(next) - (next.loan || 0));
      $('have').textContent = brief(sum(next)); $('owe').textContent = '−' + brief(next.loan || 0); $('owe-chip').hidden = !next.loan;
      timers.push(setTimeout(() => mood('wink'), 1500));
    };
    if (wait) timers.push(setTimeout(settle, wait)); else settle();
  }

  /* ---------- scrolling chooses how much of the tower stands */
  const steps = [...document.querySelectorAll('.step')]; let at = -1, queued = false;
  function look() {
    queued = false;
    const h = innerHeight, line = innerWidth < 900 ? h * 0.86 : h * 0.62; let i = 0;
    steps.forEach((s, n) => { if (s.firstElementChild.getBoundingClientRect().top < line) i = n + 1; });
    if (i === at) return;
    const first = at < 0; at = i;
    if (i === STEPS.length - 1 && !first) { if (JSON.stringify(now) === JSON.stringify(STEPS[4])) return; }
    turn = 0; ready(); stackTo(STEPS[i], first);
  }
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(look); } }, { passive: true });
  addEventListener('resize', look);

  /* ---------- hold to talk */
  const mic = $('mic'), label = $('mic-label'), typed = $('typed'), heard = $('heard');
  let turn = 0, held = false, typing = 0, chars = 0, busy = false;
  const quote = (s) => (vi ? `“${s}”` : `“${s}.”`);
  function ready() { const line = W.lines[turn]; label.textContent = line ? W.hold : W.again; mic.setAttribute('aria-label', line ? `${W.hold}: ${line[0]}` : W.again); typed.textContent = line ? quote(line[0]) : typed.textContent; typed.style.opacity = line ? 0.62 : 1; }
  function press() {
    if (busy || held) return; held = true;
    if (!W.lines[turn]) return;
    busy = true; chars = 0; mic.classList.add('on'); label.textContent = W.let; mood('listen'); typed.style.opacity = 1; typed.textContent = '“';
    const text = W.lines[turn][0];
    typing = setInterval(() => { chars++; typed.textContent = '“' + text.slice(0, chars); if (chars >= text.length) { clearInterval(typing); typing = 0; if (!held) land(); } }, calm() ? 8 : 42);
  }
  function release() {
    if (!held) return; held = false;
    if (!busy) { turn = 0; heard.textContent = W.tryP; stackTo(STEPS[4]); ready(); return; }
    if (!typing) land();
  }
  function land() {
    const [text, c, amount, says] = W.lines[turn]; mic.classList.remove('on'); typed.textContent = quote(text);
    const next = { ...now }; if (amount) next[c] = amount; else delete next[c];
    stackTo(next); heard.textContent = says; turn++;
    label.textContent = W.lines[turn] ? W.hold : W.again;
    setTimeout(() => { busy = false; ready(); }, calm() ? 0 : 1300);
  }
  mic.hidden = label.hidden = false;
  mic.addEventListener('pointerdown', (e) => { if (e.button) return; mic.setPointerCapture(e.pointerId); press(); });
  mic.addEventListener('pointerup', release); mic.addEventListener('pointercancel', release); mic.addEventListener('contextmenu', (e) => e.preventDefault());
  mic.addEventListener('keydown', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) press(); } });
  mic.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); release(); } });
  mic.addEventListener('blur', release);
  // A screen reader sends a click with no pointer: say the whole sentence for it.
  mic.addEventListener('click', (e) => { if (e.detail === 0) { press(); release(); } });
  ready(); look();

  /* ---------- the freedom age. Same sum as project() in src/core/freedom.ts; scripts/brand/check-home.mjs compares the two. */
  function freeAge(i) {
    const monthly = (i.annualReturn - i.inflation) / 100 / 12; let balance = i.savings;
    for (let m = 0; m <= Math.max(0, 90 - i.age) * 12; m++) {
      const year = Math.floor(m / 12), s = i.salary * (1 + i.salaryGrowth / 100) ** year, e = i.expenses * (1 + i.expensesGrowth / 100) ** year;
      if (m > 0) balance = balance * (1 + monthly) + Math.max(s - e, 0);
      const required = e * 12 / 0.04;
      if (required > 0 && balance >= required) return i.age + m / 12;
    }
    return null;
  }
  window.vaultaFreeAge = freeAge;
  const pay = $('pay'), costs = $('costs'), short = (v) => (vi ? `${(v / 1e6).toLocaleString('de-DE')} triệu ₫` : '$' + v.toLocaleString('en-US'));
  let first = null, spin = 0, seen = !('IntersectionObserver' in window) || calm(), told = 0;
  function free() {
    for (const el of [pay, costs]) { el.style.setProperty('--p', (el.value - el.min) / (el.max - el.min) * 100 + '%'); $(el.id + '-out').textContent = short(+el.value); el.setAttribute('aria-valuetext', short(+el.value)); }
    const a = freeAge({ age: 30, salary: +pay.value, salaryGrowth: 5, expenses: +costs.value, expensesGrowth: 3.5, savings: W.savings, annualReturn: 7, inflation: 3.5 });
    const age = a === null ? null : Math.round(a), x = ((age ?? 90) - 30) / 60 * 84; first ??= age;
    $('age').textContent = age ?? '90+'; $('flag-age').textContent = `${W.freeAt} ${age ?? '90+'}`;
    $('flag').style.transform = `translateX(${x}%)`; document.querySelector('.start').style.opacity = x < 16 ? 0 : 1;
    if (seen) { $('roller').style.transform = `translateX(${x}%)`; spin = Math.round(x / 14) * 360; $('ball').style.transform = `rotate(${spin}deg)`; }
    const d = age === null ? null : first - age, S = W.say;
    clearTimeout(told); told = setTimeout(() => { $('verdict').textContent = d === null ? S.never : !d ? S.same : (d > 0 ? (d === 1 ? S.soonerOne : S.sooner) : (d === -1 ? S.laterOne : S.later)).replace('{n}', Math.abs(d)); }, 220);
  }
  pay.oninput = costs.oninput = free; free();
  if (!seen) { $('roller').style.transform = 'translateX(0%)'; new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { seen = true; o.disconnect(); free(); } }, { threshold: 0.6 }).observe(document.querySelector('.road')); }
})();
