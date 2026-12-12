import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { Sky } from 'three/addons/objects/Sky.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { GTAOPass } from 'three/addons/postprocessing/GTAOPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { RectAreaLightUniformsLib } from 'three/addons/lights/RectAreaLightUniformsLib.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { PLANTS, PROPS, decor, setParent, getParent } from './kit.js';
import { CONTATO, STATUS, STUDIO } from './config.js';

// ---------- venda: situação das unidades, WhatsApp do corretor, métricas ----------
const ST = { disponivel: ['Disponível', 'ok'], reservado: ['Reservado', 'res'], vendido: ['Vendido', 'sold'] };
const stOf = n => ST[STATUS[n]] || null;
const waLink = n => CONTATO.whatsapp ? `https://wa.me/${CONTATO.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent(CONTATO.mensagem.replace('{apto}', n))}` : null;
const track = (name, data) => { try { window.va && window.va('event', { name, data }); } catch (e) { } };
const STAND = location.hash === '#stand'; // modo stand: tela no estande, volta sozinho ao prédio girando
import { buildMaterials, M, setAniso, FLOORS, WALLS, setFloorFinish, setWallFinish, WALKABLE } from './materials.js';
import { buildBuilding } from './building.js';
import { PAVIMENTOS, UNIDADES, POS, AMBIENTES, LUGARES, ROTULOS, TRANSPARENCIA, FONTE_URL, EYE, DIM } from './data.js';

const $ = s => document.querySelector(s);
const loadT = $('#lt');
const isMobile = matchMedia('(max-width: 700px), (pointer: coarse)').matches;

window.__boot = 1;
// ---------- cena ----------
const canvas = $('#c');
// a biblioteca 3D exige WebGL 2; sem ele, mostra um aviso claro em vez de travar
if (!document.createElement('canvas').getContext('webgl2')) {
  loadT.textContent = 'Este navegador não oferece WebGL 2, necessário para a experiência 3D. Tente o Chrome, Edge, Safari ou Firefox atualizados.';
  throw new Error('WebGL2 indisponível');
}
const renderer = new THREE.WebGLRenderer({ canvas, antialias: !isMobile || devicePixelRatio < 2, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, isMobile ? 1.6 : 2));
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = .95;
setAniso(renderer.capabilities.getMaxAnisotropy());
const scene = new THREE.Scene();
// céu físico; o mesmo céu ilumina reflexos e vidros. Três horários: dia, entardecer e noite.
const sky = new Sky(); sky.scale.setScalar(900); scene.add(sky);
scene.fog = new THREE.Fog('#c9d3d4', 90, 330);
const camera = new THREE.PerspectiveCamera(50, 1, .05, 400);
const controls = new OrbitControls(camera, canvas); controls.enableDamping = true; controls.dampingFactor = .07;
const hemi = new THREE.HemisphereLight('#f4f1ea', '#6b6656', .35); scene.add(hemi);
const sun = new THREE.DirectionalLight('#ffe7c4', 3.0); sun.target.position.set(12.6, 4, 0);
sun.castShadow = true; sun.shadow.mapSize.set(isMobile ? 2048 : 4096, isMobile ? 2048 : 4096);
Object.assign(sun.shadow.camera, { left: -26, right: 26, top: 26, bottom: -26, near: 1, far: 110 });
sun.shadow.bias = -.0004; sun.shadow.normalBias = .03; scene.add(sun, sun.target);
const TOD = {
  dia: { hdr: 'quarry_01_1k', env: .9, win: ['#e8eef5', 9], n: 'Dia', icon: 'i-sun', sky: [-8, 30, 18], tur: 3, ray: 1.0, sun: 3.4, sunC: '#fff4e2', light: null, hemi: [.5, '#f4f1ea', '#6b6656'], exp: .85, fog: ['#d2dbe0', 90, 330], glow: 0, lamp: 0, inner: 1 },
  tarde: { hdr: 'quarry_01_1k', env: .85, win: ['#ffe2c2', 7], n: 'Entardecer', icon: 'i-dusk', sky: [-12, 18, 26], tur: 5, ray: 1.4, sun: 3.0, sunC: '#ffe7c4', light: null, hemi: [.35, '#f4f1ea', '#6b6656'], exp: .95, fog: ['#c9d3d4', 90, 330], glow: .12, lamp: .6, inner: 1.1 },
  noite: { hdr: 'moonless_golf_1k', env: 1.4, win: ['#7f93c4', .35], n: 'Noite', icon: 'i-moon', sky: [-12, -1.2, 26], tur: 2, ray: 2.0, sun: .55, sunC: '#8ea6cf', light: [10, 30, -14], hemi: [.3, '#5a6f96', '#1d2430'], exp: 1.3, fog: ['#131b25', 60, 260], glow: 1.3, lamp: 1.6, inner: 1.7 },
};
let tod = 'tarde', envTex = null, envRT = null;
const pmrem = new THREE.PMREMGenerator(renderer);
function setTOD(k) {
  tod = k; const t = TOD[k], dir = new THREE.Vector3(...t.sky).normalize();
  const u = sky.material.uniforms; u.turbidity.value = t.tur; u.rayleigh.value = t.ray; u.mieCoefficient.value = .004; u.mieDirectionalG.value = .82; u.sunPosition.value.copy(dir);
  const ld = t.light ? new THREE.Vector3(...t.light).normalize() : dir;
  sun.position.copy(ld).multiplyScalar(40).add(sun.target.position); sun.intensity = t.sun; sun.color.set(t.sunC);
  hemi.intensity = t.hemi[0]; hemi.color.set(t.hemi[1]); hemi.groundColor.set(t.hemi[2]);
  renderer.toneMappingExposure = t.exp; scene.fog.color.set(t.fog[0]); scene.fog.near = t.fog[1]; scene.fog.far = t.fog[2];
  const env = new THREE.Scene(), s2 = new Sky(); s2.scale.setScalar(900); for (const q of ['turbidity', 'rayleigh', 'mieCoefficient', 'mieDirectionalG', 'sunPosition']) s2.material.uniforms[q].value = u[q].value.clone ? u[q].value.clone() : u[q].value; env.add(s2);
  const g = new THREE.Mesh(new THREE.CircleGeometry(800, 16), new THREE.MeshBasicMaterial({ color: k === 'noite' ? '#11161c' : '#6a6656' })); g.rotation.x = -Math.PI / 2; g.position.y = -2; env.add(g);
  const old = envRT; envRT = pmrem.fromScene(env, .02); envTex = envRT.texture; scene.environment = envTex; old && old.dispose();
  s2.geometry.dispose(); s2.material.dispose(); g.geometry.dispose(); g.material.dispose();
  // céu fotográfico (HDRI) para reflexos e luz ambiente mais naturais; o céu físico continua ao fundo
  loadHDR(k).then(rt => { if (rt && tod === k) { scene.environment = rt.texture; applyEnv(); wake(); } });
  applyEnv(); placeWindows();
  if (M.glass) applyGlow();
  const b = $('#todBtn'); if (b) b.innerHTML = `<svg class="i"><use href="#${t.icon}"/></svg><span>${t.n}</span>`;
  wake();
}
// arquivos binários vêm empacotados em módulos (base64), pois a hospedagem só serve tipos web
const b64 = s => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };
const hdrCache = {}, hdrLoader = new RGBELoader();
function loadHDR(k) {
  hdrCache[k] ||= import('../env/' + TOD[k].hdr + '.js').then(m => {
    const d = hdrLoader.parse(b64(m.default).buffer);
    const t = new THREE.DataTexture(d.data, d.width, d.height, THREE.RGBAFormat, d.type);
    t.colorSpace = THREE.LinearSRGBColorSpace; t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.generateMipmaps = false; t.flipY = true; t.needsUpdate = true;
    const rt = pmrem.fromEquirectangular(t); t.dispose(); return rt;
  }).catch(e => { console.warn(e); return null; });
  return hdrCache[k];
}
// dentro de casa a luz do céu entra só pelas janelas: o ambiente geral cai e as janelas viram fontes de luz suaves
const inside = () => cur.mode === 'unit' || (cur.mode === 'place' && (cur.place === 'hall' || cur.place === 'garagem'));
function applyEnv() {
  const k = TOD[tod].env * (inside() ? .26 : 1);
  for (const m of [...Object.values(M), ...propMats]) { if (m.userData.envBase === undefined) m.userData.envBase = m.envMapIntensity ?? 1; m.envMapIntensity = m.userData.envBase * k; }
  hemi.intensity = TOD[tod].hemi[0] * (inside() ? .25 : 1);
}
RectAreaLightUniformsLib.init();
const winL = Array.from({ length: 5 }, () => { const l = new THREE.RectAreaLight('#fff', 0, 1, 1); scene.add(l); return l; });
// janelas de cada tipologia em coordenadas locais: [x0, x1, y0, y1, plano, eixo]  eixo 'z' = fachada, 'x' = lateral
const WIN = {
  padrao: [[4.35, 10.3, 0, 2.5, 9.4, 'z'], [.5, 3.6, 0, 2.45, 9.4, 'z'], [7.0, 9.0, .5, 2.3, 0, 'x'], [.6, 2.6, .5, 2.3, 0, 'x']],
  cobertura: [[4.3, 10.6, 0, 2.5, 6.0, 'z'], [.4, 3.7, 0, 2.45, 6.0, 'z'], [2.6, 5.4, .5, 2.3, 0, 'x'], [4.2, 7.8, 3.1, 5.4, 7.4, 'z'], [.6, 3.4, 3.1, 5.4, 7.4, 'z']],
};
function placeWindows() {
  const u = cur.mode === 'unit' ? unitOf(cur.unit) : null, t = TOD[tod];
  winL.forEach(l => l.intensity = 0);
  if (!u) return wake();
  const y0 = PAVIMENTOS[floorOf(u.piso)].y, p = POS[u.pos];
  (u.n === 501 ? WIN.cobertura : WIN.padrao).forEach((w, i) => {
    const [a, b, lo, hi, f, ax] = w, l = winL[i], ym = (lo + hi) / 2;
    const ctr = ax === 'z' ? W(u.pos, y0, [(a + b) / 2, ym, f - .06]) : W(u.pos, y0, [f + .06, ym, (a + b) / 2]);
    const n = ax === 'z' ? new THREE.Vector3(0, 0, -p.sz) : new THREE.Vector3(p.sx, 0, 0);
    l.position.copy(ctr); l.width = b - a; l.height = hi - lo; l.lookAt(ctr.clone().add(n));
    l.color.set(t.win[0]); l.intensity = t.win[1] * (i === 0 ? 1 : .8);
  });
  wake();
}
// janelas acesas e luminárias: só vistas de fora; dentro do apartamento o vidro fica transparente
function applyGlow() {
  const t = TOD[tod], outside = cur.mode === 'building' || cur.mode === 'floor' || cur.mode === 'intro' || (cur.mode === 'place' && cur.place !== 'hall' && cur.place !== 'garagem');
  M.glass.emissive.set('#ffb766'); M.glass.emissiveIntensity = outside ? t.glow : 0;
  M.curtain.emissive.set('#ffcf8a'); M.curtain.emissiveIntensity = outside ? t.glow * .7 : 0;
  M.lampGlow.emissiveIntensity = t.lamp;
  for (const m of [M.lamp, M.pend]) m.emissiveIntensity = tod === 'noite' ? 1.4 : .4;
  M.ring.emissiveIntensity = tod === 'noite' ? 2 : .8;
  M.spot.emissiveIntensity = tod === 'noite' ? 3 : tod === 'tarde' ? 1.2 : .5;
  applyEnv(); placeWindows();
}

// ---------- qualidade: oclusão de ambiente (cantos e contatos) no modo realista ----------
// Realista só onde há suporte a alvos de cor em ponto flutuante; sem escolha salva, começa Realista no computador e Leve no celular
const canHQ = renderer.extensions.has('EXT_color_buffer_float') || renderer.extensions.has('EXT_color_buffer_half_float');
let hiQ = !isMobile && canHQ, userQ = false;
try { const q = localStorage.getItem('cipo-q'); if (q) { hiQ = q === 'alta' && canHQ; userQ = true; } } catch (e) { }
function setShadowSize(n) { if (sun.shadow.mapSize.x === n) return; sun.shadow.mapSize.set(n, n); if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } }
// acabamento fotográfico: curva de contraste suave, vinheta leve e granulação fina
const GRADE = {
  uniforms: { tDiffuse: { value: null } },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `uniform sampler2D tDiffuse; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = texture2D(tDiffuse, vUv).rgb;
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.16);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 1.04);
      vec2 d = vUv - 0.5; c *= 1.0 - 0.32 * smoothstep(0.32, 0.92, length(d * vec2(1.0, 0.82)));
      c += (h(gl_FragCoord.xy) - 0.5) * 0.016;
      gl_FragColor = vec4(c, 1.0);
    }`,
};
// o pós-processamento só é criado quando o modo Realista é usado (economiza memória no modo Leve)
let composer = null;
function getComposer() {
  if (composer) return composer;
  composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { samples: 4, type: THREE.HalfFloatType }));
  composer.addPass(new RenderPass(scene, camera));
  const ao = new GTAOPass(scene, camera, 1, 1); ao.updateGtaoMaterial({ radius: .45, distanceExponent: 1.6, thickness: 1.2, scale: 1.1, samples: 12 }); ao.blendIntensity = .9;
  composer.addPass(ao);
  // brilho suave em luminárias e janelas muito claras, como numa foto
  composer.addPass(new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), .18, .55, .95));
  composer.addPass(new OutputPass());
  composer.addPass(new ShaderPass(GRADE));
  composer.setPixelRatio(renderer.getPixelRatio()); composer.setSize(innerWidth, innerHeight);
  return composer;
}

// ---------- estado ----------
let B = null, cur = { mode: 'intro' }, anim = null, dirty = 3;
function wake() { dirty = 3; }
const LD = [[6.1, 2.1, 6.8, 6, 7], [5.45, 1.6, 2.25, 3, 5], [9.3, 2.3, 6.5, 4, 6], [2, 2.3, 1.6, 4, 6], [1.8, 2.3, 8, 4, 6], [1.4, 2.3, 4.8, 3, 4]];
const LD501 = [[6.0, 2.2, 4.0, 6, 7], [6.3, 1.8, 1.7, 3, 5], [1.8, 2.3, 4.2, 4, 6], [6.0, 5.2, 3.0, 4, 6], [6.0, 5.2, 6.0, 4, 6], [9.0, 2.3, 3.0, 3, 5]];
const rig = LD.map(() => { const l = new THREE.PointLight('#ffd9a8', 0, 6, 2); scene.add(l); return l; });
const fire = new THREE.PointLight('#ff8c3a', 0, 4.5, 2); scene.add(fire);
const unitOf = n => UNIDADES.find(u => u.n === n);
const floorOf = id => PAVIMENTOS.findIndex(p => p.id === id);
function W(pos, y0, [x, y, z]) { const p = POS[pos]; return new THREE.Vector3(p.px + p.sx * x, y0 + y, p.sz * z); }
function placeRig(u) {
  const k = TOD[tod].inner;
  if (u) {
    const y0 = PAVIMENTOS[floorOf(u.piso)].y, list = u.n === 501 ? LD501 : LD;
    list.forEach((d, i) => { rig[i].position.copy(W(u.pos, y0, d)); rig[i].intensity = d[3] * k; rig[i].distance = d[4]; });
    fire.position.copy(W(u.pos, y0, u.n === 501 ? [9.2, .8, 5.3] : [7.95, .8, 8.4])); fire.intensity = 4;
  } else if (u === null && cur.place === 'garagem') {
    // garagem: luminárias conceituais distribuídas no teto
    const gp = [[5, -.8, 5], [12.6, -.8, 5.5], [20, -.8, 5], [5, -.8, -4], [17, -.8, -4], [24, -.8, 1]];
    rig.forEach((l, i) => { const q = gp[i % gp.length]; l.position.set(...q); l.intensity = 3.5 * Math.max(k, .8); l.distance = 12; });
    fire.intensity = 0;
  } else {
    const hp = [[12.6, 2.6, 7], [12.6, 6, 7], [12.6, 9.5, 7], [12.6, 13, 7], [12.6, -1, 0], [3.5, .8, 14.4]];
    rig.forEach((l, i) => { l.position.set(...hp[i]); l.intensity = (i < 4 ? 5 : 3) * k; l.distance = 8; });
    fire.position.set(3.5, .6, 14.4); fire.intensity = 3;
  }
}

// ---------- plantas escaneadas (Poly Haven, CC0): só dentro da unidade visitada ----------
// no celular as texturas dos modelos vêm na versão leve (512 px)
const gManager = new THREE.LoadingManager(); gManager.setURLModifier(u => isMobile ? u.replace('_1k.jpg', '_512.jpg') : u);
const gltf = new GLTFLoader(gManager), props = new THREE.Group(), propMats = new Set(); scene.add(props);
let plantLib = null, propsFor = null;
function loadPlants() {
  plantLib ||= Promise.all(['potted_plant_02', 'potted_plant_04', 'pachira_aquatica_01', 'calathea_orbifolia_01', 'modern_arm_chair_01', 'mid_century_lounge_chair', 'coffee_table_round_01', 'dining_chair_02', 'ceramic_vase_03', 'stone_fire_pit'].map(n =>
    import(`../models/${n}/${n}.js`).then(m => gltf.parseAsync(glb(m.json, b64(m.bin)), `models/${n}/`)).then(g => [n, g.scene]))).then(Object.fromEntries).catch(e => { console.warn(e); return null; });
  return plantLib;
}
// remonta um .glb em memória (cabeçalho + JSON + binário) para o carregador glTF
function glb(json, bin) {
  const enc = new TextEncoder(); let j = enc.encode(JSON.stringify(json)); const jp = (4 - j.length % 4) % 4, bp = (4 - bin.length % 4) % 4;
  const total = 12 + 8 + j.length + jp + 8 + bin.length + bp, buf = new ArrayBuffer(total), dv = new DataView(buf), u = new Uint8Array(buf);
  dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, total, true);
  dv.setUint32(12, j.length + jp, true); dv.setUint32(16, 0x4E4F534A, true); u.set(j, 20); u.fill(0x20, 20 + j.length, 20 + j.length + jp);
  const o = 20 + j.length + jp; dv.setUint32(o, bin.length + bp, true); dv.setUint32(o + 4, 0x004E4942, true); u.set(bin, o + 8);
  return buf;
}
// vaso de cerâmica torneado
function planterPot(r, h, mat) {
  const pts = [[0, 0], [r * .78, 0], [r * .82, h * .04], [r, h * .9], [r * 1.02, h], [r * .93, h], [r * .9, h * .93], [0, h * .93]].map(p => new THREE.Vector2(p[0], p[1]));
  const m = new THREE.Mesh(new THREE.LatheGeometry(pts, 32), mat); m.castShadow = m.receiveShadow = true; return m;
}
function part(lib, file, names) {
  const g = new THREE.Group();
  for (const n of names) { const o = lib[file].getObjectByName(n).clone(); o.position.x = 0; o.position.z = 0; g.add(o); }
  return g;
}
function makePlant(lib, s, top, i) {
  const g = new THREE.Group();
  if (top) { const p = lib.potted_plant_04.clone(); p.scale.setScalar(1.5); g.add(p); }
  else if (s >= 1.15) { g.add(planterPot(.24, .42, M.planter)); const t = part(lib, 'pachira_aquatica_01', ['pachira_aquatica_01_bark_d', 'pachira_aquatica_01_leaves_d']); t.scale.setScalar(.72); t.position.y = .38; g.add(t); }
  else if (s >= .95 && i % 2 === 0) { g.add(planterPot(.2, .36, i % 4 ? M.planterDark : M.planter)); const t = part(lib, 'pachira_aquatica_01', ['pachira_aquatica_01_bark_c', 'pachira_aquatica_01_leaves_c']); t.position.y = .33; g.add(t); }
  else if (s >= .7) { const p = lib.potted_plant_02.clone(); p.scale.setScalar(Math.min(1.3, s * 1.15)); g.add(p); }
  else { g.add(planterPot(.17, .26, M.planterDark)); const t = part(lib, 'calathea_orbifolia_01', ['calathea_orbifolia_01_a']); t.position.y = .24; g.add(t); }
  g.rotation.y = i * 2.39;
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; propMats.add(o.material); } });
  return g;
}
const swapM = () => new Set([M.leafI, M.potI, M.armI, M.ctI, M.chairI, M.chairLegI, M.bookA, M.bookB, M.bookC, M.ceramic, M.ceramicDark]);
// peças externas escaneadas (fogo de chão), colocadas uma vez quando a biblioteca chega
let extDone = false;
function setExterior(lib) {
  if (extDone || !lib || !B) return; extDone = true;
  const f = lib.stone_fire_pit.clone(); f.scale.setScalar(1.1); f.position.set(3.5, 0, 14.4);
  f.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; propMats.add(o.material); } });
  B.top.add(f); M.pitStone.visible = false;
  // a chama desce para dentro do anel de pedras
  for (const fl of flames) { const p = fl.getWorldPosition(new THREE.Vector3()); if (Math.hypot(p.x - 3.5, p.z - 14.4) < .6) { fl.position.y -= .2; fl.scale.set(.75, 1, .75); } }
  applyEnv(); wake();
}
function makeProp(lib, p) {
  const g = new THREE.Group();
  if (p.kind === 'arm') g.add(lib.modern_arm_chair_01.clone());
  else if (p.kind === 'lounge') g.add(lib.mid_century_lounge_chair.clone());
  else if (p.kind === 'ctable') { const t = lib.coffee_table_round_01.clone(); t.scale.setScalar(.8); g.add(t); }
  else if (p.kind === 'dchair') g.add(lib.dining_chair_02.clone());
  else if (p.kind === 'vase') { const v = lib.ceramic_vase_03.clone(); v.scale.setScalar(1.1); g.add(v); }
  else if (p.kind === 'decor') { const prev = getParent(); setParent(g); decor(0, p.top, 0, 1, false); setParent(prev); }
  g.rotation.y = p.ry + (FRONT[p.kind] || 0);
  g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; propMats.add(o.material); } });
  g.position.copy(p.p); return g;
}
// correção de frente de cada modelo (graus em radianos) e altura do tampo das mesas trocadas
const FRONT = { arm: 0, lounge: 0 };
function setInterior(n) {
  highlight(null); if (n == null) showMini(null);
  const wa = n != null && waLink(n); waBtn.hidden = !wa; if (wa) waBtn.href = wa;
  if (propsFor === n) return; propsFor = n;
  props.clear(); const SW = swapM();
  B.floors.forEach(f => f.group.children.forEach(o => { if (SW.has(o.material)) o.visible = true; }));
  if (n == null || (!PLANTS[n] && !PROPS[n])) return wake();
  return loadPlants().then(lib => {
    setExterior(lib);
    if (!lib || propsFor !== n) return;
    const fi = floorOf(unitOf(n).piso);
    B.floors[fi].group.children.forEach(o => { if (SW.has(o.material)) o.visible = false; });
    (PLANTS[n] || []).forEach((p, i) => { const g = makePlant(lib, p.s, p.top, i); g.position.copy(p.p); props.add(g); });
    const list = PROPS[n] || [], hasCT = list.some(p => p.kind === 'ctable');
    for (const p of list) {
      if (p.kind === 'decor') { p.top = (hasCT && p.d.position.distanceTo(list.find(q => q.kind === 'ctable')?.d.position ?? p.d.position) < .6) ? .393 : p.d.position.y; p.p = p.p.clone().setY(PAVIMENTOS[fi].y); }
      props.add(makeProp(lib, p));
    }
    applyEnv(); wake();
  });
}

// ---------- pavimentos: os andares de cima sobem e saem de cena ----------
const LIFT = 34, lifts = [];
let frame = null;
function makeFrame() {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#c19366', transparent: true, opacity: .95 });
  const add = (w, d, x, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, .06, d), m); b.position.set(x, 0, z); g.add(b); };
  add(26.6, .08, 12.6, 11.5); add(26.6, .08, 12.6, -11.5); add(.08, 23, -.7, 0); add(.08, 23, 25.9, 0);
  g.visible = false; scene.add(g); return g;
}
function tweenY(obj, to, hideAtEnd) {
  const i = lifts.findIndex(l => l.obj === obj); if (i >= 0) lifts.splice(i, 1);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { obj.position.y = to; obj.visible = !hideAtEnd; return; }
  obj.visible = true; lifts.push({ obj, from: obj.position.y, to, s: performance.now(), d: 1150, hideAtEnd });
}
// estado das vistas do edifício: pavimentos explodidos e fachada isolada (só o prédio)
const VIEW = { explode: false, iso: false }, EXG = 4.2;
function layout(mode, fi) {
  const lifted = j => mode === 'floor' && (fi === 0 ? j >= 1 : j > fi);
  const ex = mode === 'building' && VIEW.explode;
  // cada grupo vai para um destino: subir e sumir (corte do pavimento), afastar (explodido) ou o lugar original
  const go = (o, to, hide) => {
    const l = lifts.find(l => l.obj === o), now = l ? (l.hideAtEnd ? null : l.to) : (o.visible ? o.position.y : null);
    if (hide) { if (now !== null) tweenY(o, LIFT, true); return; }
    if (now === null) { if (!o.visible) o.position.y = LIFT; tweenY(o, to, false); }
    else if (Math.abs(now - to) > .01) tweenY(o, to, false);
  };
  B.floors.forEach((f, j) => {
    go(f.group, ex ? j * EXG : 0, lifted(j));
    f.ceil.userData.want = !ex && (mode !== 'floor' || j < fi);
  });
  go(B.roof, ex ? B.floors.length * EXG : 0, mode === 'floor');
  B.top.visible = !(mode === 'floor' && fi === 0) && !VIEW.iso;
  B.base.visible = !VIEW.iso; isoGround.visible = VIEW.iso;
  frame.visible = mode === 'floor' && fi > 0; if (frame.visible) frame.position.y = PAVIMENTOS[fi].y + .06;
  wake();
}
// chão neutro para a fachada isolada
const isoGround = new THREE.Mesh(new THREE.CircleGeometry(48, 64), new THREE.MeshStandardMaterial({ color: '#d9d3c7', roughness: .95 }));
isoGround.rotation.x = -Math.PI / 2; isoGround.position.set(12.6, -.02, 0); isoGround.receiveShadow = true; isoGround.visible = false; scene.add(isoGround);
function syncCeils() { B.floors.forEach(f => { f.ceil.position.y = f.group.position.y; f.ceil.visible = f.group.visible && f.ceil.userData.want !== false; }); }

// ---------- câmera ----------
const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
function orbit(on, o = {}) {
  controls.enableZoom = on; controls.enablePan = false; controls.zoomSpeed = .8;
  controls.rotateSpeed = on ? .6 : -.32;
  controls.minDistance = on ? (o.min ?? 12) : .01; controls.maxDistance = on ? (o.max ?? 110) : 1;
  controls.maxPolarAngle = on ? (o.maxPolar ?? 1.42) : Math.PI - .2; controls.minPolarAngle = on ? .15 : .2;
}
function fly(p1, look, out, o = {}, done) {
  const t1 = out ? look.clone() : p1.clone().add(look.clone().sub(p1).normalize().multiplyScalar(.1));
  controls.enabled = false; controls.autoRotate = false;
  const end = () => { orbit(out, o); controls.enabled = true; controls.update(); done && done(); wake(); };
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { camera.position.copy(p1); controls.target.copy(t1); end(); }
  else { const dist = camera.position.distanceTo(p1); anim = { p0: camera.position.clone(), t0: controls.target.clone(), p1, t1, s: performance.now(), d: o.d ?? Math.min(2400, 1300 + dist * 14), done: end }; }
}

// ---------- interface ----------
const elev = $('#elev'), ctx = $('#ctx'), card = $('#card'), crumbEl = $('#crumb'), hint = $('#hint');
let hintT; function say(t) { hint.textContent = t; hint.style.opacity = 1; clearTimeout(hintT); hintT = setTimeout(() => hint.style.opacity = 0, 4500); }
const fmtA = a => a.toFixed(2).replace('.', ',') + ' m²';
const ico = id => `<svg class="i"><use href="#${id}"/></svg>`;
elev.innerHTML = '<div class="t">PAVIMENTOS</div>' + [['building', 'Edifício'], ['hr'], ...PAVIMENTOS.map((p, i) => [i, p.curto]).reverse()].map(([k, n]) => k === 'hr' ? '<hr>' : `<button data-f="${k}"><i></i>${n}</button>`).join('')
  + '<hr><div class="t">VISTA</div><button class="tg" data-v="explode" aria-pressed="false"><i></i>Explodir</button><button class="tg" data-v="iso" aria-pressed="false"><i></i>Só o prédio</button>';
elev.onclick = e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.v) { VIEW[b.dataset.v] = !VIEW[b.dataset.v]; syncViewBtns(); return goBuilding(); }
  b.dataset.f === 'building' ? goBuilding() : goFloor(+b.dataset.f);
};
function syncViewBtns() { elev.querySelectorAll('[data-v]').forEach(b => { const on = VIEW[b.dataset.v]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); }); }

// ---------- destaque da unidade escolhida: contorno do volume e piso iluminado ----------
const hl = new THREE.Group(); hl.visible = false; scene.add(hl);
const hlFill = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ color: '#e0a868', transparent: true, opacity: .46, depthWrite: false, depthTest: false }));
hlFill.rotation.x = -Math.PI / 2; hlFill.renderOrder = 8; hl.add(hlFill);
// contorno desenhado por cima de tudo, para a unidade aparecer mesmo atrás das paredes
const hlEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#f0c493', transparent: true, opacity: .95, depthTest: false }));
hlEdge.renderOrder = 10; hl.add(hlEdge);
const hlBox = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#c19366', transparent: true, opacity: .07, depthTest: false, depthWrite: false }));
hlBox.renderOrder = 9; hl.add(hlBox);
function highlight(n) {
  if (!n) { hl.visible = false; return wake(); }
  const u = unitOf(n), pv = PAVIMENTOS[floorOf(u.piso)], deep = u.n === 501 ? 7.6 : u.v.terrace === 'garden' ? 9.4 + u.v.side : 10.9;
  const a = W(u.pos, pv.y, [0, 0, 0]), b = W(u.pos, pv.y, [11, 0, deep]);
  const cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2, sx = Math.abs(b.x - a.x), sz = Math.abs(b.z - a.z), h = u.n === 501 ? 5.9 : 2.8;
  hlFill.position.set(cx, pv.y + .04, cz); hlFill.scale.set(sx, sz, 1);
  hlEdge.position.set(cx, pv.y + h / 2, cz); hlEdge.scale.set(sx, h, sz); hlBox.position.copy(hlEdge.position); hlBox.scale.copy(hlEdge.scale);
  hl.visible = true; wake();
}

// ---------- link da unidade: compartilhar no celular, copiar no computador ----------
async function shareUnit(n) {
  const url = location.href.split('#')[0] + '#apto-' + n, title = `Casa Cipó · Apto ${n}`;
  track('Compartilhar', { apto: n });
  try { if (isMobile && navigator.share) { await navigator.share({ title, url }); return; } } catch (e) { if (e && e.name === 'AbortError') return; }
  try { await navigator.clipboard.writeText(url); say('Link copiado: ' + url); } catch (e) { say('Copie o link: ' + url); }
}
function markElev(k) { elev.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.f === String(k))); }
function chips(list) {
  ctx.innerHTML = list.map(([k, n, on]) => `<button data-k="${k}" class="${on ? 'on' : ''}${k.startsWith('back') || k === 'building' ? ' back' : ''}">${k.startsWith('back') || k === 'building' ? ico('i-back') : ''}${n}</button>`).join('');
  ctx.classList.toggle('empty', !list.length);
}
ctx.onclick = e => {
  const k = e.target.closest('button')?.dataset.k; if (!k) return;
  const [a, b] = k.split(':');
  if (a === 'plan') return showPlan(cur.unit);
  if (a === 'place') goPlace(b); else if (a === 'unit') openCard(+b); else if (a === 'room') goUnit(cur.unit, b);
  else if (a === 'back') cur.unit ? goFloor(floorOf(unitOf(cur.unit).piso)) : goBuilding();
  else if (a === 'building') goBuilding();
};
const placeChips = active => Object.entries(LUGARES).filter(([k]) => k !== 'garagem').map(([k, v]) => ['place:' + k, v.n, k === active]);
let crumbFns = [];
function crumbs(list) {
  crumbFns = list.map(x => x[1]);
  crumbEl.innerHTML = list.map(([t, fn], i) => (i ? '<span>›</span>' : '') + (fn && i < list.length - 1 ? `<button data-i="${i}">${t}</button>` : `<b>${t}</b>`)).join('');
}
crumbEl.onclick = e => { const b = e.target.closest('button'); if (b) crumbFns[+b.dataset.i](); };

// etiquetas projetadas na tela
let labels = [];
function setLabels(list) {
  labels.forEach(l => l.el.remove());
  labels = list.map(([t, p, fn, cls]) => { const el = document.createElement('button'); el.className = 'lbl ' + (cls || '') + (fn ? '' : ' static'); el.textContent = t; if (fn) el.onclick = fn; else el.tabIndex = -1; document.body.appendChild(el); return { el, p, room: (cls || '').includes('room') }; });
  wake();
}

function openCard(n, ghostPos) {
  const u = n ? unitOf(n) : null;
  card.innerHTML = u ? `
    <p class="k">${u.tipo.toUpperCase()} · ${PAVIMENTOS[floorOf(u.piso)].nome}</p>
    <h2>Apto ${u.n}</h2>
    <dl><div><dt>Suítes</dt><dd>${u.suites}</dd></div><div><dt>Área privativa</dt><dd>${fmtA(u.area)}</dd></div></dl>
    ${stOf(u.n) ? `<span class="tag st ${stOf(u.n)[1]}">${stOf(u.n)[0]}</span>` : ''}<span class="tag">Área e tipologia: página oficial</span><span class="tag">Interior conceitual</span>
    <p class="note">O 3D interno foi desenhado a partir da planta humanizada pública; medidas e decoração são ilustrativas.</p>
    <div class="row"><button class="pri" id="cIn">Entrar</button><button id="cPl">Planta</button><button id="cX" aria-label="Fechar">${ico('i-x')}</button></div>
    <div class="row sec"><button id="cSh">${ico('i-link')}${isMobile ? 'Compartilhar' : 'Copiar link'}</button><button id="cCmp">${ico('i-cmp')}Comparar</button></div>
    ${waLink(u.n) ? `<a class="wa" id="cWa" href="${waLink(u.n)}" target="_blank" rel="noopener">${ico('i-wa')}Falar com corretor</a>` : ''}`
    : `<p class="k">COBERTURA · POSIÇÃO ${ghostPos}</p><h2>Não divulgado</h2><p class="note">A página pública só apresenta a Cobertura 501 neste nível. Esta posição aparece como volume neutro.</p><div class="row"><button id="cX">Fechar</button></div>`;
  card.classList.add('on');
  $('#cX').onclick = () => { card.classList.remove('on'); highlight(null); };
  highlight(u ? u.n : null);
  if (u) { $('#cIn').onclick = () => goUnit(u.n, 'sala'); $('#cPl').onclick = () => showPlan(u.n); $('#cSh').onclick = () => shareUnit(u.n); $('#cCmp').onclick = () => openCompare(u.n); const w = $('#cWa'); if (w) w.onclick = () => track('WhatsApp', { apto: u.n }); }
  if (cur.mode === 'floor') ctx.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.k === 'unit:' + n));
}
function placeCard(k) {
  const v = LUGARES[k];
  card.innerHTML = `<p class="k">ÁREA COMUM</p><h2>${v.n}</h2><span class="tag">Conceitual</span><p class="note">${v.info}</p><div class="row"><button id="cX">${ico('i-x')}</button></div>`;
  card.classList.add('on'); $('#cX').onclick = () => card.classList.remove('on');
}

function setHash(h) { if (STAND) return; try { history.replaceState(null, '', '#' + h); } catch (e) { } }

// ---------- planta vista de cima (gerada na hora a partir do próprio 3D) ----------
const waBtn = $('#wa'); waBtn.onclick = () => track('WhatsApp', { apto: cur.unit });
// planta vista de cima, gerada do próprio 3D; devolve a imagem, os cômodos (em fração da imagem) e um projetor
const planCache = new Map();
function renderPlan(n, S = 1400) {
  const key = n + ':' + S; if (planCache.has(key)) return planCache.get(key);
  const u = unitOf(n), fi = floorOf(u.piso), pv = PAVIMENTOS[fi], kind = u.n === 501 ? 'cobertura' : u.v.terrace === 'garden' ? 'padrao' : 'tipo';
  const saved = [], hide = o => { if (o) { saved.push([o, o.visible]); o.visible = false; } };
  const ys = B.floors.map(f => f.group.position.y);
  B.floors.forEach((f, j) => { f.group.position.y = 0; if (j > fi) { hide(f.group); hide(f.ceil); } }); hide(B.floors[fi].ceil); hide(B.roof); hide(B.top); hide(frame); hide(hallMark); hide(hl);
  // enquadra só a unidade: de x -0,3 a 11,3 e de z -0,2 a 11,0 (inclui a varanda), com a fachada embaixo
  const c0 = W(u.pos, pv.y, [5.5, 0, 5.4]), back = W(u.pos, pv.y, [5.5, 0, 0]).sub(W(u.pos, pv.y, [5.5, 0, 1])).normalize();
  const hx = 5.8, hz = 5.6, SH = Math.round(S * hz / hx), cam = new THREE.OrthographicCamera(-hx, hx, hz, -hz, 1, 80);
  cam.up.copy(back); cam.position.copy(c0).add(new THREE.Vector3(0, 40, 0)); cam.lookAt(c0); cam.updateMatrixWorld();
  const pr = renderer.getPixelRatio(), sz = renderer.getSize(new THREE.Vector2());
  renderer.setPixelRatio(1); renderer.setSize(S, SH, false); renderer.render(scene, cam);
  const src = renderer.domElement.toDataURL('image/jpeg', .9);
  renderer.setPixelRatio(pr); renderer.setSize(sz.x, sz.y, false); saved.forEach(([o, v]) => o.visible = v); B.floors.forEach((f, j) => f.group.position.y = ys[j]); syncCeils(); wake();
  const proj = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2, (1 - q.y) / 2]; };
  const spots = ROTULOS[kind].map(([t, p, k]) => { const [x, y] = proj(W(u.pos, pv.y, p)); return { t, k, x, y }; }).filter(o => o.x > .02 && o.x < .98 && o.y > .02 && o.y < .98);
  const r = { src, S, SH, spots, proj, kind }; planCache.set(key, r); return r;
}
function showPlan(n) {
  const u = unitOf(n), r = renderPlan(n);
  planImg.src = r.src;
  $('#planSpots').innerHTML = r.spots.map(o => `<button data-k="${o.k}" style="left:${(o.x * 100).toFixed(2)}%;top:${(o.y * 100).toFixed(2)}%">${o.t}</button>`).join('');
  $('#planSpots').onclick = e => { const b = e.target.closest('button'); if (!b) return; planEl.classList.remove('on'); goUnit(n, b.dataset.k); };
  $('#planH').textContent = `Apto ${u.n} · ${u.tipo}`;
  $('#planS').textContent = `${u.suites} suítes · ${fmtA(u.area)} de área privativa (página oficial) · toque num cômodo para ir até ele`;
  $('#planDl').onclick = () => downloadPlan(n);
  planEl.classList.add('on'); track('Planta', { apto: n });
}
// imagem para baixar: a planta com os nomes dos cômodos gravados
function downloadPlan(n) {
  const r = renderPlan(n), img = new Image();
  img.onload = () => {
    const cv = document.createElement('canvas'); cv.width = r.S; cv.height = r.SH; const g = cv.getContext('2d'); g.drawImage(img, 0, 0);
    g.font = '500 26px Outfit, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const o of r.spots) { const x = o.x * r.S, y = o.y * r.SH, w = g.measureText(o.t).width + 30; g.fillStyle = 'rgba(22,32,26,.82)'; g.beginPath(); g.roundRect(x - w / 2, y - 21, w, 42, 21); g.fill(); g.fillStyle = '#efe7d8'; g.fillText(o.t, x, y + 1); }
    const a = document.createElement('a'); a.href = cv.toDataURL('image/jpeg', .9); a.download = `Casa-Cipo-Apto-${n}-planta.jpg`; a.click();
  };
  img.src = r.src;
}

// ---------- mini mapa do tour: posição, cômodo atual, anterior e próximo ----------
const mini = $('#mini');
function roomsOf(n) { const u = unitOf(n), kind = u.n === 501 ? 'cobertura' : u.v.terrace === 'garden' ? 'padrao' : 'tipo'; return Object.keys(AMBIENTES[kind]).filter(k => k !== 'lateral' || u.v.side > 3); }
function showMini(n, room) {
  if (n == null) { mini.hidden = true; return; }
  const u = unitOf(n), kind = u.n === 501 ? 'cobertura' : u.v.terrace === 'garden' ? 'padrao' : 'tipo', r = renderPlan(n, 560), list = roomsOf(n), i = list.indexOf(room);
  mini.hidden = false; $('#miniImg').src = r.src;
  $('#miniName').textContent = AMBIENTES[kind][room] ? AMBIENTES[kind][room][0] : '';
  $('#miniCount').textContent = `${i + 1} de ${list.length}`;
  $('#miniSpots').innerHTML = r.spots.map(o => `<button class="${o.k === room ? 'on' : ''}" data-k="${o.k}" style="left:${(o.x * 100).toFixed(1)}%;top:${(o.y * 100).toFixed(1)}%" aria-label="${o.t}"></button>`).join('');
  $('#miniPrev').onclick = () => goUnit(n, list[(i - 1 + list.length) % list.length]);
  $('#miniNext').onclick = () => goUnit(n, list[(i + 1) % list.length]);
  $('#miniSpots').onclick = e => { const b = e.target.closest('button'); if (b) goUnit(n, b.dataset.k); };
  $('#miniMap').onclick = e => { if (!e.target.closest('button')) showPlan(n); };
  miniProj = r.proj;
}
let miniProj = null;
// ponto da câmera no mini mapa (atualizado no laço de desenho)
function miniDot() { if (mini.hidden || !miniProj) return; const [x, y] = miniProj(camera.position); const d = $('#miniDot'); d.style.left = (x * 100) + '%'; d.style.top = (y * 100) + '%'; }

// ---------- comparar duas unidades ----------
const cmpEl = $('#cmp');
function openCompare(a, b) {
  const opts = UNIDADES.map(u => `<option value="${u.n}">Apto ${u.n} · ${u.tipo} · ${fmtA(u.area)}</option>`).join('');
  $('#cmpA').innerHTML = opts; $('#cmpB').innerHTML = opts;
  $('#cmpA').value = a; $('#cmpB').value = b || (UNIDADES.find(u => u.n !== a && u.tipo !== unitOf(a).tipo) || UNIDADES[0]).n;
  fillCompare(); cmpEl.classList.add('on'); track('Comparar', { apto: a });
}
function fillCompare() {
  const [a, b] = ['#cmpA', '#cmpB'].map(id => unitOf(+$(id).value));
  const ext = u => u.n === 501 ? 'Terraço da cobertura' : u.v.terrace === 'garden' ? 'Garden (área externa térrea)' : 'Varanda';
  const pos = u => ({ 1: 'Frente · esquerda', 2: 'Fundos · esquerda', 3: 'Fundos · direita', 4: 'Frente · direita' })[u.pos];
  const rows = [
    ['Tipologia', u => u.tipo, 'oficial'], ['Pavimento', u => PAVIMENTOS[floorOf(u.piso)].nome, 'oficial'],
    ['Área privativa', u => fmtA(u.area), 'oficial'], ['Suítes', u => u.suites, 'oficial'],
    ['Área externa', ext, 'planta'], ['Posição no pavimento', pos, 'planta'], ['Situação', u => stOf(u.n) ? stOf(u.n)[0] : 'Consulte', 'config'],
  ];
  const d = b.area - a.area;
  $('#cmpT').innerHTML = `<thead><tr><th></th><th>Apto ${a.n}</th><th>Apto ${b.n}</th></tr></thead><tbody>` + rows.map(([t, f, o]) => `<tr><th>${t}<small>${o === 'oficial' ? 'página oficial' : o === 'planta' ? 'lido da planta' : 'incorporadora'}</small></th><td>${f(a)}</td><td>${f(b)}</td></tr>`).join('')
    + `<tr><th>Diferença de área</th><td colspan="2">${d === 0 ? 'Mesma área privativa' : `Apto ${d > 0 ? b.n : a.n} tem ${fmtA(Math.abs(d))} a mais`}</td></tr></tbody>`;
  $('#cmpPa').src = renderPlan(a.n, 700).src; $('#cmpPb').src = renderPlan(b.n, 700).src;
  $('#cmpGa').onclick = () => { cmpEl.classList.remove('on'); goUnit(a.n, 'sala'); };
  $('#cmpGb').onclick = () => { cmpEl.classList.remove('on'); goUnit(b.n, 'sala'); };
  $('#cmpGa').textContent = `Entrar no ${a.n}`; $('#cmpGb').textContent = `Entrar no ${b.n}`;
}
$('#cmpA').onchange = fillCompare; $('#cmpB').onchange = fillCompare;
$('#cmpX').onclick = () => cmpEl.classList.remove('on');
cmpEl.onclick = e => { if (e.target === cmpEl) cmpEl.classList.remove('on'); };
const planEl = $('#plan'), planImg = $('#planImg');
$('#planX').onclick = () => planEl.classList.remove('on');
addEventListener('keydown', e => { if (e.key === 'Escape') { planEl.classList.remove('on'); cmpEl.classList.remove('on'); $('#about').classList.remove('on'); } });
planEl.onclick = e => { if (e.target === planEl) planEl.classList.remove('on'); };

// ---------- modo stand: após 45 s sem toque, volta ao prédio girando ----------
let idleT;
function standIdle() {
  if (!STAND) return; clearTimeout(idleT);
  idleT = setTimeout(() => { card.classList.remove('on'); planEl.classList.remove('on'); goBuilding(); setTimeout(() => { hint.style.opacity = 0; controls.autoRotate = true; controls.autoRotateSpeed = .5; }, 2800); }, 45000);
}
if (STAND) { document.body.classList.add('stand'); for (const ev of ['pointerdown', 'wheel', 'keydown']) addEventListener(ev, () => { if (cur.mode === 'building') controls.autoRotate = false; standIdle(); }, { passive: true }); }

// ---------- modos ----------
function goBuilding() {
  document.body.classList.remove('intro'); hallMark.visible = false;
  cur = { mode: 'building' }; setInterior(null); card.classList.remove('on'); layout('building'); placeRig(null); markElev('building'); applyGlow();
  crumbs([['Edifício']]);
  chips(placeChips());
  setLabels([
    ...PAVIMENTOS.map((p, i) => [p.curto, new THREE.Vector3(i === 0 ? 31.6 : 26.4, (i === 0 ? -1.6 : p.y + 1.6) + (VIEW.explode ? i * EXG : 0), i === 0 ? 6 : 10.4), () => goFloor(i), 'floor']),
    ...(VIEW.iso ? [] : ['hall', 'fogo'].map(k => [LUGARES[k].n, new THREE.Vector3(...LUGARES[k].tag), () => goPlace(k)])),
  ]);
  const k = innerWidth < innerHeight ? 1.6 : 1;
  const ey = VIEW.explode ? 12 : 0;
  fly(new THREE.Vector3(12.6 + 35.4 * k, 7.5 + ey + 12.5 * k, (46 + ey) * k), new THREE.Vector3(12.6, 7.5 + ey, 0), true, { min: 16, max: 160 });
  say(VIEW.explode ? 'Pavimentos afastados · toque num andar para abrir' : VIEW.iso ? 'Só o prédio, sem a vizinhança' : 'Arraste para girar · role ou belisque para aproximar · toque num andar'); setHash('edificio');
}
function goFloor(fi) {
  document.body.classList.remove('intro'); hallMark.visible = false;
  const pv = PAVIMENTOS[fi]; cur = { mode: 'floor', fi }; setInterior(null); card.classList.remove('on'); layout('floor', fi); placeRig(null); markElev(fi); applyGlow();
  crumbs([['Edifício', goBuilding], [pv.nome]]);
  const units = UNIDADES.filter(u => u.piso === pv.id);
  if (pv.id === 'garagem') {
    chips([['building', 'Edifício'], ['place:garagem', 'Andar na garagem']]);
    setLabels([['Elevador', new THREE.Vector3(12.4, -1.4, -2), () => goPlace('garagem')]]);
  } else {
    chips([['building', 'Edifício'], ...units.map(u => ['unit:' + u.n, 'Apto ' + u.n]), ['place:hall', 'Hall']]);
    const L = units.map(u => ['' + u.n, W(u.pos, pv.y, [5.6, 1.5, 4.8]), () => openCard(u.n), 'unit' + (stOf(u.n) ? ' st-' + stOf(u.n)[1] : '')]);
    if (pv.id === 'cob') for (const pos of [2, 3, 4]) L.push(['Não divulgado', W(pos, pv.y, [5.6, 1.5, 4.8]), () => openCard(null, pos), 'ghost']);
    L.push(['Hall', new THREE.Vector3(12.6, pv.y + 1.2, 1), () => goPlace('hall')]);
    setLabels(L);
  }
  const y = pv.y, k = innerWidth < innerHeight ? 1.45 : 1;
  fly(new THREE.Vector3(12.6 + 17.4 * k, y + 24 * k, 30 * k), new THREE.Vector3(12.6, y + .5, 0), true, { min: 10, max: 90, maxPolar: 1.3 });
  say(pv.id === 'garagem' ? 'Garagem conceitual · toque em Andar na garagem' : 'Toque no número de um apartamento'); setHash('pavimento-' + pv.id);
}
function goUnit(n, room) {
  document.body.classList.remove('intro'); hallMark.visible = false;
  const u = unitOf(n), fi = floorOf(u.piso), pv = PAVIMENTOS[fi];
  const kind = u.n === 501 ? 'cobertura' : u.v.terrace === 'garden' ? 'padrao' : 'tipo', set = AMBIENTES[kind];
  const r = set[room] ? room : 'sala', v = set[r], first = cur.unit !== n;
  cur = { mode: 'unit', unit: n, fi, room: r }; setInterior(n); card.classList.remove('on'); layout('inside'); placeRig(u); markElev(fi); applyGlow();
  crumbs([['Edifício', goBuilding], [pv.nome, () => goFloor(fi)], ['Apto ' + n, () => goUnit(n, 'sala')], [v[0]]]);
  chips([['back', 'Sair do apartamento'], ...Object.entries(set).filter(([k]) => k !== 'lateral' || (u.v.side > 3)).map(([k, x]) => ['room:' + k, x[0], k === r]), ['plan', 'Planta']]);
  if (first) track('Unidade', { apto: n });
  showMini(n, r);
  setLabels(ROTULOS[kind].filter(([, , k]) => k !== r).map(([t, p, k]) => [t, W(u.pos, pv.y, p), k ? () => goUnit(n, k) : null, 'room']));
  fly(W(u.pos, pv.y, v[1]), W(u.pos, pv.y, v[2]), false, first ? { d: 2300 } : {});
  say('Arraste para olhar em volta · toque no chão ou num nome para andar'); setHash('apto-' + n);
}
// cota vertical do hall: mostra os 15 m informados na legenda oficial (DIM.HALL_H), só na vista do hall
const hallMark = (() => {
  const g = new THREE.Group(), m = new THREE.MeshBasicMaterial({ color: '#c19366', depthTest: false, transparent: true, opacity: .9 });
  const x = 13.8, z = 9.1, H = DIM.HALL_H;
  const bar = (w, h, d, y) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); b.renderOrder = 5; g.add(b); };
  bar(.035, H, .035, H / 2); bar(.5, .035, .035, .04); bar(.5, .035, .035, H);
  g.visible = false; scene.add(g); return g;
})();
function goPlace(k) {
  document.body.classList.remove('intro');
  const v = LUGARES[k]; cur = { mode: 'place', place: k }; setInterior(null); loadPlants().then(setExterior); layout('inside'); placeRig(null); markElev(k === 'garagem' ? 0 : 'building'); applyGlow();
  crumbs([['Edifício', goBuilding], [v.n]]);
  chips([['building', 'Edifício'], ...placeChips(k)]);
  hallMark.visible = k === 'hall';
  setLabels(k === 'hall' ? [[`${DIM.HALL_H} m · pé-direito informado`, new THREE.Vector3(13.8, 4.6, 9.1)]] : []); placeCard(k);
  fly(new THREE.Vector3(...v.p), new THREE.Vector3(...v.t), false, {});
  say(k === 'rua' ? 'Arraste para olhar em volta' : 'Arraste para olhar em volta · toque no chão para andar'); setHash('lugar-' + k);
}

// ---------- andar: toque no chão, com colisão ----------
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
let walkable = [], obstacles = [];
function collectWalk() {
  const ws = WALKABLE(); walkable = []; obstacles = [];
  const add = o => { if (!o.isMesh || o.isInstancedMesh) return; (ws.has(o.material) ? walkable : obstacles).push(o); };
  B.floors.forEach(f => f.group.children.forEach(add)); B.top.children.forEach(o => o.isMesh && walkable.push(o));
}
function visible(o) { let p = o; while (p) { if (!p.visible) return false; p = p.parent; } return true; }
function blocked(from, to) {
  const dir = to.clone().sub(from); const d = dir.length(); if (d < .01) return d;
  ray.set(from, dir.normalize()); ray.far = d + .35;
  const hit = ray.intersectObjects(obstacles.filter(visible), false)[0];
  return hit ? Math.max(0, hit.distance - .4) : d;
}
canvas.addEventListener('pointerdown', e => down = { x: e.clientX, y: e.clientY, t: performance.now() });
canvas.addEventListener('pointerup', e => {
  if (!down || anim || !B || cur.mode === 'intro') return;
  if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6 || performance.now() - down.t > 400) return;
  const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
  ray.setFromCamera(ptr, camera); ray.far = Infinity;
  if (cur.mode === 'building') {
    const hit = ray.intersectObjects([...B.floors.map(f => f.group), B.roof], true).find(h => h.object.userData.floor != null || h.object.parent === B.roof);
    if (hit) goFloor(hit.object.userData.floor ?? 5); return;
  }
  if (cur.mode === 'floor') {
    const f = B.floors[cur.fi]; if (f.id === 'garagem') return;
    const hit = ray.intersectObjects(f.group.children, false)[0]; if (!hit) return;
    const p = hit.point, pos = p.x < 12.6 ? (p.z > 0 ? 1 : 2) : (p.z > 0 ? 4 : 3);
    if (p.x > 11 && p.x < 14.2) return goPlace('hall');
    const u = UNIDADES.find(u => u.piso === f.id && u.pos === pos); openCard(u ? u.n : null, pos); return;
  }
  const hit = ray.intersectObjects(walkable.filter(visible), false)[0]; if (!hit) return;
  if (Math.abs(hit.point.y + EYE - camera.position.y) > 2.2) return;
  const target = new THREE.Vector3(hit.point.x, hit.point.y + EYE, hit.point.z);
  const knee = camera.position.clone(); knee.y -= .7; const tk = target.clone(); tk.y = knee.y + (target.y - camera.position.y);
  const free = blocked(knee, tk), dir = target.clone().sub(camera.position), len = dir.length();
  const p1 = camera.position.clone().add(dir.multiplyScalar(Math.min(1, free / Math.max(len, .001))));
  const d = p1.clone().sub(camera.position);
  controls.enabled = false;
  anim = { p0: camera.position.clone(), t0: controls.target.clone(), p1, t1: controls.target.clone().add(d), s: performance.now(), d: Math.min(1500, 300 + d.length() * 240), done() { controls.enabled = true; } };
});
const keys = {}; addEventListener('keydown', e => keys[e.key.toLowerCase()] = true); addEventListener('keyup', e => keys[e.key.toLowerCase()] = false);

// ---------- acabamentos e sobre ----------
function swatches(el, list, cb) {
  el.innerHTML = list.map((o, i) => `<button data-i="${i}" class="${i ? '' : 'on'}"><i style="background:${o.c}"></i>${o.n}</button>`).join('');
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; el.querySelectorAll('button').forEach(x => x.classList.toggle('on', x === b)); cb(list[+b.dataset.i]); };
}
swatches($('#swFloor'), FLOORS, o => { setFloorFinish(o); wake(); }); swatches($('#swWall'), WALLS, o => { setWallFinish(o.c); wake(); });
const qEl = $('#swQ');
qEl.innerHTML = [['alta', 'Realista'], ['leve', 'Leve']].map(([k, n]) => `<button data-q="${k}"${k === 'alta' && !canHQ ? ' disabled title="Indisponível neste aparelho"' : ''}>${n}</button>`).join('');
function setQuality(h, byUser) {
  hiQ = h && canHQ; setShadowSize(hiQ ? (isMobile ? 2048 : 4096) : 2048);
  qEl.querySelectorAll('button').forEach(x => x.classList.toggle('on', (x.dataset.q === 'alta') === hiQ));
  if (byUser) { userQ = true; try { localStorage.setItem('cipo-q', hiQ ? 'alta' : 'leve'); } catch (e) { } }
  wake();
}
setQuality(hiQ, false);
qEl.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; setQuality(b.dataset.q === 'alta', true); };
$('#finBtn').onclick = () => { const on = $('#fin').classList.toggle('on'); $('#finBtn').setAttribute('aria-expanded', on); };
const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const li = a => a.map(x => `<li>${esc(x)}</li>`).join('');
// ficha técnica: dados oficiais, tabela das unidades, contato e transparência
const fichaRows = [
  ['Empreendimento', 'Casa Cipó', 'oficial'], ['Endereço', 'Rua Nações Unidas · Bavária · Gramado/RS', 'oficial'],
  ['Comercialização', 'Urbinc', 'oficial'], ['Hall de entrada', 'Pé-direito de 15 m', 'oficial'],
  ['Unidades', '4 Garden (101 a 104), 12 tipo (201 a 404) e 1 cobertura (501)', 'planta'],
  ['Áreas privativas', 'Garden de 117,80 a 134,05 m² · tipo 100,50 m² · cobertura 169,05 m²', 'oficial'],
  ['Suítes', '2 nos Garden e no tipo · 3 na cobertura', 'oficial'],
  ['Áreas comuns', 'Estar Fogo de Chão, Estar da Magnólia, Playground, Garagem, fachadas vivas', 'oficial'],
];
const tag = o => `<small class="o ${o}">${o === 'oficial' ? 'oficial' : o === 'planta' ? 'pela numeração das plantas' : 'estimado'}</small>`;
$('#aboutH').textContent = 'Ficha técnica';
$('#aboutBody').innerHTML = `
  <table class="ft">${fichaRows.map(([k, v, o]) => `<tr><th>${k}</th><td>${v}${tag(o)}</td></tr>`).join('')}</table>
  <h3>Unidades</h3>
  <table class="ut"><thead><tr><th>Apto</th><th>Tipologia</th><th>Área privativa</th><th>Suítes</th><th>Situação</th></tr></thead><tbody>
  ${UNIDADES.map(u => `<tr data-n="${u.n}" tabindex="0"><td><b>${u.n}</b></td><td>${u.tipo}</td><td>${fmtA(u.area)}</td><td>${u.suites}</td><td>${stOf(u.n) ? `<span class="st ${stOf(u.n)[1]}">${stOf(u.n)[0]}</span>` : 'Consulte'}</td></tr>`).join('')}
  </tbody></table>
  <p class="src">Toque numa unidade para entrar nela. Situação informada pela comercialização; sem informação, aparece "Consulte".</p>
  <h3>Contato comercial</h3>
  ${CONTATO.whatsapp ? `<a class="wa big" href="https://wa.me/${CONTATO.whatsapp.replace(/\D/g, '')}?text=${encodeURIComponent('Olá! Vi o tour 3D da Casa Cipó e quero mais informações.')}" target="_blank" rel="noopener">${ico('i-wa')}Falar com corretor</a>` : `<p>Informações e tabela de vendas com a incorporadora, na <a href="${FONTE_URL}" target="_blank" rel="noopener">página oficial da Casa Cipó</a>.</p>`}
  <h3>Sobre esta apresentação</h3>
  <p><b>Experiência 3D conceitual desenvolvida pelo Casa 3D Studio.</b> Demonstração independente, feita a partir de material público do empreendimento, sem aprovação ou vínculo oficial com a incorporadora. Não substitui o memorial descritivo e não traz preços nem disponibilidade.</p>
  <h3>Informação oficial</h3><ul>${li(TRANSPARENCIA.oficial)}</ul>
  <h3>Interpretado das imagens públicas</h3><ul>${li(TRANSPARENCIA.interpretado)}</ul>
  <h3>Estimado nesta demonstração</h3><ul>${li(TRANSPARENCIA.estimado)}</ul>
  <h3>Não divulgado</h3><ul>${li(TRANSPARENCIA.desconhecido)}</ul>
  <p class="src">Fonte: <a href="${FONTE_URL}" target="_blank" rel="noopener">página oficial da Casa Cipó</a></p>
  <p class="src">Plantas, poltronas, mesa de centro, cadeiras, vasos, fogo de chão, pisos, lâminas de madeira e céus em HDRI: <a href="https://polyhaven.com" target="_blank" rel="noopener">Poly Haven</a> (CC0).</p>
  <h3>Feito por</h3><p>${STUDIO.contato ? `<a href="${STUDIO.contato}" target="_blank" rel="noopener">${STUDIO.nome}</a>` : STUDIO.nome}: tours 3D interativos para construtoras, incorporadoras e arquitetos.</p>
  <h3>Usar no estande</h3><p>Abra o link com <b>#stand</b> no final para deixar o prédio girando sozinho numa TV ou tablet; depois de 45 segundos sem toque, ele volta para a vista do edifício.</p>`;
$('#aboutBtn').onclick = () => $('#about').classList.add('on');
$('#aboutBody').addEventListener('click', e => { const tr = e.target.closest('tr[data-n]'); if (tr) { $('#about').classList.remove('on'); goUnit(+tr.dataset.n, 'sala'); } });
$('#aboutBody').addEventListener('keydown', e => { const tr = e.target.closest('tr[data-n]'); if (tr && e.key === 'Enter') { $('#about').classList.remove('on'); goUnit(+tr.dataset.n, 'sala'); } });
$('#aboutX').onclick = () => $('#about').classList.remove('on');
$('#about').onclick = e => { if (e.target.id === 'about') $('#about').classList.remove('on'); };

// ---------- ferramentas ----------
const ORDER = ['tarde', 'noite', 'dia'];
$('#todBtn').onclick = () => { setTOD(ORDER[(ORDER.indexOf(tod) + 1) % 3]); placeRig(cur.unit ? unitOf(cur.unit) : null); };
$('#homeBtn').onclick = () => goBuilding();
const fb = $('#fullBtn');
if (!document.fullscreenEnabled) fb.style.display = 'none';
fb.onclick = () => { try { const p = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); p && p.catch(() => fb.style.display = 'none'); } catch (e) { fb.style.display = 'none'; } };
$('#go').onclick = () => goBuilding();
controls.addEventListener('start', () => { if (cur.mode === 'intro') controls.autoRotate = false; });

// ---------- laço: só redesenha quando algo muda ----------
function resize() { const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer && composer.setSize(w, h); camera.aspect = w / h; camera.fov = w < h ? 62 : 50; camera.updateProjectionMatrix(); wake(); }
addEventListener('resize', resize); resize();
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); say('O aparelho pausou os gráficos 3D. Recarregue a página se a imagem não voltar.'); });
canvas.addEventListener('webglcontextrestored', () => { wake(); });
controls.addEventListener('change', wake);
const tmp = new THREE.Vector3(), fwd = new THREE.Vector3(), side = new THREE.Vector3(), compass = $('#compass svg');
let flames = [], last = performance.now(), lastDraw = 0, slow = 0, pr = renderer.getPixelRatio();
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000), gap = now - last; last = now;
  let moving = false;
  if (anim) {
    const k = Math.min(1, (now - anim.s) / anim.d), e = ease(k); moving = true;
    camera.position.lerpVectors(anim.p0, anim.p1, e); controls.target.lerpVectors(anim.t0, anim.t1, e);
    if (k >= 1) { const d = anim.done; anim = null; d && d(); }
  } else if (cur.mode === 'unit' || cur.mode === 'place') {
    const f = (keys.w || keys.arrowup ? 1 : 0) - (keys.s || keys.arrowdown ? 1 : 0), s = (keys.d || keys.arrowright ? 1 : 0) - (keys.a || keys.arrowleft ? 1 : 0);
    if (f || s) {
      camera.getWorldDirection(fwd); fwd.y = 0; fwd.normalize(); side.crossVectors(fwd, camera.up);
      tmp.copy(fwd).multiplyScalar(f).addScaledVector(side, s).normalize().multiplyScalar(2.2 * dt);
      const knee = camera.position.clone(); knee.y -= .7;
      if (blocked(knee, knee.clone().add(tmp.clone().setLength(.45))) >= .04) { camera.position.add(tmp); controls.target.add(tmp); moving = true; }
    }
  }
  for (let i = lifts.length - 1; i >= 0; i--) {
    const l = lifts[i], k = Math.min(1, (now - l.s) / l.d), e = ease(k); moving = true;
    l.obj.position.y = l.from + (l.to - l.from) * e;
    if (k >= 1) { if (l.hideAtEnd) l.obj.visible = false; lifts.splice(i, 1); }
  }
  if (B) syncCeils();
  if (controls.update() || controls.autoRotate) moving = true;
  if (moving) dirty = 3;
  // fogo e chamas: atualiza a 12 quadros por segundo quando houver fogo à vista
  const fireOn = cur.mode === 'unit' || cur.mode === 'place' || tod === 'noite';
  if (!dirty && fireOn && now - lastDraw > 83) dirty = 1;
  if (!dirty) return;
  dirty--;
  miniDot();
  const fl = .85 + Math.sin(now * .011) * .08 + Math.sin(now * .027) * .07;
  fire.intensity = fire.intensity > 0 ? 4 * fl : 0; flames.forEach(o => o.scale.set(1, .7 * fl, 1));
  if (hiQ) { try { getComposer().render(); } catch (e) { console.warn(e); setQuality(false, false); renderer.render(scene, camera); } } else renderer.render(scene, camera); lastDraw = now;
  // resolução adaptativa: se o aparelho não acompanha durante o movimento, reduz a nitidez
  if (moving && gap < 500) {
    slow = gap > 42 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 45) {
      slow = 0;
      if (pr > 1) { pr = Math.max(1, pr - .25); renderer.setPixelRatio(pr); composer && composer.setPixelRatio(pr); resize(); }
      else if (hiQ && !userQ) { setQuality(false, false); say('Modo Leve ativado para manter a navegação fluida neste aparelho'); }
    }
  }
  camera.getWorldDirection(fwd); compass.style.transform = `rotate(${Math.atan2(fwd.z, -fwd.x) * 180 / Math.PI}deg)`;
  const show = !anim && cur.mode !== 'intro';
  for (const l of labels) {
    if (!show) { l.el.style.display = 'none'; continue; }
    tmp.copy(l.p); const dist = tmp.distanceTo(camera.position); tmp.project(camera);
    const vis = tmp.z < 1 && Math.abs(tmp.x) < 1.05 && Math.abs(tmp.y) < 1.05 && (!l.room || dist < 11);
    l.el.style.display = vis ? 'block' : 'none';
    if (l.room) l.el.style.opacity = Math.max(.35, 1 - dist / 12);
    l.el.style.transform = `translate(${(tmp.x + 1) / 2 * innerWidth}px,${(1 - tmp.y) / 2 * innerHeight}px) translate(-50%,-50%)`;
  }
}

// ---------- início ----------
(async () => {
  // progresso real: texturas até 60 %, montagem dos pavimentos até 100 %
  let nt = 0, step = 0; const NT = 46, pct = $('#lpct');
  const show = (p, t) => { p = Math.min(100, Math.round(p)); $('#lp').style.width = p + '%'; pct.textContent = p + '%'; if (t) loadT.textContent = t; };
  show(2, 'Carregando materiais…');
  await buildMaterials(() => show(++nt / NT * 60));
  B = await buildBuilding(scene, t => show(60 + ++step / 7 * 40, t));
  frame = makeFrame();
  scene.traverse(o => { if (o.userData.flame) flames.push(o); });
  collectWalk(); setTOD('tarde');
  const h = location.hash.slice(1);
  if (h.startsWith('apto-') && unitOf(+h.slice(5))) goUnit(+h.slice(5), 'sala');
  else if (h.startsWith('pavimento-') && floorOf(h.slice(10)) >= 0) goFloor(floorOf(h.slice(10)));
  else if (h.startsWith('lugar-') && LUGARES[h.slice(6)]) goPlace(h.slice(6));
  else if (h === 'edificio' || STAND) { goBuilding(); if (STAND) { hint.style.opacity = 0; controls.autoRotate = true; controls.autoRotateSpeed = .5; standIdle(); } }
  else { // abertura: o prédio gira devagar ao entardecer
    cur = { mode: 'intro' }; layout('building'); placeRig(null); applyGlow();
    const k = innerWidth < innerHeight ? 1.7 : 1;
    camera.position.set(12.6 + 30 * k, 4 + 5 * k, 40 * k); controls.target.set(12.6, k > 1 ? 2 : 4.5, 0);
    orbit(true, { min: 16, max: 140 }); controls.autoRotate = true; controls.autoRotateSpeed = .45;
  }
  renderer.setAnimationLoop(loop);
  // baixa plantas e móveis em segundo plano no computador; no celular, só ao entrar num apartamento (economiza dados)
  if (!isMobile && !(navigator.connection && navigator.connection.saveData)) setTimeout(loadPlants, 1500);
  const ld = $('#load'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 800);
  // settle: conclui animações em curso e desenha um quadro (usado em testes e capturas)
  const settle = async () => {
    const rt = await loadHDR(tod); if (rt) { scene.environment = rt.texture; applyEnv(); }
    if (cur.mode === 'unit') { propsFor = null; await setInterior(cur.unit); }
    setExterior(await loadPlants());
    if (anim) { camera.position.copy(anim.p1); controls.target.copy(anim.t1); const d = anim.done; anim = null; d && d(); }
    for (const l of lifts) { l.obj.position.y = l.to; if (l.hideAtEnd) l.obj.visible = false; } lifts.length = 0;
    syncCeils(); controls.update(); placeRig(cur.unit ? unitOf(cur.unit) : null);
    if (hiQ) getComposer().render(); else renderer.render(scene, camera);
  };
  window.__app = { renderer, scene, camera, controls, B, goFloor, goUnit, goPlace, goBuilding, setTOD, settle, showPlan, openCard, state: () => cur };
})().catch(err => { loadT.textContent = 'Não foi possível montar a cena neste aparelho.'; console.error(err); });
