{
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)];
const calm = window.calm;
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
document.documentElement.classList.add('js');

/* ---- entrances ---- */
const seen = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in'); seen.unobserve(e.target);
  setTimeout(() => e.target.classList.add('done'), 1500);
  if (e.target.dataset.go) e.target.dispatchEvent(new Event('go'));
}), { threshold: .12 });
const rise = (els, step = .09) => els.forEach((el, i) => { el.classList.add('rise'); el.style.setProperty('--d', i * step + 's'); seen.observe(el); });

/* ---- numbers count up ---- */
const count = (el, to, fmt = n => n.toLocaleString('en-US')) => {
  if (calm.matches) { el.textContent = fmt(to); return; }
  const t0 = performance.now(), ms = 1500;
  const f = t => { const k = clamp((t - t0) / ms); el.textContent = fmt(Math.round(to * (1 - (1 - k) ** 4))); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
};

/* ---- video data: edit videos.js to add or change a video ---- */
const ytid = u => (String(u).match(/(?:v=|embed\/|shorts\/|live\/|youtu\.be\/)([\w-]{11})/) || [])[1];
const tidy = t => t.replace(/ — (\d\d)$/, ' $1').replace(/ — /g, ', ');
const cats = WORK.map(c => ({ ...c, videos: c.videos.filter(v => ytid(v.url)).map(v => ({ id: ytid(v.url), url: v.url, title: tidy(v.title), tall: v.vertical || /\/shorts\//.test(v.url), cover: v.cover })) })).filter(c => c.videos.length);
const facts = $$('.quotes figure'); facts.forEach(f => { const b = $('[data-p]', f); if (b) { f.dataset.go = 1; f.addEventListener('go', () => count(b, +b.dataset.p)); } });
const total = new Set(cats.flatMap(c => c.videos.map(v => v.id))).size;
$('#total').dataset.count = total; $('#total').textContent = total;
$$('[data-count]').forEach(b => setTimeout(() => count(b, +b.dataset.count), 900));

/* ---- work rail ---- */
const rail = $('#rail'), tabs = $('#tabs');
const sharp = (img, v) => {            // swap in YouTube's large cover when it can be reached
  const names = v.tall ? ['oardefault', 'oar2'] : ['maxresdefault'];
  const next = () => { const n = names.shift(); if (!n) return; const t = new Image(); t.onload = () => t.naturalWidth > 200 ? img.src = t.src : next(); t.onerror = next; t.src = `https://i.ytimg.com/vi/${v.id}/${n}.jpg`; };
  next();
};
const framed = /claude/.test(location.hostname);   // the preview blocks outside pictures and players
const show = c => {
  $('#blurb').textContent = c.blurb.replace(/ — /g, ': ');
  $$('button', tabs).forEach(b => b.setAttribute('aria-pressed', b.dataset.id === c.id));
  rail.innerHTML = c.videos.map((v, i) => `<article class="card" style="--r:${v.tall ? .5625 : 1.7778}"><a class="shot" data-i="${i}" href="${esc(v.url)}" target="_blank" rel="noopener" aria-label="Play ${esc(v.title)}"><img alt="" src="${esc(v.cover || `thumbs/${v.id}.jpg`)}"><span class="play"><svg viewBox="0 0 18 18" width="18"><path d="M5 2.5v13l10.5-6.5z"/></svg></span></a><h3>${esc(v.title)}</h3></article>`).join('');
  rail.scrollTo({ left: 0, behavior: 'instant' });
  $$('.card', rail).forEach((el, i) => {
    const v = c.videos[i], img = $('img', el);
    img.onerror = () => { img.onerror = null; img.src = `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`; };
    if (!framed) sharp(img, v);
    if (!calm.matches) el.animate([{ transform: `translateX(${120 + i * 40}px) rotateY(-28deg)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 1100, delay: i * 60, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
    $('.shot', el).onclick = e => { if (framed || !/^https?:/.test(location.protocol)) return; e.preventDefault(); play(v); };
  });
  arrows();
};
tabs.innerHTML = cats.map(c => `<button type="button" data-id="${esc(c.id)}">${esc(c.name.replace(/ videos$/, ''))}</button>`).join('');
tabs.onclick = e => { const b = e.target.closest('button'); if (b) show(cats.find(c => c.id === b.dataset.id)); };
const arrows = () => { $('#prev').disabled = rail.scrollLeft < 8; $('#next').disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 8; };
const slide = d => rail.scrollBy({ left: d * rail.clientWidth * .7, behavior: calm.matches ? 'instant' : 'smooth' });
$('#prev').onclick = () => slide(-1); $('#next').onclick = () => slide(1);
rail.addEventListener('scroll', arrows, { passive: true });
rail.onkeydown = e => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); slide(e.key === 'ArrowRight' ? 1 : -1); } };
show(cats[0]);

const box = $('#player');
const play = v => { $('#frame').innerHTML = `<iframe style="--r:${v.tall ? .5625 : 1.7778}" src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&playsinline=1" title="${esc(v.title)}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin"></iframe>`; box.showModal(); };
box.addEventListener('close', () => $('#frame').innerHTML = '');
$('#close').onclick = () => box.close(); box.onclick = e => { if (e.target === box) box.close(); };

/* ---- plans ---- */
$('#plans').innerHTML = [
  ['First Cut', 360, ['8 short videos', 'Styled captions', 'One brand template', 'Delivered in 72 hours']],
  ['Clean Cut', 760, ['16 short videos', '2 full podcast episodes', 'Thumbnails and titles', 'Delivered in 48 hours'], 1],
  ['Full Cut', 1450, ['28 short videos', '4 full podcast episodes', 'Motion graphics and intro', 'A dedicated editor']]
].map(([n, p, l, m]) => `<article class="plan glass${m ? ' main' : ''}" data-go="1"><h3>${n}</h3><div class="price">$<span data-p="${p}">${p.toLocaleString('en-US')}</span><small> a month</small></div><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul><a class="btn${m ? ' white' : ''}" href="#start">Choose ${n}</a></article>`).join('');
$$('.plan').forEach(p => p.addEventListener('go', () => { const s = $('[data-p]', p); count(s, +s.dataset.p); }));

/* ---- cards lean toward the pointer ---- */
if (matchMedia('(hover:hover)').matches) {
  const lean = e => {
    if (calm.matches) return;
    const el = e.target.closest?.('.shot,.plan'); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = el.matches('.plan') ? 7 : 11;
    el.style.setProperty('--ry', (x - .5) * k + 'deg'); el.style.setProperty('--rx', (.5 - y) * k + 'deg');
    el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
  };
  document.addEventListener('pointermove', lean, { passive: true });
  document.addEventListener('pointerout', e => { const el = e.target.closest?.('.shot,.plan'); if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } });
}

/* ---- the cut demo: [words, seconds, cut?] ---- */
const take = [['So,', .5, 1], ['um,', .8, 1], ['people decide', 1.1], ['…', 1.4, 1], ['like,', .6, 1], ['in the first', .9], ['uh,', .7, 1], ['three seconds', 1.2], ['…', 1.6, 1], ['you know,', .8, 1], ['whether to stay.', 1.3]];
const raw = take.reduce((a, t) => a + t[1], 0), clean = take.reduce((a, t) => a + (t[2] ? 0 : t[1]), 0);
const track = $('#track'), line = $('#headline'), clock = $('#clock'), state = $('#state'), cutBtn = $('#cutBtn');
$('#script').innerHTML = take.map(t => `<span class="${t[2] ? 'x' : ''}">${t[0]}</span>`).join(' ');
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
line.insertAdjacentHTML('beforebegin', take.map(t => `<div class="clip${t[2] ? ' x' : ''}">${Array.from({ length: Math.round(t[1] * 13) }, () => `<i style="height:${t[0] === '…' ? 4 + rnd() * 5 : 18 + rnd() * 62}%"></i>`).join('')}</div>`).join(''));
const clips = $$('.clip', track), words = $$('#script span');
const size = () => { const w = track.clientWidth - 16 - clips.length * (innerWidth < 601 ? 2 : 4); clips.forEach((c, i) => c.style.width = w * take[i][1] / raw + 'px'); };
new ResizeObserver(size).observe(track);
const sec = s => `0:${s.toFixed(1).padStart(4, '0')}`;
let run = 0, isCut = false;
const reset = () => { run++; isCut = false; clips.forEach(c => c.classList.remove('gone')); words.forEach(w => w.classList.remove('gone')); line.style.left = '0px'; clock.textContent = sec(raw); state.textContent = 'Raw take'; cutBtn.textContent = 'Make the cut'; };
const finish = () => { isCut = true; state.textContent = `Clean cut, was ${sec(raw)}`; clock.textContent = sec(clean); cutBtn.textContent = 'Show the raw take'; };
const cut = () => {
  reset(); const me = run;
  if (calm.matches) { clips.forEach((c, i) => { if (take[i][2]) { c.classList.add('gone'); words[i].classList.add('gone'); } }); finish(); line.style.left = clips.at(-1).offsetLeft + clips.at(-1).offsetWidth + 'px'; return; }
  cutBtn.textContent = 'Cutting'; let i = 0, x = 8, left = raw, last = performance.now(), hold = 0;
  const f = t => {
    if (me !== run) return; const dt = Math.min(50, t - last); last = t;
    if (hold > 0) hold -= dt;
    else {
      const c = clips[i], w = c.offsetWidth;
      if (take[i][2]) { c.classList.add('gone'); words[i].classList.add('gone'); left -= take[i][1]; clock.textContent = sec(left); hold = 330; i++; }
      else { const a = c.offsetLeft; x = Math.max(x, a) + dt * track.clientWidth / 2600; if (x >= a + w) { x = a + w; i++; } }
      line.style.left = x + 'px';
      if (i >= take.length) return finish();
    }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
};
reset(); cutBtn.onclick = () => isCut ? reset() : cut();
const ed = $('#editor'); ed.dataset.go = 1; ed.addEventListener('go', () => setTimeout(cut, 1200));

/* ---- question box ---- */
const qa = [
  ['How fast do you deliver?', 'Short videos come back in 48 to 72 hours, depending on your plan. Full episodes take a little longer and we agree the date before we start.'],
  ['What does it cost?', 'Plans start at $360 a month for 8 short videos. One-off projects are quoted before any work begins.'],
  ['How do I send footage?', 'Share a Google Drive, Dropbox or Frame.io link. We confirm once everything has arrived.'],
  ['Can I talk to a person?', 'Of course. Message +92 318 6064612 on WhatsApp or email najaf9159@gmail.com and we will pick it up from there.']];
const log = $('#log'), say = (t, me) => { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.textContent = t; log.append(d); log.scrollTo({ top: 9e9, behavior: 'smooth' }); return d; };
say('Hi, this is the CleanTheCut assistant. What would you like to know?'); say(qa[0][0], 1); say(qa[0][1]);
$('#asks').innerHTML = qa.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
// The assistant's address. Leave it empty to use only the ready answers above.
const CHAT_URL = 'https://cleanthecut-assistant.motionme-9b01d1.workers.dev/';
$('#aiNote').hidden = !CHAT_URL;
const history = []; let busy = false;
const canned = q => {
  const hit = [[/how fast|deliver|turnaround|long|hours|days|time/i, 0], [/cost|price|much|plan|package|budget|\$/i, 1], [/footage|upload|drive|dropbox|frame|send/i, 2], [/person|human|talk|call|whatsapp|contact|email/i, 3]].find(h => h[0].test(q));
  return hit ? qa[hit[1]][1] : 'I am not sure about that one. Message +92 318 6064612 on WhatsApp or email najaf9159@gmail.com and a person will answer.';
};
const reply = async q => {
  if (!CHAT_URL || framed) { await new Promise(r => setTimeout(r, calm.matches ? 0 : 900)); return canned(q); }
  try {
    const r = await fetch(CHAT_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ messages: history.slice(-9) }) });
    const d = await r.json(); if (!r.ok || !d.reply) throw new Error(d.error); return d.reply;
  } catch { return canned(q); }
};
const ask = async q => {
  q = q.trim(); if (!q || busy) return; busy = true; $('#typeForm button').disabled = true;
  say(q, 1); history.push({ role: 'user', content: q });
  const d = say(''); d.classList.add('dots'); d.innerHTML = '<i></i><i></i><i></i>'; log.scrollTop = 9e9;
  const a = await reply(q); d.remove(); say(a); history.push({ role: 'assistant', content: a });
  busy = false; $('#typeForm button').disabled = false;
};
$('#asks').onclick = e => { const b = e.target.closest('button'); if (b) ask(qa[b.dataset.i][0]); };
$('#typeForm').onsubmit = e => { e.preventDefault(); if (busy) return; const i = $('#typed'); ask(i.value); i.value = ''; };

/* ---- chat button: opens the same chat over any section ---- */
const pop = $('#pop'), launch = $('#launch'), chat = $('#chat'), chatHome = $('#chatHome');
const openChat = v => {
  if (v === !pop.hidden) return;
  pop.hidden = !v; launch.setAttribute('aria-expanded', v); launch.classList.toggle('open', v);
  (v ? pop : chatHome).append(chat); log.scrollTop = 9e9;
  if (v) { if (matchMedia('(hover:hover)').matches) $('#typed').focus({ preventScroll: true }); } else launch.focus({ preventScroll: true });
};
launch.onclick = () => openChat(pop.hidden); $('#chatClose').onclick = () => openChat(false);
addEventListener('keydown', e => { if (e.key === 'Escape' && !pop.hidden) openChat(false); });
new IntersectionObserver(e => { const v = e[0].isIntersecting; launch.classList.toggle('away', v && pop.hidden); }, { threshold: .35 }).observe(chatHome);

/* ---- ticker, process line, closing mark, timeline dock: all follow the scroll ---- */
const lineup = ['Podcasts', 'Shorts', 'Reels', 'Ads', 'UGC', 'Documentary', 'Real estate', 'Motion'];
const one = lineup.map(s => `${s}<svg><use href="#mark"/></svg>`).join(''); $('#ticker').innerHTML = one + one;
const parts = [['top', 'Intro', 3], ['cut', 'The cut', 2], ['work', 'Work', 3], ['process', 'Process', 2], ['packages', 'Plans', 3], ['proof', 'Proof', 2], ['ask', 'Ask', 2], ['start', 'Start', 2]];
const dock = $('#dock'); dock.innerHTML = parts.map(p => `<a href="#${p[0]}" style="flex:${p[2]}" aria-label="${p[1]}">${p[1]}</a>`).join('') + '<i></i>';
const chips = $$('a', dock), pin = $('i', dock), secs = parts.map(p => $('#' + p[0])), steps = $('#steps'), lis = $$('li', steps);
const navs = $$('.nav nav a'), bl = $('#bl'), br = $('#br'), tick = $('#ticker'), end = $('#start');
let tops = [], half = 1, tx = 0, prevY = scrollY, vel = 0, dirty = true;
const measure = () => { tops = secs.map(s => s.getBoundingClientRect().top + scrollY); half = tick.scrollWidth / 2; dirty = true; };
new ResizeObserver(measure).observe(document.body);
addEventListener('scroll', () => dirty = true, { passive: true });
const paint = () => {
  const y = scrollY, vh = innerHeight; $('.nav').classList.toggle('small', y > 200); dock.classList.toggle('away', y < 160);
  const at = y + vh * .45, max = document.documentElement.scrollHeight - vh;
  let k = 0; tops.forEach((t, i) => { if (at >= t) k = i; }); if (y >= max - 4) k = tops.length - 1;
  const a = tops[k], b = tops[k + 1] ?? max + vh * .45, c = chips[k];
  pin.style.transform = `translateX(${c.offsetLeft - 7 + clamp(k ? (at - a) / (b - a) : (at - vh * .45) / (b - vh * .45)) * c.offsetWidth}px)`;
  chips.forEach((e, i) => e.classList.toggle('on', i === k)); navs.forEach(n => n.classList.toggle('on', n.hash === '#' + parts[k][0]));
  const r = steps.getBoundingClientRect(), p = clamp((vh * .82 - r.top) / (vh * .5 + r.height * .3)); steps.style.setProperty('--p', p);
  lis.forEach((l, i) => l.classList.toggle('on', p > i / 5 + .02));
  const e = calm.matches ? 1 : clamp((vh * .9 - end.getBoundingClientRect().top) / (vh * .75)), o = (1 - e) ** 2;
  bl.setAttribute('transform', `translate(${3.05 - o * 26} ${-.7 - o * 34}) rotate(${-o * 24} 50 50)`); br.setAttribute('transform', `translate(${-3.05 + o * 26} ${.7 + o * 34}) rotate(${o * 24} 50 50)`);
};
const loop = () => {
  if (dirty) { dirty = false; paint(); }
  if (!calm.matches) { vel += ((scrollY - prevY) - vel) * .1; prevY = scrollY; tx -= .9 + vel * .5; if (tx < -half) tx += half; if (tx > 0) tx -= half; tick.style.transform = `translate3d(${tx}px,0,0)`; }
  requestAnimationFrame(loop);
};
measure(); loop();

/* ---- motion switch, only for devices that ask for less motion ---- */
const sw = $('#motion');
if (calm.asks) { const label = () => { sw.textContent = calm.matches ? 'Turn on motion' : 'Turn off motion'; sw.classList.toggle('done', !calm.matches); }; sw.hidden = false; label();
  sw.onclick = () => { calm.set(!calm.matches); label(); if (calm.matches) tick.style.transform = 'none'; prevY = scrollY; vel = 0; dirty = true; if (!calm.matches) $$('[data-count]').forEach(b => count(b, +b.dataset.count)); }; }

/* ---- what rises in ---- */
$$('.head').forEach(h => rise([h])); rise([ed]); rise(lis, .1); rise($$('.plan'), .12); rise($$('.quotes figure'), .12); rise([$('.ask>div'), chatHome], .15); rise([$('.start h2'), $('.start .row')], .12);
}
