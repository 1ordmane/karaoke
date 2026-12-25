// 360° tour. Each scene is a cube of six photos drawn with CSS 3D transforms,
// so it needs no library and the photos can live on another domain.
// Angles are degrees: h grows to the right, v grows downwards.
const PANOS = 'https://www.beat-ashdod.co.il/vt/beatdata/';

const SCENES = [
  { id: 'lobby', name: ['Lobby', 'לובי'], dir: 'pano_13', h: -60, v: 2, thumb: 3, doors: [
    ['outside', -85.4, 1.6], ['jazz', -97.1, -1.5], ['disco', -48.4, -4.7], ['rock', -34.7, -5.3],
    ['rnb', 138, -8.5], ['reggae', 178.4, -10.9], ['pop', 170.3, -3.6], ['samba', 159.1, -2.1]] },
  { id: 'disco', dir: 'disco_11', h: 35, v: -2, doors: [['lobby', 126.9, -8.3]] },
  { id: 'jazz', dir: 'jazz_panorama_12', h: 81, v: -8, doors: [['lobby', -31.5, -10.5]] },
  { id: 'pop', dir: 'pop_panorama_15', h: 0, v: 0, doors: [['lobby', -86, -6.2]] },
  { id: 'rnb', dir: 'r_b_9', h: -130, v: 3, doors: [['lobby', 15.6, -9.9]] },
  { id: 'reggae', dir: 'raggae_panorama_16', h: 112, v: -4, doors: [['lobby', 28.9, -15]] },
  { id: 'rock', dir: 'rock_10', h: 45, v: 4, doors: [['lobby', -83.1, -5.8]] },
  { id: 'samba', dir: 'samba_panorama_17', h: -67, v: 2, doors: [['lobby', 45, -6.7]] },
  { id: 'outside', name: ['Outside', 'בחוץ'], dir: 'out_panorama_14', h: 64, v: -8, thumb: 1, doors: [['lobby', 44.9, -0.2]] },
];
// Lobby first, then rooms in the same order as on the page, then outside.
const sceneRank = s => s.id === 'lobby' ? -1 : s.id === 'outside' ? ROOMS.length : ROOMS.findIndex(r => r.id === s.id);
SCENES.sort((a, b) => sceneRank(a) - sceneRank(b));
const TOUR_UI = {
  label: ['Virtual tour', 'סיור וירטואלי'], close: ['Close', 'סגירה'], zoomIn: ['Zoom in', 'הגדלה'], zoomOut: ['Zoom out', 'הקטנה'],
  hint: ['Drag to look around', 'גררו כדי להסתכל מסביב'], loading: ['Opening the door…', 'פותחים את הדלת…'],
  failed: ["This room's photos didn't load. Check your connection and pick the room again.", 'התמונות של החדר לא נטענו. בדקו את החיבור ובחרו שוב את החדר.'],
  go: ['Go to', 'מעבר אל'], view: ['360° view. Use the arrow keys to look around.', 'תצוגת 360°. אפשר להסתכל מסביב עם מקשי החצים.'],
  places: ['Places in the tour', 'המקומות בסיור'],
};

(function () {
  // Memory budget. Every wall is a bitmap of WALL × WALL real pixels, whatever the screen density:
  // sizing walls in CSS px made phones allocate 4–9 times more and the browser killed the page.
  const PHONE = matchMedia('(pointer: coarse)').matches;
  const WALL = PHONE ? 1536 : 2048;        // device px per cube face
  const SHARP = PHONE ? 2 : 4;             // walls that may hold sharp tiles at once
  const TILES = 4;                         // sharp level: 4×4 tiles of 512px
  const FACES = [                          // order used by the photo folders
    { t: 'rotateY(0deg)', h: 0, v: 0 }, { t: 'rotateY(-90deg)', h: 90, v: 0 },
    { t: 'rotateY(180deg)', h: 180, v: 0 }, { t: 'rotateY(90deg)', h: -90, v: 0 },
    { t: 'rotateX(-90deg)', h: 0, v: -90 }, { t: 'rotateX(90deg)', h: 0, v: 90 },
  ];
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const rad = d => d * Math.PI / 180;
  const clamp = (n, a, b) => Math.min(b, Math.max(a, n));
  const roomOf = s => ROOMS.find(r => r.id === s.id);
  const nameOf = s => t(s.name || roomOf(s).name);
  const byId = id => SCENES.find(s => s.id === id);

  const dlg = document.createElement('dialog');
  dlg.className = 'pano';
  dlg.innerHTML = `
    <div class="pano-view" dir="ltr" tabindex="0" role="application"><div class="pano-cube"></div><div class="pano-doors"></div></div>
    <p class="pano-status" role="status"></p>
    <div class="pano-top">
      <div><h2></h2><p class="pano-cap"></p></div>
      <button class="pano-close" type="button"><span></span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg></button>
    </div>
    <div class="pano-bottom">
      <div class="pano-actions">
        <button class="btn pano-book" type="button"></button>
        <p class="pano-hint"><svg viewBox="0 0 40 24" aria-hidden="true"><path d="M8 5 2 12l6 7M32 5l6 7-6 7M3 12h34"/></svg><span></span></p>
        <div class="pano-zoom"><button type="button" data-z="-12"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v16M4 12h16"/></svg></button><button type="button" data-z="12"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16"/></svg></button></div>
      </div>
      <nav class="pano-strip"></nav>
    </div>`;
  document.body.append(dlg);
  const q = s => dlg.querySelector(s);
  const view = q('.pano-view'), cube = q('.pano-cube'), doors = q('.pano-doors'), strip = q('.pano-strip'), status = q('.pano-status');

  let scene = null, closing = false, face = 1024, sharp = [], h = 0, v = 0, fov = 75, vh = 0, vv = 0, spin = false, raf = 0, last = 0, token = 0, pending = [], afterClose = null;

  /* ---------- Drawing ---------- */
  function draw() {
    const w = view.clientWidth, ht = view.clientHeight;
    const P = ht / 2 / Math.tan(rad(fov) / 2);
    view.style.perspective = P + 'px';
    cube.style.transform = `translate3d(${w / 2}px,${ht / 2}px,${P}px) rotateX(${-v}deg) rotateY(${h}deg)`;
    const H = rad(h), V = rad(v);
    for (const d of doors.children) {
      const a = rad(+d.dataset.h), b = rad(+d.dataset.v);
      const x0 = Math.sin(a) * Math.cos(b), y0 = Math.sin(b), z0 = -Math.cos(a) * Math.cos(b);
      const x = x0 * Math.cos(H) + z0 * Math.sin(H), z1 = -x0 * Math.sin(H) + z0 * Math.cos(H);
      const y = y0 * Math.cos(V) + z1 * Math.sin(V), z = -y0 * Math.sin(V) + z1 * Math.cos(V);
      const sx = w / 2 - x / z * P, sy = ht / 2 - y / z * P;
      const on = z < -0.1 && sx > -80 && sx < w + 80 && sy > 0 && sy < ht;
      d.style.display = on ? 'flex' : 'none';
      if (on) d.style.transform = `translate(${sx}px,${sy}px) translate(-50%,-50%)`;
    }
    sharpen(w, ht);
  }
  // Load the sharp tiles only for the walls the visitor is actually looking at.
  function sharpen(w, ht) {
    if (!cube.classList.contains('ready')) return;
    const half = Math.max(fov / 2, Math.atan(Math.tan(rad(fov) / 2) * w / ht) * 180 / Math.PI);
    const V = rad(v), H = rad(h);
    const near = FACES.map((f, i) => {
      const fv = rad(f.v), dot = Math.sin(V) * Math.sin(fv) + Math.cos(V) * Math.cos(fv) * Math.cos(H - rad(f.h));
      return { i, a: Math.acos(clamp(dot, -1, 1)) * 180 / Math.PI };
    }).filter(n => n.a <= half + 32).sort((a, b) => a.a - b.a).slice(0, SHARP).map(n => n.i);
    near.forEach(i => {
      if (sharp.includes(i)) return;
      // Give back the tiles of a wall that is no longer in view before adding new ones.
      while (sharp.length >= SHARP) {
        const old = sharp.splice(sharp.findIndex(s => !near.includes(s)), 1)[0];
        cube.children[old].querySelectorAll('.tile').forEach(drop);
      }
      sharp.push(i);
      const el = cube.children[i];
      for (let r = 0; r < TILES; r++) for (let c = 0; c < TILES; c++) {
        const im = new Image();
        im.className = 'tile'; im.alt = ''; im.draggable = false;
        im.style.cssText = `left:${c * 25}%;top:${r * 25}%`;
        im.fetchPriority = 'low';
        im.onload = () => im.classList.add('in');
        im.onerror = () => im.remove();
        im.src = `${PANOS}${scene.dir}/${i}/1/${r}_${c}.jpg`;
        el.append(im);
      }
    });
  }
  // Detach a photo and let the browser free its pixels.
  function drop(im) { im.onload = im.onerror = null; im.removeAttribute('src'); im.remove(); }
  function empty() { cube.querySelectorAll('img').forEach(drop); cube.replaceChildren(); doors.replaceChildren(); sharp = []; }
  function tick(now) {
    const dt = Math.min(50, now - last); last = now;
    if (spin) h += dt * 0.0035;
    h += vh * dt; v = clamp(v + vv * dt, -80, 80);
    const k = Math.pow(0.994, dt); vh *= k; vv *= k;
    if (Math.abs(vh) < 0.002) vh = 0;
    if (Math.abs(vv) < 0.002) vv = 0;
    draw();
    raf = spin || vh || vv ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } }
  function touched() { spin = false; q('.pano-hint').classList.add('gone'); }
  function zoom(d) { fov = clamp(fov + d, 35, 95); wake(); }

  /* ---------- Scenes ---------- */
  function load(id, from) {
    const s = byId(id), my = ++token, room = roomOf(s);
    // Coming out of a room, face away from its door instead of the default view.
    const door = from && s.doors.find(d => d[0] === from.id);
    q('h2').textContent = nameOf(s);
    q('.pano-cap').innerHTML = room ? `<bdi dir="ltr">${room.min}–${room.max}</bdi> ${t(UI.guests)}` : '';
    dlg.style.setProperty('--c', room ? room.c : 'var(--cream)');
    q('.pano-book').textContent = t(room ? UI.bookRoom : [EN.book, HE.book]);
    strip.querySelectorAll('button').forEach(b => {
      const on = b.dataset.scene === id;
      if (on) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); }
      else b.removeAttribute('aria-current');
    });
    status.textContent = t(TOUR_UI.loading);
    cube.classList.remove('ready');
    doors.classList.remove('ready');

    // Drop photos still queued for the previous room so they don't hold this one up.
    pending.concat([...cube.querySelectorAll('.tile')]).forEach(im => { if (!im.complete) { im.onload = im.onerror = null; im.removeAttribute('src'); } });
    const startH = door ? door[1] + 180 : s.h, startV = door ? 0 : s.v;
    // Show the room once the walls in front are ready; the rest arrive behind the visitor.
    const ahead = FACES.map((f, i) => i).filter(i => !FACES[i].v && Math.cos(rad(FACES[i].h - startH)) > 0.01);
    const imgs = pending = FACES.map((f, i) => { const im = new Image(); im.alt = ''; im.draggable = false; im.fetchPriority = ahead.includes(i) ? 'high' : 'auto'; im.src = `${PANOS}${s.dir}/mobile/${i}.jpg`; return im; });
    Promise.all([Promise.all(ahead.map(i => imgs[i].decode().catch(e => { if (!imgs[i].naturalWidth) throw e; }))), new Promise(r => setTimeout(r, calm ? 0 : 280))]).then(() => {
      if (my !== token) return;
      scene = s;
      h = startH; v = startV; fov = innerWidth < innerHeight ? 85 : 75; vh = vv = 0;
      empty();
      face = Math.round(WALL / (window.devicePixelRatio || 1));
      cube.replaceChildren(...FACES.map((f, i) => {
        const el = document.createElement('div');
        el.className = 'face';
        el.style.width = el.style.height = face + 'px';
        // Slightly closer than exact, so neighbouring walls overlap and no seam shows.
        el.style.transform = `translate(-50%,-50%) ${f.t} translateZ(${-face * 0.4995}px)`;
        el.append(imgs[i]);
        return el;
      }));
      doors.innerHTML = s.doors.map(([to, dh, dv]) => {
        const d = byId(to), r = roomOf(d);
        return `<button type="button" data-scene="${to}" data-h="${dh}" data-v="${dv}" style="--c:${r ? r.c : 'var(--cream)'}" aria-label="${t(TOUR_UI.go)} ${nameOf(d)}"><i></i><span>${nameOf(d)}</span></button>`;
      }).join('');
      status.textContent = '';
      cube.classList.add('ready'); doors.classList.add('ready');
      draw(); if (spin) wake();
    }).catch(() => { if (my === token) status.textContent = t(TOUR_UI.failed); });
  }

  /* ---------- Open and close ---------- */
  function openTour(id) {
    if (dlg.open) return;
    closing = false;
    dlg.setAttribute('aria-label', t(TOUR_UI.label));
    view.setAttribute('aria-label', t(TOUR_UI.view));
    q('.pano-close span').textContent = t(TOUR_UI.close);
    q('.pano-hint span').textContent = t(TOUR_UI.hint);
    q('.pano-hint').classList.remove('gone');
    q('[data-z="-12"]').setAttribute('aria-label', t(TOUR_UI.zoomIn));
    q('[data-z="12"]').setAttribute('aria-label', t(TOUR_UI.zoomOut));
    strip.setAttribute('aria-label', t(TOUR_UI.places));
    strip.innerHTML = SCENES.map(s => {
      const r = roomOf(s);
      return `<button type="button" data-scene="${s.id}" style="--c:${r ? r.c : 'var(--cream)'}"><img src="${r ? PHOTOS + r.img : `${PANOS}${s.dir}/mobile/${s.thumb}.jpg`}" alt="" style="object-position:${r ? r.pos : '50%'} 50%"><span>${nameOf(s)}</span></button>`;
    }).join('');
    empty();
    spin = !calm;
    // A history entry lets the phone's Back button close the tour.
    history.pushState({ tour: 1 }, '');
    document.documentElement.classList.add('locked');
    dlg.showModal();
    view.focus({ preventScroll: true });
    load(id);
  }
  function closeTour(then) {
    if (closing) return;                   // a double tap must not go back twice and leave the site
    closing = true; afterClose = then || null; history.back();
  }
  addEventListener('popstate', () => {
    if (!dlg.open) return;
    token++; cancelAnimationFrame(raf); raf = 0; spin = false; scene = null;
    dlg.close();
    document.documentElement.classList.remove('locked');
    pending.forEach(drop); pending = [];
    empty(); strip.replaceChildren();
    const f = afterClose; afterClose = null;
    if (f) requestAnimationFrame(f);
  });
  dlg.addEventListener('cancel', e => { e.preventDefault(); closeTour(); });
  q('.pano-close').addEventListener('click', () => closeTour());
  q('.pano-book').addEventListener('click', () => {
    const cur = strip.querySelector('[aria-current]').dataset.scene;
    closeTour(() => {
      if (ROOMS.some(r => r.id === cur)) $('#f-room').value = cur;
      $('#contact').scrollIntoView();
      $('#f-name').focus({ preventScroll: true });
    });
  });
  dlg.addEventListener('click', e => {
    const go = e.target.closest('[data-scene]'), z = e.target.closest('[data-z]');
    if (go) {
      const same = scene && scene.id === go.dataset.scene;
      if (!same || status.textContent) load(go.dataset.scene, go.parentElement === doors && scene.id !== 'lobby' ? scene : null);
    }
    if (z) { touched(); zoom(+z.dataset.z); }
  });
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-tour]');
    if (b) { e.preventDefault(); openTour(b.dataset.tour); }
  });

  /* ---------- Looking around ---------- */
  const ptr = new Map(); let pinch = 0, moved = 0;
  view.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    view.setPointerCapture(e.pointerId);
    ptr.set(e.pointerId, { x: e.clientX, y: e.clientY }); pinch = 0; vh = vv = 0; touched();
    view.classList.add('drag');
  });
  view.addEventListener('pointermove', e => {
    const p = ptr.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y;
    p.x = e.clientX; p.y = e.clientY;
    if (ptr.size === 2) {
      const [a, b] = [...ptr.values()], d = Math.hypot(a.x - b.x, a.y - b.y);
      if (pinch) fov = clamp(fov * pinch / d, 35, 95);
      pinch = d; wake(); return;
    }
    const k = fov / view.clientHeight, now = performance.now(), dt = Math.max(8, now - moved); moved = now;
    h -= dx * k; v = clamp(v - dy * k, -80, 80);
    vh = -dx * k / dt; vv = -dy * k / dt;
    if (!raf) requestAnimationFrame(draw);
  });
  const up = e => {
    if (!ptr.delete(e.pointerId)) return;
    if (!ptr.size) view.classList.remove('drag');
    if (calm || performance.now() - moved > 60) vh = vv = 0;
    wake();
  };
  view.addEventListener('pointerup', up);
  view.addEventListener('pointercancel', up);
  view.addEventListener('wheel', e => { e.preventDefault(); touched(); zoom(clamp(e.deltaY, -60, 60) * 0.08); }, { passive: false });
  view.addEventListener('keydown', e => {
    const m = { ArrowLeft: [-8, 0], ArrowRight: [8, 0], ArrowUp: [0, -8], ArrowDown: [0, 8] }[e.key];
    if (m) { e.preventDefault(); touched(); h += m[0]; v = clamp(v + m[1], -80, 80); wake(); }
    if (e.key === '+' || e.key === '=') zoom(-6);
    if (e.key === '-') zoom(6);
  });
  addEventListener('resize', () => { if (dlg.open && scene) draw(); });
})();
