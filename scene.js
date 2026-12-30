// The hero: a sliced glass disc in front of a moving wall of real edits.
import * as T from './vendor/three-glass.js';

const stage = document.getElementById('stage');
const calm = window.calm;
const BG = '#eef3f8';

const boot = () => {
  const small = innerWidth < 901;
  const gl = new T.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  gl.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
  gl.toneMapping = T.NeutralToneMapping; gl.toneMappingExposure = 1;
  stage.append(gl.domElement);
  const scene = new T.Scene(); scene.background = new T.Color(BG);
  const cam = new T.PerspectiveCamera(30, 1, .1, 60); cam.position.z = 13;

  // studio lights, seen only as reflections in the glass
  const room = new T.Scene(); room.add(new T.Mesh(new T.SphereGeometry(20, 24, 16), new T.MeshBasicMaterial({ color: '#c9d5ec', side: T.BackSide })));
  const lamp = (w, h, x, y, z, c, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); room.add(m); };
  lamp(9, 3, -5, 9, 6, '#ffffff', 9); lamp(2.2, 12, 11, 1, 5, '#ffffff', 7); lamp(2, 9, -11, -2, 3, '#7f9dff', 5); lamp(10, 2, 2, -10, 4, '#3f66e0', 4); lamp(5, 5, 0, 3, -12, '#ffffff', 3);
  const pm = new T.PMREMGenerator(gl); scene.environment = pm.fromScene(room, .02).texture;

  // half a thick lens: a rounded profile turned through 180 degrees, closed by the flat face of the cut
  const R = 1.72, D = .62, P = 2.7, prof = [];
  for (let i = 0; i <= 72; i++) { const a = -Math.PI / 2 + Math.PI * i / 72, c = Math.cos(a), s = Math.sin(a); prof.push(new T.Vector2(R * Math.max(c, 0) ** (2 / P), D * Math.sign(s) * Math.abs(s) ** (2 / P))); }
  const halfLens = () => {
    const shell = new T.LatheGeometry(prof, 96, 0, Math.PI); shell.rotateX(Math.PI / 2);
    const s = new T.Shape(); prof.forEach((p, i) => i ? s.lineTo(p.x, p.y) : s.moveTo(p.x, p.y)); [...prof].reverse().forEach(p => s.lineTo(-p.x, p.y));
    const cap = new T.ShapeGeometry(s, 1); cap.rotateX(Math.PI / 2); cap.rotateZ(Math.PI / 2);
    return T.mergeGeometries([shell, cap]);
  };
  const glass = (tint, dist) => new T.MeshPhysicalMaterial({ color: '#ffffff', roughness: .02, transmission: 1, thickness: 1.5, ior: 1.38, dispersion: 5, attenuationColor: new T.Color(tint), attenuationDistance: dist, envMapIntensity: 1.05, clearcoat: 1, clearcoatRoughness: .02, specularIntensity: 1, side: T.DoubleSide });
  const g = halfLens();
  const right = new T.Mesh(g, glass('#2a55f0', 4.2)), left = new T.Mesh(g, glass('#4a5570', 4.6)); left.rotation.z = Math.PI;
  const disc = new T.Group(), spin = new T.Group(); spin.add(left, right); spin.rotation.z = -.216; disc.add(spin); scene.add(disc);

  // the wall of edits
  const wall = new T.Group(); wall.position.z = -2.6; wall.rotation.set(0, -.3, .06); scene.add(wall);
  const tile = (w, h, r = .13) => { const s = new T.Shape(), x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y); const q = new T.ShapeGeometry(s, 6), p = q.attributes.position, uv = new Float32Array(p.count * 2); for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / w + .5; uv[i * 2 + 1] = p.getY(i) / h + .5; } q.setAttribute('uv', new T.BufferAttribute(uv, 2)); return q; };
  const load = new T.TextureLoader(), tall = tile(1.24, 2.2), wide = tile(3.02, 1.7);
  const rows = [
    [1.98, 1, .20, ['nlJf90z3Xe0', 'PGvGAlvgL2M', 'cL8hhzJFAV8', '365sFR0FCvQ', 'gz80RXPwF-I', 'R5cwGRul9xI', 'frQqjyhoIsA']],
    [-.12, 0, -.26, ['E6yn28YC558', '2yyc1EjnpB0', 'irj9o9hvbSk', 'iddHqjPN5Bk', '_xoKcWx-MyY', 'lhLC8rV7KCw', 'seh3nGNPQrk', '9pbsdfvrC5A', 'y1Wk-uapERY', '3iYT2oa8Y2s', 'LtclCmFv3XQ', 'Jz5SqtefpeU']],
    [-2.22, 1, .23, ['6lCMrmQvbTg', 'cRYj_A0NS64', 'kFhCHFAemLc', 'dYm-4t_wx6A', 'lKvXI1Zi7SM', 'Mp0ElwB8Ngc', 'ALAV23pM_Tw']]
  ].map(([y, w, v, ids]) => { const step = (w ? 3.02 : 1.24) + .15, all = ids.map((id, i) => { const m = new T.Mesh(w ? wide : tall, new T.MeshBasicMaterial({ color: '#c3d5f8', toneMapped: false })); m.position.set((i - ids.length / 2) * step, y, 0); wall.add(m); load.load(`thumbs/${id}.jpg`, t => { t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; m.material.map = t; m.material.color.set('#ffffff'); m.material.needsUpdate = true; if (calm.matches) draw(); }); return m; }); return { all, v, len: step * ids.length }; });

  let fit = 1;
  const size = () => {
    const w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
    gl.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    const vw = 2 * 13 * Math.tan(Math.PI / 12) * cam.aspect, phone = innerWidth < 901;
    disc.position.x = phone ? 0 : vw * .235; disc.position.y = phone ? -.15 : .22; fit = phone ? Math.min(1, vw / 4.6) : Math.min(1.12, vw / 11.5);
    wall.position.x = phone ? 0 : vw * .26; if (calm.matches) draw();
  };

  let mx = 0, my = 0, px = 0, py = 0, t0 = performance.now(), last = t0, on = true, raf = 0;
  addEventListener('pointermove', e => { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
  const ease = k => 1 - (1 - k) ** 4;
  const draw = (now = performance.now()) => {
    const still = calm.matches, dt = still ? 0 : Math.min(.05, (now - last) / 1000), t = still ? 0 : (now - t0) / 1000; last = now;
    px += (mx - px) * .05; py += (my - py) * .05;
    const enter = still ? 1 : ease(Math.min(1, t / 1.9)), slice = still ? 1 : ease(Math.min(1, Math.max(0, (t - 1.1) / 1.5))), sc = Math.min(1, scrollY / innerHeight);
    const gap = .035 + slice * (.10 + sc * .75 + Math.sin(t * .8) * .02), slip = slice * (.17 + sc * .5 + Math.sin(t * .8 + 1) * .035);
    right.position.set(gap, -slip, 0); left.position.set(-gap, slip, 0);
    right.rotation.y = slice * (.1 + sc * .7); left.rotation.y = slice * (.1 + sc * .7);
    disc.rotation.set(-.12 + py * .5 + Math.sin(t * .5) * .05, .26 + px * .8 + Math.sin(t * .42) * .13 + (1 - enter) * 2.6, 0);
    disc.scale.setScalar(fit * (.55 + .45 * enter));
    wall.rotation.y = -.3 + px * .12; wall.position.y = sc * 1.3;
    rows.forEach(r => r.all.forEach(m => { m.position.x += r.v * dt * (1 + (1 - enter) * 9); const h = r.len / 2; if (m.position.x > h) m.position.x -= r.len; if (m.position.x < -h) m.position.x += r.len; const x = m.position.x; m.position.z = -x * x * .018; m.rotation.y = x * .036; }));
    gl.render(scene, cam);
  };
  const tick = now => { raf = 0; if (!on || calm.matches || document.hidden) return; draw(now); raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf && on && !document.hidden) { last = performance.now(); calm.matches ? draw() : raf = requestAnimationFrame(tick); } };
  new ResizeObserver(() => { size(); wake(); }).observe(stage);
  new IntersectionObserver(e => { on = e[0].isIntersecting; wake(); }).observe(stage);
  document.addEventListener('visibilitychange', wake); calm.on(() => { t0 = performance.now(); cancelAnimationFrame(raf); raf = 0; wake(); });
  size(); draw(); stage.classList.add('live'); wake();
};
try { boot(); } catch (e) { console.warn('3D view is off:', e.message); stage.querySelector('canvas')?.remove(); }
