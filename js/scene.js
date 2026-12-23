// The 3D scene: it draws the shapes from shapes.js and moves between them as the page scrolls.
// docs/ARCHITECTURE.md explains how the parts fit together.
import * as THREE from 'three';
import { RoundedBoxGeometry } from '../vendor/three/RoundedBoxGeometry.js';
import { keyboard, keys, code, products, city, spell } from './shapes.js';

const canvas = document.getElementById('scene');
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch { document.documentElement.classList.add('no3d'); }
if (renderer) start();

/** Builds the scene and starts the frame loop. Only runs when WebGL is available. */
async function start() {
  const N = Math.max(200, ...[keyboard, code, city, ...Object.values(products)].map(s => s.blocks.length));
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t * t * (3 - 2 * t);
  const rand = Array.from({ length: N }, (_, i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); });

  /**
   * Pads a shape to N blocks. Spare blocks hide inside visible ones, so they split off when it comes apart.
   * @param {import('./shapes.js').Shape} shape
   * @returns {object} the shape plus, per block: p centre, s size, c colour, f3 finish (metal, rough, glow), parent source block
   */
  function pack(shape) {
    const real = shape.blocks.length, p = [], s = [], c = [], f3 = [], parent = [];
    for (let i = 0; i < N; i++) {
      const k = i < real ? i : 1 + (i - real) % (real - 1), [x, z, w, d, y, h, col] = shape.blocks[k], f = i < real ? 1 : .7;
      p.push(new THREE.Vector3(x, y + h / 2, z));
      s.push(new THREE.Vector3(w * f, h * f, d * f));
      c.push(new THREE.Color(col.hex));
      f3.push(new THREE.Vector3(col.metal, col.rough, col.glow));
      parent.push(k);
    }
    return { ...shape, p, s, c, f3, parent };
  }
  const packed = Object.fromEntries(Object.entries(products).map(([k, v]) => [k, pack(v)]));
  const chosen = () => document.querySelector('[name=kind]:checked').value;
  const nameField = document.getElementById('product');
  // Two shapes can be swapped by the visitor: the product and the spelled name.
  let product = packed[chosen()], word = pack(spell(nameField.value)), before = product, swapAt = 2, swap = 1;
  const board = pack(keyboard), town = pack(city), editor = pack(code);
  const shapes = () => [board, editor, product, town, word];

  // How each shape sits on screen: background, tilt to camera, turn, share of width/height, centre.
  const POSE = [
    { bg: '#4b0f1f', sun: 2.3, env: 1, tilt: .84, turn: -.2, w: .84, h: .58, x: .02, y: -.215, mw: 1.12, mh: .40, my: -.25 },
    { bg: '#1d0a10', sun: 2.4, env: 1.1, tilt: 1.02, turn: -.4, w: .50, h: .74, x: .225, y: -.02, mw: .90, mh: .46, my: -.22 },
    { bg: '#e9dfd5', sun: 2.2, env: .9, tilt: 1.12, turn: .26, w: .52, h: .78, x: .22, y: -.02, mw: .94, mh: .42, my: -.27 },
    { bg: '#160810', sun: .55, env: .55, tilt: .52, turn: .72, w: .56, h: .86, x: .215, y: -.1, mw: .94, mh: .5, my: -.25 },
    { bg: '#4b0f1f', sun: 2.2, env: 1.5, tilt: 1.0, turn: -.3, w: .50, h: .70, x: .225, y: -.02, mw: .88, mh: .40, my: -.22 },
  ].map(p => ({ ...p, bg: new THREE.Color(p.bg) }));

  // ---------- stage ----------
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(24, 1, 1, 200), group = new THREE.Group();
  scene.add(group);
  camera.position.z = 46;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = .95;
  // A photo studio: a dark room with softboxes, which is what the metal reflects.
  const studio = new THREE.Scene();
  studio.background = new THREE.Color('#33272a');
  const box = (color, power, w, h, x, y, z) => {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }));
    b.position.set(x, y, z);
    b.lookAt(0, 0, 0);
    studio.add(b);
  };
  box('#fff1e2', 5, 8, 2.6, -3, 9, -5);
  box('#ffe9d8', 1.5, 16, 12, 2, 10, 4);
  box('#fff8f0', 5, 3, 11, -10, 3, 5);
  box('#ffb690', 5, 2, 10, 10, 2, 2);
  box('#fff1e2', 1.6, 12, 3, 0, 2, 11);
  scene.environment = new THREE.PMREMGenerator(renderer).fromScene(studio, .03).texture;

  // Backdrop with a pool of light behind the object, dithered so it never bands.
  const back = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    depthTest: false, depthWrite: false, toneMapped: false,
    uniforms: { bg: { value: new THREE.Color() }, at: { value: new THREE.Vector2() }, aspect: { value: 1 } },
    vertexShader: 'varying vec2 v; void main() { v = position.xy; gl_Position = vec4(position.xy, 1., 1.); }',
    fragmentShader: `varying vec2 v; uniform vec3 bg; uniform vec2 at; uniform float aspect;
      void main() {
        vec2 d = (v - at) * vec2(max(aspect, .8), 1.);
        float lum = dot(bg, vec3(.3, .6, .1));
        vec3 c = bg * (1. + exp(-dot(d, d) * .9) * mix(1.1, .12, smoothstep(.0, .5, lum)));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
        gl_FragColor.rgb += (fract(sin(dot(gl_FragCoord.xy, vec2(12.99, 78.23))) * 43758.5) - .5) / 255.;
      }`,
  }));
  back.frustumCulled = false;
  back.renderOrder = -1;
  scene.add(back);

  const sun = new THREE.DirectionalLight('#fff6e6', 2.3);
  sun.position.set(-9, 16, 15);
  sun.castShadow = true;
  sun.shadow.mapSize.setScalar(innerWidth < 821 ? 1024 : 2048);
  Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
  sun.shadow.normalBias = .04;
  sun.shadow.radius = 7;
  scene.add(sun);

  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ color: '#12040a', opacity: .42 }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -.9;
  floor.receiveShadow = true;
  group.add(floor);

  // ---------- keycap letters, drawn once into a grid ----------
  const GRID = 8, CELL = 128, sheet = document.createElement('canvas');
  sheet.width = sheet.height = GRID * CELL;
  const letters = new THREE.CanvasTexture(sheet);
  letters.anisotropy = 4;
  /** Draws every key label into the sheet. Needs Outfit to be loaded, or the letters fall back to Arial. */
  function drawLetters() {
    const g = sheet.getContext('2d');
    g.clearRect(0, 0, sheet.width, sheet.height);
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    keys.forEach((k, i) => {
      g.font = `700 ${k.label.length > 1 ? (k.label.length > 6 ? 24 : 34) : 56}px Outfit, Arial, sans-serif`;
      g.fillText(k.label, (i % GRID + .5) * CELL, (Math.floor(i / GRID) + .53) * CELL);
    });
    letters.needsUpdate = true;
    dirty = true;
  }

  // ---------- blocks: one instanced mesh; corners keep their radius at any size ----------
  const geo = new RoundedBoxGeometry(1, 1, 1, 3, .2);
  const size = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
  const glyph = new THREE.InstancedBufferAttribute(new Float32Array(N).map((_, i) => i > 0 && i <= keys.length ? i - 1 : -1), 1);
  geo.setAttribute('iSize', size);
  const finish = new THREE.InstancedBufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage);
  geo.setAttribute('iGlyph', glyph);
  geo.setAttribute('iFinish', finish);
  const uniforms = { uLetters: { value: letters }, uShow: { value: 1 }, uLit: { value: 0 }, uTime: { value: 0 } };
  const place = `
    float rad = min(.09, min(iSize.x, min(iSize.y, iSize.z)) * .42);
    vec3 transformed = sign(position) * (iSize * .5 - rad) + normal * rad;
    transformed.xz -= sign(position.xz) * step(0., iGlyph) * uShow * .09 * (transformed.y / iSize.y + .5);`;
  const mat = new THREE.MeshStandardMaterial({ roughness: 1, metalness: 1, emissive: '#fff' });
  mat.onBeforeCompile = s => {
    Object.assign(s.uniforms, uniforms);
    const shared = 'uniform float uShow; varying vec3 vAt, vFace, vFinish, vRight; varying float vGlyph, vSeed;';
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 iSize, iFinish; attribute float iGlyph;' + shared)
      .replace('#include <begin_vertex>', place + `
        vAt = transformed; vFace = normal; vFinish = iFinish; vGlyph = iGlyph; vSeed = float(gl_InstanceID);
        vRight = normalize((modelViewMatrix * instanceMatrix * vec4(1., 0., 0., 0.)).xyz);`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        uniform sampler2D uLetters; uniform float uLit, uTime;` + shared + `
        float hash(vec3 p) { return fract(sin(dot(p, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec2 q = vAt.xz / .86 + .5;
        float n = floor(vGlyph + .5), isKey = step(0., n) * uShow;
        vec2 cell = vec2(mod(n, 8.), floor(n / 8.));
        float a = texture2D(uLetters, vec2((cell.x + q.x) / 8., 1. - (cell.y + q.y) / 8.)).a;
        a *= isKey * step(.6, vFace.y) * step(abs(q.x - .5), .49) * step(abs(q.y - .5), .49);
        float lum = dot(diffuseColor.rgb, vec3(.3, .6, .1));
        diffuseColor.rgb = mix(diffuseColor.rgb, lum > .25 ? vec3(.012, .002, .004) : vec3(1., .9, .8), a);`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mix(vFinish.y, .9, a);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vFinish.x * (1. - a);')
      // Keycaps are dished from side to side, like the real thing.
      .replace('#include <normal_fragment_maps>', 'normal = normalize(normal - vRight * clamp(q.x - .5, -.5, .5) * .34 * isKey * step(.6, vFace.y));')
      .replace('#include <emissivemap_fragment>', `
        totalEmissiveRadiance = diffuseColor.rgb * smoothstep(0., 1., vFinish.z) * (1. - smoothstep(1., 1.2, vFinish.z)) * 3.;
        float wall = smoothstep(1.2, 2., vFinish.z) * step(abs(vFace.y), .4);
        if (wall > 0.) {
          vec2 w = vec2(abs(vFace.x) > .5 ? vAt.z : vAt.x, vAt.y) * vec2(5., 4.2);
          vec2 id = floor(w), in2 = fract(w);
          float h = hash(vec3(id, vSeed + step(.5, abs(vFace.x)) * 300.));
          float on = smoothstep(h, h + .06, uLit) * (.75 + .25 * sin(uTime * (.4 + h) + h * 60.));
          float pane = step(.2, in2.x) * step(in2.x, .8) * step(.22, in2.y) * step(in2.y, .78);
          totalEmissiveRadiance = mix(vec3(1., .36, .1), vec3(1., .62, .3), fract(h * 17.)) * on * pane * wall * 1.5;
        }`);
  };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
  depth.onBeforeCompile = s => {
    s.uniforms.uShow = uniforms.uShow;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec3 iSize; attribute float iGlyph; uniform float uShow;')
      .replace('#include <begin_vertex>', place);
  };
  const mesh = new THREE.InstancedMesh(geo, mat, N);
  mesh.customDepthMaterial = depth;
  mesh.castShadow = mesh.receiveShadow = true;
  mesh.frustumCulled = false;
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.setColorAt(0, new THREE.Color());
  group.add(mesh);

  // ---------- words on the product screens ----------
  /**
   * Draws a product's labels into one texture and adds them to the scene as shape.words.
   * All four are made and sent to the graphics card before the first frame, so none of it interrupts a scroll.
   */
  function writeLabels(shape) {
    const LINE = 72, W = 1024, cv = document.createElement('canvas'), g = cv.getContext('2d'), pos = [], uv = [], idx = [];
    const rows = Math.ceil(shape.labels.length / 2);
    cv.width = W; cv.height = rows * LINE;
    g.font = '600 48px Outfit, Arial, sans-serif';
    g.textBaseline = 'middle';
    shape.labels.forEach(([text, x, z, size, y, color, align], i) => {
      const cx = (i % 2) * W / 2, cy = (i >> 1) * LINE, w = Math.min(W / 2 - 8, g.measureText(text).width + 8), k = size / 40;
      g.fillStyle = color;
      g.fillText(text, cx + 4, cy + LINE / 2, W / 2 - 16);
      const x0 = align === 'center' ? x - w * k / 2 : x, x1 = x0 + w * k, dz = LINE * k / 2, o = i * 4;
      pos.push(x0, y, z - dz, x1, y, z - dz, x1, y, z + dz, x0, y, z + dz);
      uv.push(cx / W, 1 - cy / cv.height, (cx + w) / W, 1 - cy / cv.height, (cx + w) / W, 1 - (cy + LINE) / cv.height, cx / W, 1 - (cy + LINE) / cv.height);
      idx.push(o, o + 2, o + 1, o, o + 3, o + 2);
    });
    const map = new THREE.CanvasTexture(cv);
    map.colorSpace = THREE.SRGBColorSpace;
    map.anisotropy = 8;
    shape.words = new THREE.Mesh(
      new THREE.BufferGeometry().setIndex(idx).setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)).setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)),
      new THREE.MeshBasicMaterial({ map, transparent: true, depthWrite: false, toneMapped: false }));
    shape.words.renderOrder = 2;
    group.add(shape.words);
    renderer.initTexture(map);
  }

  // ---------- typing ----------
  const press = new Float32Array(keys.length), goal = new Float32Array(keys.length), until = new Float32Array(keys.length);
  const byCode = new Map(keys.map((k, i) => [k.code, i]));
  const line = document.getElementById('typedText');
  if (matchMedia('(pointer: coarse)').matches) line.textContent = 'Tap the keys. The keyboard is live.';
  let typed = '', lastUser = -1e9;
  // Holds key i down for `hold` milliseconds.
  const hit = (i, now, hold = 130) => { goal[i] = 1; until[i] = now + hold; dirty = true; };
  /** Adds a character to the typed line, or removes one for 'Backspace'. Keeps the last 28. */
  function write(ch) {
    typed = ch === 'Backspace' ? typed.slice(0, -1) : (typed + ch).slice(-28);
    line.textContent = typed;
  }
  const inField = e => e.target.closest?.('input,textarea,select');
  addEventListener('keydown', e => {
    if (inField(e) || T > .6) return;
    const i = byCode.get(e.code), now = performance.now();
    if (i !== undefined) hit(i, now, 1e6);
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    // Mid-sentence, a space is a space. Otherwise it still scrolls the page.
    if (e.key === ' ' && now - lastUser < 5000 && !e.target.closest('a,button')) e.preventDefault();
    if (e.key.length === 1 || e.key === 'Backspace') { lastUser = now; write(e.key); }
  });
  addEventListener('keyup', e => { const i = byCode.get(e.code); if (i !== undefined) until[i] = 0; });
  addEventListener('blur', () => until.fill(0));

  const ray = new THREE.Raycaster(), plane = new THREE.Plane(), at = new THREE.Vector3(), mouse = new THREE.Vector2(), sway = new THREE.Vector2();
  /** Returns the index of the key under a pointer event, or -1. The keys are flat enough to test one plane instead of every block. */
  function keyUnder(e) {
    if (T > .3) return -1;
    ray.setFromCamera(new THREE.Vector2(e.clientX / innerWidth * 2 - 1, 1 - e.clientY / view.h * 2), camera);
    plane.normal.set(0, 1, 0).applyQuaternion(group.quaternion);
    plane.constant = -plane.normal.dot(group.localToWorld(at.set(0, 1, 0)));
    if (!ray.ray.intersectPlane(plane, at)) return -1;
    group.worldToLocal(at);
    return keys.findIndex((_, i) => { const p = board.p[i + 1], s = board.s[i + 1]; return Math.abs(at.x - p.x) < s.x / 2 && Math.abs(at.z - p.z) < s.z / 2; });
  }
  addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    mouse.set(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5);
    dirty = true;
    if (e.target.closest?.('a,button')) return;
    const i = keyUnder(e);
    if (i >= 0) hit(i, performance.now(), 90);
  });
  addEventListener('click', e => {
    if (e.target.closest?.('a,button,label,input')) return;
    const i = keyUnder(e);
    if (i < 0) return;
    const { code: c, label } = keys[i], now = performance.now();
    hit(i, now, 160);
    lastUser = now;
    if (c === 'Space') write(' '); else if (c === 'Backspace') write(c); else if (label.length === 1) write(label.toLowerCase());
  });

  // Until someone types, the keyboard types its own name now and then.
  const DEMO = [...'CODEV'].map(c => 'Key' + c).concat('Period', 'KeyI', 'KeyN', 'KeyG', 'Enter');
  let demoAt = 2600, demoN = 0;
  function demo(now) {
    if (calm.matches || now - lastUser < 9000 || now < demoAt || T > .2) return;
    hit(byCode.get(DEMO[demoN]), now, 120);
    demoN = (demoN + 1) % DEMO.length;
    demoAt = now + (demoN ? 170 + rand[demoN] * 130 : 4200);
  }

  document.getElementById('kinds').addEventListener('change', () => {
    const old = product; product = packed[chosen()]; startSwap(2, old);
  });
  nameField.addEventListener('input', () => { const old = word; word = pack(spell(nameField.value)); startSwap(4, old); });
  // Going back to the page can restore an earlier choice without a change event.
  addEventListener('pageshow', () => { product = packed[chosen()]; dirty = true; });
  /** Morphs the shape at `stage` from `old` to its new version, or switches at once when it is out of view or motion is reduced. */
  function startSwap(stage, old) {
    before = old; swapAt = stage; dirty = true;
    swap = calm.matches || Math.abs(T - stage) > .9 ? 1 : 0;
  }

  // ---------- scroll ----------
  const stages = [...document.querySelectorAll('.stage')], end = document.querySelector('.solid'), head = document.getElementById('top');
  let T = 0, speed = 0, want = 0, tops = [], endTop = 0, dirty = true;
  const view = { w: 1, h: 1, W: 1, H: 1, phone: false };
  const copies = stages.map(s => s.firstElementChild), shown = [];
  let ratio = 0, seen = '';
  /** Reads the layout after a resize or a change in page height. */
  function measure() {
    view.w = canvas.clientWidth; view.h = canvas.clientHeight; view.phone = view.w < 821;
    ratio ||= Math.max(1, Math.min(devicePixelRatio, 1.75, Math.sqrt(5e6 / (view.w * view.h))));
    // Resizing the canvas is slow, and phones report a resize whenever the address bar moves.
    const now = [view.w, view.h, ratio].join();
    if (now !== seen) {
      seen = now;
      renderer.setPixelRatio(ratio);
      renderer.setSize(view.w, view.h, false);
      camera.aspect = view.w / view.h;
      camera.updateProjectionMatrix();
      view.H = 2 * camera.position.z * Math.tan(camera.fov * Math.PI / 360);
      view.W = view.H * camera.aspect;
    }
    tops = stages.map(s => s.offsetTop);
    endTop = end.offsetTop;
    onScroll();
  }
  /** Turns the scroll position into a target stage (want) and fades each section's words. */
  function onScroll() {
    want = 0;
    // Each change is spread over one and a half screens of scrolling.
    for (let i = 1; i < tops.length; i++) want += clamp((scrollY - tops[i]) / view.h / 1.5 + 1);
    if (calm.matches) want = Math.round(want);
    // Words fade out before they reach the menu, and in once the last ones have gone.
    stages.forEach((stage, i) => {
      const leave = scrollY - (tops[i] + stage.offsetHeight - view.h), enter = scrollY - tops[i] + view.h * .62;
      const show = Math.min(clamp(1 - leave / (view.h * .2)), i ? clamp(enter / (view.h * .4)) : 1).toFixed(3);
      if (shown[i] !== show) copies[i].style.opacity = shown[i] = show;
    });
    head.style.position = scrollY > endTop - 80 ? 'absolute' : '';
    dirty = true;
  }
  addEventListener('scroll', onScroll, { passive: true });
  calm.addEventListener('change', onScroll);
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);

  // ---------- frame ----------
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), qx = new THREE.Quaternion(), one = new THREE.Vector3(1, 1, 1);
  const bg = new THREE.Color();
  const X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1);
  let born = 0, last = 0, lit = 0;

  // One block's place, size, colour and finish.
  const block = () => ({ p: new THREE.Vector3(), s: new THREE.Vector3(), c: new THREE.Color(), f: new THREE.Vector3() });
  const from = block(), to = block(), old = block(), next = block(), out = block(), { p, s, c } = out;
  const read = (S, i, o) => { o.p.copy(S.p[i]); o.s.copy(S.s[i]); o.c.copy(S.c[i]); o.f.copy(S.f3[i]); };

  // Move a block from a to b; returns how far it has turned.
  // Blocks leave in a wave from left to right and flip half a turn, which lands a box exactly square.
  function blend(a, b, o, i, f) {
    const late = i ? clamp(a.p.x / 15 + .5) * .42 + rand[i] * .12 : 0;
    const t = ease(clamp(f * 1.54 - late)), arc = i ? Math.sin(t * Math.PI) * (1.6 + rand[i] * 2) : 0;
    o.p.lerpVectors(a.p, b.p, t);
    o.s.lerpVectors(a.s, b.s, t);
    o.c.lerpColors(a.c, b.c, t);
    o.f.lerpVectors(a.f, b.f, t);
    o.p.y += arc;
    return t;
  }

  // If this machine can't keep up, draw fewer pixels rather than drop frames.
  let slow = 0, counted = 0;
  function watch(ms) {
    if (ms > 200) return;
    slow += ms;
    if (++counted < 45) return;
    if (slow / counted > 21 && ratio > 1) {
      ratio = Math.max(1, ratio - .35);
      if (sun.shadow.mapSize.x > 1024) { sun.shadow.mapSize.setScalar(1024); sun.shadow.map?.dispose(); sun.shadow.map = null; }
      measure();
    }
    slow = counted = 0;
  }

  /** Draws one frame. T is the position between stages: 1.5 is halfway from the code to the product. Skips the work when nothing moves. */
  function frame(now) {
    requestAnimationFrame(frame);
    const ms = now - last, dt = Math.min(.05, ms / 1000);
    last = now;
    if (document.hidden || scrollY > endTop) return;
    born ||= now;
    demo(now - born);
    const intro = calm.matches ? 9 : (now - born) / 1000;
    // A spring with no bounce: it eases in as well as out, so wheel steps don't show.
    if (calm.matches || (Math.abs(want - T) < .0004 && Math.abs(speed) < .002)) { T = want; speed = 0; }
    else { speed += ((want - T) * 64 - 16 * speed) * dt; T = clamp(T + speed * dt, 0, shapes().length - 1); }
    if (swap < 1) swap = Math.min(1, swap + dt / 1.3);
    let moving = T !== want || swap < 1 || intro < 2.2 || (!calm.matches && T > 2 && T < 4);
    for (let i = 0; i < press.length; i++) {
      if (now > until[i]) goal[i] = 0;
      const d = goal[i] - press[i];
      if (Math.abs(d) > .002) { press[i] += d * (1 - Math.exp(-dt * (d > 0 ? 45 : 16))); moving = true; }
      if (goal[i]) moving = true;
    }
    if (!calm.matches && sway.distanceTo(mouse) > .001) { sway.lerp(mouse, 1 - Math.exp(-dt * 5)); moving = true; }
    if (!moving && !dirty) { slow = counted = 0; return; }
    if (intro > 2.5) watch(ms);
    dirty = false;

    const all = shapes(), a = Math.min(all.length - 2, Math.floor(T)), f = T - a, A = all[a], B = all[a + 1];
    const swapping = swap < 1 && (a === swapAt || a + 1 === swapAt);
    const busy = Math.min(clamp(T - 2), clamp(4 - T)), secs = now / 1000;
    for (let i = 0; i < N; i++) {
      let turn = 0;
      read(A, i, from);
      read(B, i, to);
      if (swapping) {
        const o = a === swapAt ? from : to;
        read(before, i, old);
        read(all[swapAt], i, next);
        turn = blend(old, next, o, i, swap);
        // The swap's own flip only shows while its shape is the one in view.
        if (Math.abs(T - swapAt) > .5) turn = 0;
      }
      const move = blend(from, to, out, i, f);
      if (move > 0 && move < 1) turn += move;
      if (a === 0) {
        const k = board.parent[i], stay = 1 - clamp(move * 4);
        if (k) {
          p.y -= press[k - 1] * .3 * stay;
          const drop = 1 - clamp((intro - (keyboard.blocks[k][0] + 8) * .055 - rand[k] * .3) / .6);
          p.y += drop * drop * drop * 9 * stay;
        }
      }
      if (busy > .9 && !calm.matches && i) {
        const g = (busy - .9) * 10, k = town.parent[i];
        if (k >= city.cars) {
          const along = ((secs * (.6 + rand[k] * .8) + rand[k] * 13) % 13 - 6.5) * (k % 2 ? 1 : -1);
          if (city.blocks[k][2] < .4) p.z = mix(p.z, along, g); else p.x = mix(p.x, along, g);
        }
      }
      if (i && turn % 1) q.setFromAxisAngle(rand[i] < .7 ? X : Z, turn * Math.PI);
      else q.identity();
      mesh.setMatrixAt(i, m.compose(p, q, one));
      mesh.setColorAt(i, c);
      size.setXYZ(i, s.x, s.y, s.z);
      finish.setXYZ(i, out.f.x, out.f.y, out.f.z);
    }
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = size.needsUpdate = finish.needsUpdate = true;
    // The city lights come on once it is standing.
    lit = calm.matches ? .6 : busy > .8 ? mix(lit, .6, 1 - Math.exp(-dt * .8)) : mix(lit, .02, 1 - Math.exp(-dt * 6));
    uniforms.uLit.value = lit;
    uniforms.uTime.value = calm.matches ? 0 : secs;
    for (const shape of Object.values(packed)) {
      const w = shape.words;
      w.material.opacity = shape === product ? clamp(1 - Math.abs(T - 2) * 7) * (swapAt === 2 ? clamp(swap * 6 - 5) : 1) : 0;
      w.visible = w.material.opacity > 0;
    }
    uniforms.uShow.value = a === 0 ? 1 - clamp(f * 5) : 0;

    const g = ease(f), P = POSE[a], Q = POSE[a + 1];
    const fit = (o, S, n) => {
      if (swapping && n === swapAt) S = { w: mix(before.w, S.w, ease(swap)), d: mix(before.d, S.d, ease(swap)) };
      const w = view.phone ? o.mw : o.w, h = view.phone ? o.mh : o.h;
      const turned = Math.abs(Math.cos(o.turn)), side = Math.abs(Math.sin(o.turn));
      return Math.min(w * view.W / (S.w * turned + S.d * side), h * view.H / ((S.d * turned + S.w * side) * Math.sin(o.tilt) + 1.5));
    };
    group.scale.setScalar(mix(fit(P, A, a), fit(Q, B, a + 1), g));
    group.position.set(view.phone ? 0 : mix(P.x, Q.x, g) * view.W, (view.phone ? mix(P.my, Q.my, g) : mix(P.y, Q.y, g)) * view.H, 0);
    group.quaternion.setFromAxisAngle(X, mix(P.tilt, Q.tilt, g) + sway.y * .1)
      .multiply(qx.setFromAxisAngle(Y, mix(P.turn, Q.turn, g) + sway.x * .16));
    bg.lerpColors(P.bg, Q.bg, g);
    back.material.uniforms.bg.value.copy(bg);
    head.classList.toggle('dark', bg.g > .2);
    back.material.uniforms.at.value.set(group.position.x / view.W * 2, group.position.y / view.H * 2 + .15);
    back.material.uniforms.aspect.value = view.w / view.h;
    sun.intensity = mix(P.sun, Q.sun, g);
    scene.environmentIntensity = mix(P.env, Q.env, g);
    renderer.render(scene, camera);
  }

  // Wait briefly for the fonts, then prepare every texture and shader before the first frame.
  const fonts = document.fonts ? Promise.all([document.fonts.load('700 60px Outfit'), document.fonts.load('600 48px Outfit')]) : null;
  await Promise.race([fonts, new Promise(done => setTimeout(done, 1500))]).catch(() => {});
  drawLetters();
  Object.values(packed).forEach(writeLabels);
  measure();
  T = want;
  await renderer.compileAsync(scene, camera);
  requestAnimationFrame(frame);
}
