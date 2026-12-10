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

export const FLOORS = [{ n: 'Carvalho natural', c: '#b8865a' }, { n: 'Nogueira', c: '#7a5134' }, { n: 'Freijó claro', c: '#d2b088' }];
export const WALLS = [{ n: 'Verde sálvia', c: '#8f9c86' }, { n: 'Areia', c: '#cbb59a' }, { n: 'Off-white', c: '#e9e2d6' }];

const S = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .85, ...o });
export const M = {};
export function buildMaterials() {
  Object.assign(M, {
    floor: S('#fff', { roughness: .6, map: tex(woodCanvas(FLOORS[0].c)) }),
    ceil: S('#fff', { roughness: .8, map: tex(woodCanvas('#9b6b45', .94, 1.05)) }),
    panel: S('#fff', { roughness: .7, map: tex(woodCanvas('#8a5c3c', .96, 1.04)) }),
    clad: S('#fff', { roughness: .8, map: tex(cladCanvas(), 1, 1) }),
    stone: S('#fff', { roughness: .95, map: tex(stoneCanvas(), 1, 1) }),
    stoneDark: S('#fff', { roughness: .95, map: tex(stoneCanvas(118), 1, 1) }),
    wallStone: S('#fff', { roughness: .95, map: tex(wallStoneCanvas(), 1, 1) }),
    slate: S('#fff', { roughness: .7, map: tex(slateCanvas(), 1, 1) }),
    rail: new THREE.MeshStandardMaterial({ map: tex(railCanvas(), 1, 1), alphaTest: .5, side: THREE.DoubleSide, roughness: .5, metalness: .4 }),
    plaster: S('#ece6dc', { roughness: .95 }),
    accent: S(WALLS[0].c, { roughness: .95 }),
    concrete: S('#77736c', { roughness: .95 }),
    terracotta: S('#9a5a3e', { roughness: .9 }),
    white: S('#f1eee8', { roughness: .35 }),
    dark: S('#2c2c2a', { roughness: .5, metalness: .3 }),
    bronze: S('#5a4a3c', { roughness: .4, metalness: .5 }),
    steel: S('#9aa0a2', { roughness: .3, metalness: .8 }),
    mirror: S('#b9c4c7', { roughness: .1, metalness: .9 }),
    fabric: S('#e6e0d4'), fabric2: S('#cfc6b6'), boucle: S('#efebe3', { roughness: 1 }),
    sage: S('#6f7d5e'), tan: S('#b67d45', { roughness: .7 }), terra: S('#c87a58'), chairLight: S('#c9b79c'),
    greenTop: S('#4f6a45', { roughness: .3 }), log: S('#a0622f', { roughness: .6 }), pouf: S('#efeae1'),
    rug: S('#fff', { map: tex(noiseCanvas('#9a9389', .08)) }), rugLight: S('#ece4d4'),
    tile: S('#cfcac2', { roughness: .5 }), porch: S('#d9d3c8', { roughness: .7 }),
    glass: new THREE.MeshStandardMaterial({ color: '#cfe0e6', transparent: true, opacity: .18, roughness: .02, metalness: .2, envMapIntensity: 1.6, depthWrite: false }),
    glassDark: new THREE.MeshStandardMaterial({ color: '#4a5d66', transparent: true, opacity: .55, roughness: .05, metalness: .3, depthWrite: false }),
    leaf: S('#5d7a45'), vine: S('#5e7f3e', { roughness: .9 }), vine2: S('#7b9447', { roughness: .9 }), hedge: S('#fff', { roughness: .95, map: tex(leafCanvas([88, 122, 62], '#334a2b', 140)) }),
    grass: S('#fff', { roughness: 1, map: tex(grassCanvas(), 40, 40) }), asphalt: S('#4b4b49', { roughness: .95 }), walk: S('#bdb7ab', { roughness: .9 }),
    trunk: S('#6b4f37'), pine: S('#3f5a3a'), tree: S('#5b7a46'), blossom: S('#f1d9e2'),
    leafCard: S('#fff', { map: tex(leafCanvas()), alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }),
    leafCard2: S('#d6dfa8', { map: tex(leafCanvas([120, 150, 70])), alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }),
    pineCard: S('#fff', { map: tex(leafCanvas([58, 86, 56], null, 110)), alphaTest: .5, side: THREE.DoubleSide, roughness: .9 }),
    blossomCard: S('#ffe9f1', { emissive: '#3a2a30', map: tex(leafCanvas([246, 214, 228], null, 90)), alphaTest: .5, side: THREE.DoubleSide, roughness: .8 }),
    flower: S('#fff', { map: tex(flowerCanvas()), roughness: .9 }),
    curtain: new THREE.MeshStandardMaterial({ map: tex(curtainCanvas()), transparent: true, opacity: .72, side: THREE.DoubleSide, roughness: 1, depthWrite: false }),
    water: S('#6f8f93', { roughness: .15, metalness: .2 }),
    pot: S('#d9d2c5'), sheet: S('#f4f1ea'), pillow: S('#f7f5f0'), duv1: S('#c69c79'), duv2: S('#d7c3a6'), duv3: S('#b9c2a6'),
    lamp: S('#f3e7cf', { emissive: '#ffcf8a', emissiveIntensity: .35 }),
    ring: S('#3a2f27', { emissive: '#ffcf8a', emissiveIntensity: .8 }),
    pend: S('#d8cdb8', { emissive: '#ffcf8a', emissiveIntensity: .5, side: THREE.DoubleSide }),
    flame: new THREE.MeshBasicMaterial({ color: '#ff9b45' }),
    led: new THREE.MeshBasicMaterial({ color: '#ffe2b8' }),
    lampGlow: S('#3a3a36', { emissive: '#ffad5c', emissiveIntensity: .3 }),
    ghost: new THREE.MeshStandardMaterial({ color: '#c9c4ba', transparent: true, opacity: .35, roughness: 1, depthWrite: false }),
    carA: S('#d9d9d6', { roughness: .3, metalness: .5 }), carB: S('#3d3f42', { roughness: .3, metalness: .5 }), carC: S('#7c7a76', { roughness: .3, metalness: .5 }),
    tire: S('#1a1a1a', { roughness: .9 }), stripe: S('#e8e4da', { roughness: .9 }),
  });
  const tile = { floor: 1.8, ceil: 1.8, panel: 1.6, clad: 2.4, stone: 2.6, stoneDark: 2.6, wallStone: 3.2, slate: 2.5, rug: .8, rail: [3.2, 0] };
  for (const k in tile) M[k].userData.tile = tile[k];
  M.hedge.userData.tile = .55;
  // relevo a partir da própria textura: frestas entre tábuas, pedras e telhas
  for (const [k, b] of [['floor', 1.2], ['ceil', .8], ['panel', .6], ['clad', 1.6], ['stone', 2], ['stoneDark', 2], ['wallStone', 3], ['slate', 2], ['hedge', 2.5], ['grass', 1.5]]) { M[k].bumpMap = M[k].map; M[k].bumpScale = b; }
  return M;
}

export function setFloorFinish(c) { const old = M.floor.map; M.floor.map = tex(woodCanvas(c)); M.floor.bumpMap = M.floor.map; M.floor.needsUpdate = true; old.dispose(); }
export function setWallFinish(c) { M.accent.color.set(c); }
export const WALKABLE = () => new Set([M.floor, M.tile, M.stone, M.stoneDark, M.porch, M.grass, M.walk, M.panel]);
