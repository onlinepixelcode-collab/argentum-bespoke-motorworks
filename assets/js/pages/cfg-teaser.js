/* Homepage "Try a finish" — live 3D preview (lazy-loaded), shares the configurator's finishes & colours */
const FINISHES = [
  { id: 'gloss', name: 'Gloss', r: 0.14, cc: 1, ccr: 0.03, mf: 1 },
  { id: 'satin', name: 'Satin', r: 0.4, cc: 0.32, ccr: 0.38, mf: 0.85 },
  { id: 'matte', name: 'Matte', r: 0.8, cc: 0.02, ccr: 0.9, mf: 0.55 },
  { id: 'stealth-ppf', name: 'Stealth PPF', r: 0.7, cc: 0.04, ccr: 0.8, mf: 0.6 },
];
const COLOURS = [
  { id: 'argentum-orange', name: 'Argentum Orange', hex: '#FF4E00', m: 0.12 },
  { id: 'nardo-grey', name: 'Nardo Grey', hex: '#7c8085', m: 0.08 },
  { id: 'obsidian-black', name: 'Obsidian Black', hex: '#0b0c0e', m: 0.25 },
  { id: 'pearl-white', name: 'Pearl White', hex: '#ebe8e1', m: 0.18 },
  { id: 'racing-green', name: 'Racing Green', hex: '#0e3a29', m: 0.4 },
  { id: 'midnight-blue', name: 'Midnight Blue', hex: '#121d3f', m: 0.5 },
  { id: 'rosso', name: 'Rosso', hex: '#b0080d', m: 0.18 },
  { id: 'liquid-copper', name: 'Liquid Copper', hex: '#9c5a34', m: 0.9 },
];
const $ = (s, r = document) => r.querySelector(s);
const root = $('#cfgT'); if (root) init();

function init() {
  const st = { finish: 'satin', colour: 'argentum-orange', auto: true };
  const finEl = $('#cfgFin', root), swEl = $('#cfgSw', root), sumEl = $('#cfgSum', root), cta = $('#cfgCta', root);
  finEl.innerHTML = FINISHES.map((f) => `<button type="button" role="radio" data-v="${f.id}">${f.name}</button>`).join('');
  swEl.innerHTML = COLOURS.map((c) => `<button type="button" role="radio" class="cfgT__sw" data-v="${c.id}" style="--c:${c.hex}" aria-label="${c.name}" title="${c.name}"></button>`).join('');
  const price = () => (window.AG ? AG.fmt(AG.priceOf(AG.pkg(st.finish === 'stealth-ppf' ? 'ppf-full-body' : 'wrap-premium'), 'sedan')) : '');
  const sync = () => {
    finEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', b.dataset.v === st.finish));
    swEl.querySelectorAll('button').forEach((b) => b.setAttribute('aria-checked', b.dataset.v === st.colour));
    const f = FINISHES.find((x) => x.id === st.finish), c = COLOURS.find((x) => x.id === st.colour);
    sumEl.innerHTML = `<b>${f.name}</b> · ${c.name}<span>From ${price()} · final quote after inspection</span>`;
    cta.href = `configurator.html?finish=${st.finish}&colour=${st.colour}&coverage=full-body`;
    if (api) api.set(f, c);
  };
  finEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.finish = b.dataset.v; st.auto = false; sync(); });
  swEl.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; st.colour = b.dataset.v; st.auto = false; sync(); });
  [finEl, swEl].forEach((g) => g.addEventListener('keydown', (e) => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key)) return; e.preventDefault();
    const bs = [...g.querySelectorAll('button')]; const i = bs.indexOf(document.activeElement); const n = bs[(i + (e.key === 'ArrowRight' ? 1 : bs.length - 1)) % bs.length]; n.focus(); n.click();
  }));
  let api = null;
  sync();

  // auto-demo: cycle colours until the visitor touches something
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let k = 0; const demo = setInterval(() => { if (!st.auto || RM) return; k++; st.colour = COLOURS[k % COLOURS.length].id; if (k % 3 === 0) st.finish = FINISHES[(k / 3) % 3].id; sync(); }, 2600);

  // lazy 3D
  const stage = $('#cfgStage', root);
  const io = new IntersectionObserver(async ([e]) => {
    if (!e.isIntersecting) return; io.disconnect();
    try { api = await start3D(stage, RM); sync(); } catch (err) { console.warn('3D preview unavailable', err); stage.classList.add('is-fallback'); clearInterval(demo); }
  }, { rootMargin: '600px' });
  io.observe(stage);
}

async function start3D(stage, RM) {
  const THREE = await import('three');
  const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js');
  const { DRACOLoader } = await import('three/addons/loaders/DRACOLoader.js');
  const { OrbitControls } = await import('three/addons/controls/OrbitControls.js');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const canvas = document.createElement('canvas'); stage.prepend(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 0.95;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100); camera.position.set(4.6, 1.5, 4.9);
  const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.enableZoom = false; controls.enablePan = false;
  controls.target.set(0, 0.45, 0); controls.minPolarAngle = 0.9; controls.maxPolarAngle = 1.45; controls.autoRotate = !RM; controls.autoRotateSpeed = 0.9;
  const body = new THREE.MeshPhysicalMaterial({ color: 0xff4e00, metalness: 0.2, roughness: 0.4, clearcoat: 0.3, clearcoatRoughness: 0.4, envMapIntensity: 1.2 });
  const rim = new THREE.MeshPhysicalMaterial({ color: 0x3d4146, metalness: 1, roughness: 0.3 });
  const glass = new THREE.MeshPhysicalMaterial({ color: 0x111111, metalness: 0.1, roughness: 0.02, transparent: true, opacity: 0.65, depthWrite: false });
  const draco = new DRACOLoader(); draco.setDecoderPath('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/libs/draco/gltf/');
  const loader = new GLTFLoader(); loader.setDRACOLoader(draco);
  const gltf = await new Promise((res, rej) => loader.load('assets/models/ferrari.glb', res, (p) => { const el = stage.querySelector('.cfgT__load b'); if (el && p.total) el.textContent = Math.round(p.loaded / p.total * 100) + '%'; }, rej));
  const car = gltf.scene.children[0] || gltf.scene;
  const get = (n) => car.getObjectByName(n);
  if (get('body')) get('body').material = body;
  ['rim_fl', 'rim_fr', 'rim_rr', 'rim_rl', 'trim'].forEach((n) => { const o = get(n); if (o) o.material = rim; });
  if (get('glass')) get('glass').material = glass;
  const ao = await new THREE.TextureLoader().loadAsync('assets/models/ferrari_ao.png').catch(() => null);
  if (ao) { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.655 * 4, 1.3 * 4), new THREE.MeshBasicMaterial({ map: ao, blending: THREE.MultiplyBlending, toneMapped: false, transparent: true })); m.rotation.x = -Math.PI / 2; m.renderOrder = 2; car.add(m); }
  scene.add(car);
  stage.classList.add('is-ready');

  const target = { color: new THREE.Color(0xff4e00), r: 0.4, cc: 0.3, ccr: 0.4, m: 0.2 };
  const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w < 560 ? 38 : 30; camera.updateProjectionMatrix(); };
  new ResizeObserver(resize).observe(stage); resize();
  let visible = true; new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(stage);
  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    const k = 1 - Math.pow(0.002, clock.getDelta());
    body.color.lerp(target.color, k); body.roughness += (target.r - body.roughness) * k; body.clearcoat += (target.cc - body.clearcoat) * k;
    body.clearcoatRoughness += (target.ccr - body.clearcoatRoughness) * k; body.metalness += (target.m - body.metalness) * k;
    controls.update(); renderer.render(scene, camera);
  });
  canvas.addEventListener('pointerdown', () => { controls.autoRotate = false; setTimeout(() => { controls.autoRotate = !RM; }, 6000); });
  return {
    set(f, c) {
      target.color.set(c.hex); target.r = f.r; target.cc = f.cc; target.ccr = f.ccr; target.m = Math.min(1, c.m * f.mf);
      if (RM) { body.color.copy(target.color); body.roughness = f.r; body.clearcoat = f.cc; body.clearcoatRoughness = f.ccr; body.metalness = target.m; }
      stage.classList.remove('is-sweep'); void stage.offsetWidth; stage.classList.add('is-sweep');
    },
  };
}
