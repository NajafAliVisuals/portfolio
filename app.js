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

/* ---- price builder: change prices here (and in the assistant's facts) ---- */
const menu = [
  ['Short or Reel', 'up to 60 sec', 30, 'Shorts'],
  ['Ad or UGC', 'up to 60 sec', 45, 'Ads'],
  ['YouTube video', 'up to 10 min', 80, 'YouTube videos'],
  ['Podcast episode', 'up to 60 min', 90, 'Podcast episodes'],
  ['Motion animation', 'up to 30 sec', 60, 'Animations'],
  ['Real estate video', 'up to 2 min', 50, 'Real estate videos']];
const inside = [                       // what comes with each video, same order as above
  ['A strong first 3 seconds', 'Styled captions', 'Clean voice and music', '9:16, ready to post'],
  ['Hook and call to action', 'Text and product shots', 'Music and sound effects', '9:16, 1:1 or 4:5'],
  ['Story cut, no dead air', 'B-roll, text and zooms', 'Clean voice and music', 'Up to 4K, 16:9'],
  ['Pauses and filler words out', 'Camera switching', 'Noise clean-up, even volume', 'Intro and name titles'],
  ['Your script turned into scenes', 'Your brand colors and logo', 'Music and sound effects', 'Any size you need'],
  ['Best shots in a smooth order', 'Color correction', 'Titles and property details', 'Music, 16:9 or 9:16']];
const off = n => n >= 16 ? .2 : n >= 8 ? .1 : 0;
const qty = [8, 0, 0, 0, 0, 0], money = n => '$' + n.toLocaleString('en-US');
$('#pick').innerHTML = menu.map((m, i) => `<div class="item"><div><strong>${m[0]}</strong><span>${m[1]}</span><button type="button" class="more" data-more="${i}" aria-expanded="${!i}" aria-controls="inc${i}" aria-label="What is included: ${m[0]}">What's included</button></div><em>$${m[2]}</em><div class="step"><button type="button" data-i="${i}" data-d="-1" aria-label="One less ${m[0]}">&minus;</button><input id="q${i}" inputmode="numeric" maxlength="2" value="0" aria-label="How many: ${m[0]}"><button type="button" data-i="${i}" data-d="1" aria-label="One more ${m[0]}">+</button></div><div class="inc${i ? '' : ' open'}" id="inc${i}"><ul>${[...inside[i], 'Revisions'].map(t => `<li>${t}</li>`).join('')}</ul></div></div>`).join('') + '<p class="deal"><b>8 or more videos</b> 10% off <i></i> <b>16 or more</b> 20% off</p>';
$('#quick').innerHTML = [[1, 'Try 1'], [8, '8 Shorts'], [16, '16 Shorts'], [30, '30 Shorts']].map(q => `<button type="button" data-n="${q[0]}">${q[1]}</button>`).join('');
let shown = 0, sumRun = 0;
const order = () => {
  const n = qty.reduce((a, q) => a + q, 0), full = qty.reduce((a, q, i) => a + q * menu[i][2], 0), cost = Math.round(full * (1 - off(n)));
  return { n, full, cost, text: menu.map((m, i) => qty[i] ? `${qty[i]} x ${m[0]}` : '').filter(Boolean).join(', ') };
};
const total2 = () => {
  const o = order();
  qty.forEach((q, i) => { const e = $('#q' + i); if (document.activeElement !== e) e.value = q; e.closest('.item').classList.toggle('on', q > 0); });
  $$('#quick button').forEach(b => b.setAttribute('aria-pressed', o.n === +b.dataset.n && qty[0] === o.n));
  $('#count').textContent = o.n ? `${o.n} video${o.n > 1 ? 's' : ''}, about ${money(Math.round(o.cost / o.n))} each` : 'Add a video to start';
  $('#save').textContent = o.full > o.cost ? `You save ${money(o.full - o.cost)}` : o.n ? `${8 - o.n} more for 10% off` : '';
  $('#reel').innerHTML = qty.map((q, i) => Array.from({ length: q }, () => `<i class="k${i}" style="flex:${[1, 1.3, 2.4, 3, 1.6, 1.8][i]}"></i>`).join('')).join('');
  const from = shown, me = ++sumRun, t0 = performance.now(); shown = o.cost;
  const f = t => { if (me !== sumRun) return; const k = calm.matches ? 1 : clamp((t - t0) / 500), v = Math.round(from + (o.cost - from) * (1 - (1 - k) ** 3)); $('#total2').textContent = money(v); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
  $('#wa').href = 'https://wa.me/923186064612?text=' + encodeURIComponent(o.n ? `Hi CleanTheCut, I would like ${o.text}. The site shows ${money(o.cost)}.` : 'Hi CleanTheCut, I have a question.');
  $('#copied').textContent = '';
};
const setQ = (i, v) => { qty[i] = clamp(Math.round(v) || 0, 0, 60); total2(); };
$('#pick').onclick = e => { const b = e.target.closest('button');
  if (b && b.dataset.more) { const was = b.getAttribute('aria-expanded') === 'true'; $$('.more').forEach(m => { const v = m === b && !was; m.setAttribute('aria-expanded', v); $('#inc' + m.dataset.more).classList.toggle('open', v); }); }
  else if (b) setQ(+b.dataset.i, qty[b.dataset.i] + +b.dataset.d); };
$('#pick').addEventListener('input', e => setQ(+e.target.id.slice(1), +e.target.value.replace(/\D/g, '')));
$('#pick').addEventListener('focusout', total2);
$('#quick').onclick = e => { const b = e.target.closest('button'); if (b) { qty.fill(0); setQ(0, +b.dataset.n); } };
$('#upwork').onclick = () => {
  const o = order(); if (!o.n || !navigator.clipboard) return;
  navigator.clipboard.writeText(`Hi Najaf, I found you through CleanTheCut. I would like ${o.text}. Price shown: ${money(o.cost)}.`).then(() => $('#copied').textContent = 'Your order is copied. Paste it in your Upwork message.', () => {});
};
total2();

/* ---- email: opens Gmail in the browser on computers, the mail app on phones ---- */
const mail = $('#mail');
if (matchMedia('(hover:hover) and (pointer:fine)').matches) { mail.href = 'https://mail.google.com/mail/?view=cm&fs=1&to=cleanthecut@gmail.com&su=New%20project'; mail.target = '_blank'; mail.rel = 'noopener'; }
mail.addEventListener('click', () => navigator.clipboard?.writeText('cleanthecut@gmail.com').then(() => $('#mailNote').textContent = 'Email address copied too, in case your mail does not open.', () => {}));

/* ---- 3D room: loads only when someone asks for it ---- */
$('#roomOpen').onclick = e => {
  if (framed) return; e.preventDefault();
  const f = document.createElement('iframe'); f.src = e.currentTarget.href; f.title = '360 degree living room'; f.allow = 'fullscreen; accelerometer; gyroscope'; f.allowFullscreen = true;
  $('#roomStage').replaceChildren(f);
};

/* ---- cards lean toward the pointer ---- */
if (matchMedia('(hover:hover)').matches) {
  const lean = e => {
    if (calm.matches) return;
    const el = e.target.closest?.('.shot'); if (!el) return;
    const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height, k = 11;
    el.style.setProperty('--ry', (x - .5) * k + 'deg'); el.style.setProperty('--rx', (.5 - y) * k + 'deg');
    el.style.setProperty('--mx', x * 100 + '%'); el.style.setProperty('--my', y * 100 + '%');
  };
  document.addEventListener('pointermove', lean, { passive: true });
  document.addEventListener('pointerout', e => { const el = e.target.closest?.('.shot'); if (el && !el.contains(e.relatedTarget)) { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); } });
}

/* ---- the cut demo: [words, seconds, cut?, waveform]. Times match assets/take-raw.mp3 and take-clean.mp3 ---- */
const take = [["So, um,",1.11,1,[36,39,58,53,39,52,57,57,20,8,5,5,5,5]],["people decide",1.08,0,[35,37,38,50,30,47,41,69,72,88,65,17,16,5]],["…",0.9,1,[5,5,5,5,5,5,5,5,5,5,5,5]],["like,",0.83,1,[16,26,69,64,50,30,17,8,5,5,5]],["in the first",0.65,0,[44,42,58,16,60,60,48,16]],["uh,",0.74,1,[5,47,65,57,34,13,5,5,5,5]],["three seconds",0.81,0,[37,34,38,33,66,23,28,16,22,5]],["…",1.1,1,[5,5,5,5,5,5,5,5,5,5,5,5,5,5]],["you know,",0.85,1,[17,26,34,59,62,63,26,10,5,5,5]],["whether to stay.",0.92,0,[20,65,68,47,26,42,49,58,65,61,11,6]]];
const raw = take.reduce((a, t) => a + t[1], 0), clean = take.reduce((a, t) => a + (t[2] ? 0 : t[1]), 0);
const track = $('#track'), line = $('#headline'), clock = $('#clock'), state = $('#state'), cutBtn = $('#cutBtn');
$('#script').innerHTML = take.map(t => `<span class="${t[2] ? 'x' : ''}">${t[0]}</span>`).join(' ');
line.insertAdjacentHTML('beforebegin', take.map(t => `<div class="clip${t[2] ? ' x' : ''}">${t[3].map(p => `<i style="height:${p}%"></i>`).join('')}</div>`).join(''));
const clips = $$('.clip', track), words = $$('#script span');
const size = () => { const w = track.clientWidth - 16 - clips.length * (innerWidth < 601 ? 2 : 4); clips.forEach((c, i) => c.style.width = w * take[i][1] / raw + 'px'); };
new ResizeObserver(size).observe(track);
const sec = s => `0:${s.toFixed(1).padStart(4, '0')}`;
let run = 0, isCut = false;
/* sound: plays only when someone presses the button */
const hearBtn = $('#hear'), sound = new Audio(); sound.preload = 'none';
const hearLabel = () => { $('span', hearBtn).textContent = !sound.paused ? 'Stop' : isCut ? 'Hear the clean cut' : 'Hear the raw take'; $('path', hearBtn).setAttribute('d', sound.paused ? 'M5 2.5v13l10.5-6.5z' : 'M4 4h10v10H4z'); };
const hush = () => { sound.pause(); clips.forEach(c => c.classList.remove('now')); words.forEach(w => w.classList.remove('now')); };
const follow = me => {
  if (me !== run || sound.paused) return;
  let t = sound.currentTime - (isCut ? .03 : 0), i = 0; const on = take.map((_, n) => n).filter(n => !isCut || !take[n][2]);
  while (i < on.length - 1 && t >= take[on[i]][1]) t -= take[on[i++]][1];
  const n = on[i], c = clips[n];
  line.style.left = c.offsetLeft + clamp(t / take[n][1]) * c.offsetWidth + 'px'; clock.textContent = sec(Math.min(sound.currentTime, isCut ? clean : raw));
  clips.forEach((e, k) => e.classList.toggle('now', k === n)); words.forEach((e, k) => e.classList.toggle('now', k === n));
  requestAnimationFrame(() => follow(me));
};
const atRest = () => { hush(); hearLabel(); clock.textContent = sec(isCut ? clean : raw); };
sound.addEventListener('ended', atRest);
hearBtn.onclick = () => {
  if (!sound.paused) return atRest();
  touched = true; if (!isCut) reset(); const me = ++run; sound.src = `assets/take-${isCut ? 'clean' : 'raw'}.mp3`;
  sound.play().then(() => { hearLabel(); follow(me); }, () => { hearLabel(); $('span', hearBtn).textContent = 'Sound is blocked here'; });
};
let touched = false;
const reset = () => { run++; hush(); isCut = false; clips.forEach(c => c.classList.remove('gone')); words.forEach(w => w.classList.remove('gone')); line.style.left = '0px'; clock.textContent = sec(raw); state.textContent = 'Raw take'; cutBtn.textContent = 'Make the cut'; hearLabel(); };
const finish = () => { isCut = true; state.textContent = `Clean cut, was ${sec(raw)}`; clock.textContent = sec(clean); cutBtn.textContent = 'Show the raw take'; hearLabel(); };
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
reset(); cutBtn.onclick = () => { touched = true; isCut ? reset() : cut(); };
const ed = $('#editor'); ed.dataset.go = 1; ed.addEventListener('go', () => setTimeout(() => { if (!touched) cut(); }, 1200));

/* ---- question box ---- */
const qa = [
  ['How fast do you deliver?', 'Short videos come back in 24 to 48 hours. For longer videos we agree the date before we start.'],
  ['What does it cost?', 'Shorts are $30 each. Order 8 or more videos for 10% off, or 16 or more for 20% off. The price builder on this page shows your total.'],
  ['How do I send footage?', 'Share a Google Drive, Dropbox or Frame.io link. We confirm once everything has arrived.'],
  ['Can I talk to a person?', 'Of course. Message +92 318 6064612 on WhatsApp or email cleanthecut@gmail.com and we will pick it up from there.']];
const log = $('#log'), say = (t, me) => { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.textContent = t; log.append(d); log.scrollTo({ top: 9e9, behavior: 'smooth' }); return d; };
say('Hi, this is the CleanTheCut assistant. What would you like to know?'); say(qa[0][0], 1); say(qa[0][1]);
$('#asks').innerHTML = qa.map((q, i) => `<button type="button" data-i="${i}">${q[0]}</button>`).join('');
// The assistant's address. Leave it empty to use only the ready answers above.
const CHAT_URL = 'https://cleanthecut-assistant.motionme-9b01d1.workers.dev/';
$('#aiNote').hidden = !CHAT_URL;
const history = []; let busy = false;
const canned = q => {
  const hit = [[/how fast|deliver|turnaround|long|hours|days|time/i, 0], [/cost|price|much|plan|package|budget|\$/i, 1], [/footage|upload|drive|dropbox|frame|send/i, 2], [/person|human|talk|call|whatsapp|contact|email/i, 3]].find(h => h[0].test(q));
  return hit ? qa[hit[1]][1] : 'I am not sure about that one. Message +92 318 6064612 on WhatsApp or email cleanthecut@gmail.com and a person will answer.';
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
const parts = [['top', 'Intro', 3], ['cut', 'The cut', 2], ['work', 'Work', 3], ['process', 'Process', 2], ['packages', 'Prices', 3], ['room', '3D', 2], ['proof', 'Proof', 2], ['ask', 'Ask', 2], ['start', 'Start', 2]];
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
$$('.head').forEach(h => rise([h])); rise([ed]); rise(lis, .1); rise([$('.order')]); rise($$('.pay li'), .1); rise([$('#roomStage')]); rise($$('.quotes figure'), .12); rise([$('.ask>div'), chatHome], .15); rise([$('.start h2'), $('.start .row')], .12);
}
