/* Welcome section: four square protection sheets (primer, paint, PPF, ceramic) rendered in WebGL.
   Each sheet ripples like flexible material. On scroll they move from a stack to a side-by-side row. */
const scene0 = document.getElementById('wlScene');
if (scene0) start().catch((e) => { console.warn('films 3D unavailable', e); });

async function start() {
  const THREE = await import('three');
  const { RoomEnvironment } = await import('three/addons/environments/RoomEnvironment.js');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const canvas = document.createElement('canvas');
  canvas.className = 'wl__gl';
  scene0.appendChild(canvas);
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  const scene = new THREE.Scene();
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(new RoomEnvironment(renderer), 0.04).texture;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  const key = new THREE.DirectionalLight(0xffffff, 1.4); key.position.set(3, 5, 6); scene.add(key);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));

  const SIZE = 1.6, SEG = 48;
  const defs = [
    { name: 'Factory primer', sub: 'Untouched', mat: new THREE.MeshStandardMaterial({ color: 0x1c1c1e, roughness: 0.85, metalness: 0.05, side: THREE.DoubleSide }) },
    { name: 'Your paint', sub: 'Corrected & sealed', mat: new THREE.MeshPhysicalMaterial({ color: 0xff4e00, roughness: 0.28, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.06, side: THREE.DoubleSide }) },
    { name: 'Self-healing PPF', sub: 'Optically clear', mat: new THREE.MeshPhysicalMaterial({ color: 0xa9c9f0, roughness: 0.06, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.66, side: THREE.DoubleSide, depthWrite: false }) },
    { name: 'Ceramic shield', sub: 'Hydrophobic glass', mat: new THREE.MeshPhysicalMaterial({ color: 0xcfd6de, roughness: 0.03, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0, transparent: true, opacity: 0.62, iridescence: 1, iridescenceIOR: 1.3, side: THREE.DoubleSide, depthWrite: false }) },
  ];
  const sheets = defs.map((d, i) => {
    const geo = new THREE.PlaneGeometry(SIZE, SIZE, SEG, SEG);
    const base = geo.attributes.position.array.slice();
    const mesh = new THREE.Mesh(geo, d.mat);
    mesh.renderOrder = i;
    // thin bright edge so clear films read as sheets
    const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(SIZE, SIZE)), new THREE.LineBasicMaterial({ color: 0x8a96a3, transparent: true, opacity: i >= 2 ? 0.9 : 0.0 }));
    edge.visible = false; // flat outlines removed (they did not follow the ripple)
    scene.add(mesh);
    return { mesh, geo, base, edge, phase: i * 0.9 };
  });

  const edgeCol = () => { const dark = document.documentElement.dataset.theme === 'dark'; sheets.forEach((s, i) => { if (i >= 2) s.edge.material.color.set(dark ? 0xffffff : 0x8a96a3); }); };
  edgeCol(); document.addEventListener('ag:theme', edgeCol);
  // labels
  const labels = document.createElement('div');
  labels.className = 'wl__labels';
  labels.innerHTML = defs.map((d, i) => `<div class="wl__lab"><em>0${i + 1}</em><b>${d.name}</b><small>${d.sub}</small></div>`).join('');
  scene0.appendChild(labels);
  const labEls = [...labels.children];

  let progress = RM ? 1 : 0, target = progress;
  const narrow = () => scene0.clientWidth < 620;
  function layout(p) {
    // always a stack: sheets lie one above the other with clear spacing; scrolling opens the gaps a little
    const gap = 0.5 + 0.18 * p;
    sheets.forEach((s, i) => {
      s.mesh.position.set(-0.35 + i * 0.06, -0.95 + i * gap, -i * 0.04);
      s.mesh.rotation.set(-1.12, 0, 0.55);
    });
    labels.style.opacity = '1';
  }

  function resize() {
    const w = scene0.clientWidth, h = scene0.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const n = narrow();
    camera.position.set(n ? 1.25 : 0.9, n ? 0.4 : 0.5, n ? 8.8 : 7.6);
    camera.fov = n ? 40 : 32;
    camera.lookAt(n ? 1.1 : 0.75, 0.05, 0);
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(scene0); resize();

  const v = new THREE.Vector3();
  function placeLabels() {
    const w = scene0.clientWidth, h = scene0.clientHeight;
    sheets.forEach((s, i) => {
      v.set(SIZE / 2 + 0.05, 0, 0).applyMatrix4(s.mesh.matrixWorld).project(camera);
      labEls[i].style.transform = `translate(${((v.x + 1) / 2) * w + 18}px, ${((1 - v.y) / 2) * h}px) translate(0, -50%)`;
    });
  }

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(scene0);
  const clock = new THREE.Clock();
  function wave(t) {
    sheets.forEach((s, i) => {
      const pos = s.geo.attributes.position, a = pos.array, b = s.base;
      const amp = i === 0 ? 0.06 : 0.12 + i * 0.02;
      for (let k = 0; k < a.length; k += 3) {
        const x = b[k], y = b[k + 1];
        a[k + 2] = Math.sin(x * 2.4 + t * 1.3 + s.phase) * amp + Math.cos(y * 2.0 - t * 0.9 + s.phase) * amp * 0.75 + Math.sin((x + y) * 3.6 + t * 1.7) * amp * 0.25;
      }
      pos.needsUpdate = true;
      s.geo.computeVertexNormals();
    });
  }

  if (!RM && window.gsap && window.ScrollTrigger) {
    ScrollTrigger.create({ trigger: '.wl', start: 'top 65%', end: 'top 5%', scrub: true, onUpdate: (st) => { target = st.progress; } });
  } else target = progress = 1;

  scene0.classList.add('has-gl');
  renderer.setAnimationLoop(() => {
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    progress += (target - progress) * 0.08;
    layout(progress);
    if (!RM) wave(t); else if (!wave.done) { wave(0.6); wave.done = true; }
    renderer.render(scene, camera);
    placeLabels();
  });
}
