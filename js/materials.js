import * as THREE from 'three';

let maxAniso = 4;
export function setAniso(n) { maxAniso = n; }

// gerador pseudoaleatório com semente: a cena sai sempre igual
export function rng(seed = 7) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const R = rng(42);
const rnd = (a, b) => a + R() * (b - a);
const hexToRgb = h => { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
const canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };

export function woodCanvas(base, lo = .9, hi = 1.08) {
  const [c, g] = canvas(1024); const [r, gg, b] = hexToRgb(base); const rows = 8, ph = 1024 / rows;
  for (let i = 0; i < rows; i++) {
    let x = -rnd(0, 600);
    while (x < 1024) {
      const len = rnd(520, 1000), k = rnd(lo, hi);
      g.fillStyle = `rgb(${r * k | 0},${gg * k | 0},${b * k | 0})`; g.fillRect(x, i * ph, len, ph);
      for (let j = 0; j < 26; j++) {
        const y = i * ph + rnd(2, ph - 2); g.strokeStyle = `rgba(40,22,10,${rnd(.03, .09)})`; g.lineWidth = rnd(.6, 2);
        g.beginPath(); g.moveTo(x, y); for (let s = 0; s <= len; s += 40) g.lineTo(x + s, y + Math.sin(s / rnd(60, 140) + j) * rnd(.5, 2.5)); g.stroke();
      }
      g.fillStyle = 'rgba(30,18,8,.35)'; g.fillRect(x, i * ph, 2, ph); x += len;
    }
    g.fillStyle = 'rgba(30,18,8,.3)'; g.fillRect(0, i * ph, 1024, 1.5);
  }
  return c;
}
// tábuas verticais escuras da fachada
function cladCanvas() {
  const [c, g] = canvas(512); const n = 16, w = 512 / n;
  for (let i = 0; i < n; i++) {
    const k = rnd(.85, 1.12); g.fillStyle = `rgb(${92 * k | 0},${62 * k | 0},${42 * k | 0})`; g.fillRect(i * w, 0, w, 512);
    for (let j = 0; j < 14; j++) { g.fillStyle = `rgba(30,16,8,${rnd(.04, .1)})`; g.fillRect(i * w + rnd(2, w - 2), 0, rnd(.6, 1.6), 512); }
    g.fillStyle = 'rgba(20,10,4,.55)'; g.fillRect(i * w, 0, 1.6, 512);
  }
  return c;
}
export function stoneCanvas(base = 150) {
  const S = 384, [c, g] = canvas(S); const img = g.createImageData(S, S);
  const P = []; for (let i = 0; i < 34; i++) P.push([R() * S, R() * S, rnd(.82, 1.08)]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    let d1 = 1e9, d2 = 1e9, k = 1;
    for (const p of P) { let dx = Math.abs(x - p[0]), dy = Math.abs(y - p[1]); dx = Math.min(dx, S - dx); dy = Math.min(dy, S - dy); const d = dx * dx + dy * dy; if (d < d1) { d2 = d1; d1 = d; k = p[2]; } else if (d < d2) d2 = d; }
    const e = Math.sqrt(d2) - Math.sqrt(d1), i = (y * S + x) * 4, n = rnd(-8, 8);
    if (e < 4) { const gold = R() < .25; img.data[i] = gold ? 196 : 120 + n; img.data[i + 1] = gold ? 168 : 112 + n; img.data[i + 2] = gold ? 110 : 100 + n; }
    else { const v = base * k + n; img.data[i] = v; img.data[i + 1] = v * .99; img.data[i + 2] = v * .96; }
    img.data[i + 3] = 255;
  }
  g.putImageData(img, 0, 0); return c;
}
function noiseCanvas(base, amt, n = 9000) {
  const [c, g] = canvas(256); g.fillStyle = base; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < n; i++) { const v = R() < .5 ? 0 : 255; g.fillStyle = `rgba(${v},${v},${v},${amt})`; g.fillRect(R() * 256, R() * 256, 1.5, 1.5); }
  return c;
}
function slateCanvas() {
  const [c, g] = canvas(512); const rows = 16, h = 512 / rows;
  for (let r = 0; r < rows; r++) for (let x = -(r % 2) * 16; x < 512; x += 32) {
    const k = rnd(.8, 1.15); g.fillStyle = `rgb(${52 * k | 0},${56 * k | 0},${62 * k | 0})`; g.fillRect(x + 1, r * h + 1, 30, h - 2);
  }
  return c;
}
function railCanvas() {
  const [c, g] = canvas(256, 128); g.clearRect(0, 0, 256, 128); g.fillStyle = '#1e1f1e';
  g.fillRect(0, 0, 256, 8); g.fillRect(0, 118, 256, 6); for (let x = 0; x < 256; x += 16) g.fillRect(x, 0, 3, 128);
  return c;
}
function wallStoneCanvas() {
  const [c, g] = canvas(512); g.fillStyle = '#5a5650'; g.fillRect(0, 0, 512, 512);
  const rows = 10, h = 512 / rows;
  for (let r = 0; r < rows; r++) for (let x = -(r % 2) * 40; x < 512; x += 80) {
    const k = rnd(.8, 1.15); g.fillStyle = `rgb(${118 * k | 0},${112 * k | 0},${104 * k | 0})`; g.fillRect(x + 2, r * h + 2, 76, h - 4);
  }
  return c;
}

// cacho de folhas com fundo transparente (cartões de folhagem)
function leafCanvas(rgb = [108, 148, 78], bg = null, n = 80) {
  const [c, g] = canvas(256); if (bg) { g.fillStyle = bg; g.fillRect(0, 0, 256, 256); }
  for (let i = 0; i < n; i++) {
    const x = bg ? rnd(0, 256) : rnd(22, 234), y = bg ? rnd(0, 256) : rnd(22, 234), a = rnd(0, Math.PI * 2), l = rnd(12, 24), w = l * rnd(.38, .52), k = rnd(.7, 1.2);
    const offs = bg ? [-256, 0, 256] : [0];
    for (const ox of offs) for (const oy of offs) {
      g.save(); g.translate(x + ox, y + oy); g.rotate(a);
      g.fillStyle = `rgb(${rgb[0] * k | 0},${rgb[1] * k | 0},${rgb[2] * k | 0})`; g.beginPath(); g.ellipse(0, 0, l, w, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = 'rgba(255,255,230,.12)'; g.beginPath(); g.ellipse(-l * .2, -w * .25, l * .6, w * .35, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(30,45,20,.45)'; g.lineWidth = 1; g.beginPath(); g.moveTo(-l, 0); g.lineTo(l, 0); g.stroke(); g.restore();
    }
  }
  return c;
}
function grassCanvas() {
  const [c, g] = canvas(512); g.fillStyle = '#6f8c4e'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const k = rnd(.7, 1.25); g.strokeStyle = `rgba(${96 * k | 0},${134 * k | 0},${70 * k | 0},.55)`; g.lineWidth = rnd(.6, 1.4); const x = rnd(0, 512), y = rnd(0, 512); g.beginPath(); g.moveTo(x, y); g.lineTo(x + rnd(-2, 2), y - rnd(3, 8)); g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(60,80,40,${rnd(.04, .1)})`; g.beginPath(); g.arc(rnd(0, 512), rnd(0, 512), rnd(20, 70), 0, Math.PI * 2); g.fill(); }
  return c;
}
function flowerCanvas() {
  const [c, g] = canvas(256); g.fillStyle = '#e9edf0'; g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) { const blue = R() < .35; g.fillStyle = blue ? `rgba(150,170,215,${rnd(.4, .8)})` : `rgba(255,255,255,${rnd(.6, 1)})`; const x = rnd(0, 256), y = rnd(0, 256), r = rnd(2, 4.5); for (let p = 0; p < 4; p++) { g.beginPath(); g.arc(x + Math.cos(p * 1.57) * r * .7, y + Math.sin(p * 1.57) * r * .7, r * .6, 0, Math.PI * 2); g.fill(); } }
  for (let i = 0; i < 400; i++) { g.fillStyle = 'rgba(70,90,60,.25)'; g.fillRect(rnd(0, 256), rnd(0, 256), 1.5, 1.5); }
  return c;
}
function curtainCanvas() {
  const [c, g] = canvas(256, 64);
  for (let x = 0; x < 256; x++) { const v = 228 + Math.sin(x / 256 * Math.PI * 2 * 9) * 18 + Math.sin(x * .9) * 2; g.fillStyle = `rgba(${v | 0},${(v - 4) | 0},${(v - 10) | 0},1)`; g.fillRect(x, 0, 1, 64); }
  return c;
}

export function tex(cv, rx = 1, ry = 1) {
  const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry);
  t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = maxAniso; return t;
}

// texturas físicas geradas para a cena (cor, relevo e rugosidade); a cor final vem do material
const T = {}, TL = new THREE.TextureLoader();
async function loadTex(onTex) {
  const list = ['hydrangea', 'water_n', 'ph_oak_c', 'ph_oak_n', 'ph_oak_r', 'ph_lam_c', 'ph_lam_n', 'ph_lam_r', 'ph_veneer_c', 'ph_veneer_n', 'ph_veneer_r', 'ph_woak_c', 'ph_woak_n', 'ph_woak_r', 'ph_trav_c', 'ph_trav_n', 'ph_trav_r', 'art1', 'art2', 'linen_c', 'linen_n', 'boucle_c', 'boucle_n', 'plaster_c', 'plaster_n', 'stone_c', 'wool_c', 'wool_n'];
  await Promise.all([...list, 'leaf_a.png', 'leaf_b.png', 'leaf_pine.png', 'leaf_vine.png', 'leaf_blossom.png'].map(async f => {
    const k = f.replace('.png', ''), t = await TL.loadAsync('tex/' + (f.endsWith('.png') ? f : f + '.jpg')); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso;
    t.colorSpace = k.endsWith('_c') || k.startsWith('art') || k.startsWith('leaf') || k === 'hydrangea' ? THREE.SRGBColorSpace : THREE.NoColorSpace; T[k] = t; onTex && onTex();
  }));
}
const rep = (t, r) => { const c = t.clone(); c.repeat.set(r, r); c.needsUpdate = true; return c; };
// tecido com brilho aveludado (sheen) e trama em relevo
function fabricM(c, kind = 'linen', r = 4) {
  return new THREE.MeshPhysicalMaterial({ color: c, roughness: .92, map: rep(T[kind + '_c'], r), normalMap: rep(T[kind + '_n'], r), normalScale: new THREE.Vector2(.6, .6), sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color(c).lerp(new THREE.Color('#ffffff'), .35) });
}
// pisos escaneados (Poly Haven, CC0): c = cor da amostra no menu, t = textura, tint = tom aplicado
export const FLOORS = [{ n: 'Carvalho natural', c: '#a9805e', t: 'ph_oak', tint: '#ffffff', tile: 1.2 }, { n: 'Carvalho claro', c: '#c7b299', t: 'ph_lam', tint: '#ffffff', tile: 1.7 }, { n: 'Nogueira', c: '#6e4c33', t: 'ph_oak', tint: '#86644d', tile: 1.2 }];
export const WALLS = [{ n: 'Verde sálvia', c: '#8f9c86' }, { n: 'Areia', c: '#cbb59a' }, { n: 'Off-white', c: '#e9e2d6' }];

const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
export const M = {};
export async function buildMaterials(onTex) {
  await loadTex(onTex);
  Object.assign(M, {
    floor: S('#ffffff', { roughness: 1, map: T.ph_oak_c, normalMap: T.ph_oak_n, roughnessMap: T.ph_oak_r }),
    ceil: S('#e3d2bf', { roughness: 1, map: T.ph_woak_c, normalMap: T.ph_woak_n, roughnessMap: T.ph_woak_r, normalScale: new THREE.Vector2(.5, .5) }),
    panel: S('#d6bfa6', { roughness: 1, map: T.ph_veneer_c, normalMap: T.ph_veneer_n, roughnessMap: T.ph_veneer_r, normalScale: new THREE.Vector2(.6, .6) }),
    clad: S('#fff', { roughness: .8, map: tex(cladCanvas(), 1, 1) }),
    stone: S('#fff', { roughness: .95, map: tex(stoneCanvas(), 1, 1) }),
    stoneDark: S('#fff', { roughness: .95, map: tex(stoneCanvas(118), 1, 1) }),
    wallStone: S('#fff', { roughness: .95, map: tex(wallStoneCanvas(), 1, 1) }),
    slate: S('#fff', { roughness: .7, map: tex(slateCanvas(), 1, 1) }),
    rail: new THREE.MeshStandardMaterial({ map: tex(railCanvas(), 1, 1), alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .4 }),
    plaster: S('#ebe5db', { roughness: .93, map: T.plaster_c, normalMap: T.plaster_n, normalScale: new THREE.Vector2(.35, .35) }),
    accent: S(WALLS[0].c, { roughness: .93, map: T.plaster_c, normalMap: T.plaster_n, normalScale: new THREE.Vector2(.35, .35) }),
    concrete: S('#77736c', { roughness: .95 }),
    terracotta: S('#9a5a3e', { roughness: .9 }),
    white: S('#f1ede6', { roughness: .32, map: T.stone_c }),
    dark: S('#2c2c2a', { roughness: .5, metalness: .3 }),
    bronze: S('#5a4a3c', { roughness: .4, metalness: .5 }),
    steel: S('#9aa0a2', { roughness: .3, metalness: .8 }),
    mirror: S('#b9c4c7', { roughness: .1, metalness: .9 }),
    fabric: fabricM('#ddd5c7'), fabric2: fabricM('#c9bfae'), boucle: fabricM('#ece7de', 'boucle', 3),
    sage: fabricM('#6f7d5e'), tan: fabricM('#a8784c', 'linen', 3), terra: fabricM('#b9765a'), chairLight: fabricM('#c4b49a'),
    greenTop: S('#4f6a45', { roughness: .3 }), log: S('#a0622f', { roughness: .6 }), pouf: fabricM('#e9e3d8', 'boucle', 2),
    rug: S('#a39b8f', { roughness: 1, map: T.wool_c, normalMap: T.wool_n }), rugLight: S('#e6ddcc', { roughness: 1, map: rep(T.wool_c, 3), normalMap: rep(T.wool_n, 3) }),
    tile: S('#ffffff', { roughness: 1, map: T.ph_trav_c, normalMap: T.ph_trav_n, roughnessMap: T.ph_trav_r }), porch: S('#d9d3c8', { roughness: .7 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0e6', transparent: true, opacity: .18, roughness: .02, metalness: .2, envMapIntensity: 1.6, depthWrite: false }),
    glassDark: new THREE.MeshStandardMaterial({ color: '#4a5d66', transparent: true, opacity: .55, roughness: .05, metalness: .3, depthWrite: false }),
    leaf: S('#5d7a45'), vine: S('#5e7f3e', { roughness: .9 }), vine2: S('#7b9447', { roughness: .9 }), hedge: S('#fff', { roughness: .95, map: tex(leafCanvas([88, 122, 62], '#334a2b', 140)) }),
    grass: S('#fff', { roughness: 1, map: tex(grassCanvas(), 40, 40) }), asphalt: S('#4b4b49', { roughness: .95 }), walk: S('#bdb7ab', { roughness: .9 }),
    trunk: S('#6b4f37'), pine: S('#3f5a3a'), tree: S('#5b7a46'), blossom: S('#f1d9e2'),
    leafCard: S('#fff', { map: T.leaf_a, alphaTest: .5, side: THREE.DoubleSide, roughness: .7 }),
    leafCard2: S('#fff', { map: T.leaf_b, alphaTest: .5, side: THREE.DoubleSide, roughness: .7 }),
    pineCard: S('#fff', { map: T.leaf_pine, alphaTest: .5, side: THREE.DoubleSide, roughness: .85 }),
    blossomCard: S('#fff', { emissive: '#2a1f24', map: T.leaf_blossom, alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }),
    vineCard: S('#fff', { map: T.leaf_vine, alphaTest: .5, side: THREE.DoubleSide, roughness: .7 }),
    flower: S('#fff', { map: rep(T.hydrangea, 2), roughness: .85 }),
    teak: S('#7a6656', { roughness: .7, map: T.ph_veneer_c, normalMap: T.ph_veneer_n }), outFab: fabricM('#e7e1d5', 'linen', 2), outFab2: fabricM('#c9bda8', 'linen', 2),
    curtain: new THREE.MeshStandardMaterial({ map: tex(curtainCanvas()), transparent: true, opacity: .72, side: THREE.DoubleSide, roughness: 1, depthWrite: false }),
    // espelho d'água: reflexo do céu com ondulação suave
    water: new THREE.MeshPhysicalMaterial({ color: '#26352d', roughness: .14, metalness: 0, normalMap: rep(T.water_n, 3), normalScale: new THREE.Vector2(.15, .15), clearcoat: .5, clearcoatRoughness: .08, envMapIntensity: .32 }),
    pot: S('#d9d2c5'), potI: S('#d9d2c5'), planter: S('#cfc8bc', { roughness: .8, map: T.plaster_c, normalMap: T.plaster_n }), planterDark: S('#4a4540', { roughness: .55 }), sheet: fabricM('#f2eee6', 'linen', 3), pillow: fabricM('#f5f2eb', 'linen', 2), duv1: fabricM('#cbb9a0'), duv2: fabricM('#dcd3c4'), duv3: fabricM('#a9b19c'),
    lamp: S('#f3e7cf', { emissive: '#ffcf8a', emissiveIntensity: .35 }),
    ring: S('#3a2f27', { emissive: '#ffcf8a', emissiveIntensity: .8 }),
    pend: S('#d8cdb8', { emissive: '#ffcf8a', emissiveIntensity: .5, side: THREE.DoubleSide }),
    flame: new THREE.MeshBasicMaterial({ color: '#ff9b45' }),
    led: new THREE.MeshBasicMaterial({ color: '#ffe2b8' }),
    lampGlow: S('#3a3a36', { emissive: '#ffad5c', emissiveIntensity: .3 }),
    ghost: new THREE.MeshStandardMaterial({ color: '#c9c4ba', transparent: true, opacity: .35, roughness: 1, depthWrite: false }),
    carA: S('#d9d9d6', { roughness: .3, metalness: .5 }), carB: S('#3d3f42', { roughness: .3, metalness: .5 }), carC: S('#7c7a76', { roughness: .3, metalness: .5 }),
    base: S('#ece7df', { roughness: .45 }), frame: S('#2d2824', { roughness: .6 }), ceramic: S('#d6cdbf', { roughness: .45 }), ceramicDark: S('#3b3631', { roughness: .4 }),
    art1: S('#fff', { roughness: .9, map: T.art1 }), art2: S('#fff', { roughness: .9, map: T.art2 }),
    pillowA: fabricM('#8f9a80', 'linen', 2), pillowB: fabricM('#c09272', 'linen', 2), pillowC: fabricM('#e9e2d4', 'boucle', 2), throwM: fabricM('#b8a48a', 'linen', 3),
    bookA: S('#6d5a48', { roughness: .8 }), bookB: S('#c9bba5', { roughness: .8 }), bookC: S('#47524a', { roughness: .8 }),
    spot: new THREE.MeshStandardMaterial({ color: '#fff6e6', emissive: '#fff1da', emissiveIntensity: 1, roughness: .3 }),
    tire: S('#1a1a1a', { roughness: .9 }), stripe: S('#e8e4da', { roughness: .9 }),
  });
  const tile = { floor: 1.2, ceil: 1.0, panel: 1.83, plaster: 2.5, accent: 2.5, tile: 1.5, white: 1.2, rugLight: 1, clad: 2.4, stone: 2.6, stoneDark: 2.6, wallStone: 3.2, slate: 2.5, rug: .8, rail: [3.2, 0] };
  for (const k in tile) M[k].userData.tile = tile[k];
  M.hedge.userData.tile = .55;
  M.leafI = M.leafCard.clone(); M.armI = M.tan.clone(); M.ctI = M.greenTop.clone();
  M.chairI = M.terra.clone(); M.chairLegI = M.dark.clone(); M.pitStone = M.stoneDark.clone(); M.teak.userData.tile = 1.2;
  // relevo a partir da própria textura: frestas entre tábuas, pedras e telhas
  for (const [k, b] of [['clad', 1.6], ['stone', 2], ['stoneDark', 2], ['wallStone', 3], ['slate', 2], ['hedge', 2.5], ['grass', 1.5]]) { M[k].bumpMap = M[k].map; M[k].bumpScale = b; }
  return M;
}

// trocar o piso: a escala em metros das UVs é fixa (1,2 m); a textura maior usa repeat para manter o tamanho real
export function setFloorFinish(o) {
  const r = 1.2 / o.tile, set = (k, t) => { const c = T[t]; c.repeat.set(r, r); M.floor[k] = c; };
  set('map', o.t + '_c'); set('normalMap', o.t + '_n'); set('roughnessMap', o.t + '_r'); M.floor.color.set(o.tint); M.floor.needsUpdate = true;
}
export function setWallFinish(c) { M.accent.color.set(c); }
export const WALKABLE = () => new Set([M.floor, M.tile, M.stone, M.stoneDark, M.porch, M.grass, M.walk, M.panel]);
