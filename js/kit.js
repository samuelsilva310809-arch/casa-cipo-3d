// Peças de construção: caixas, paredes com aberturas e mobiliário.
import * as THREE from 'three';
import { M, rng } from './materials.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

let P = null;               // grupo onde as peças entram
export const setParent = g => { P = g; };
export const getParent = () => P;

// UV em metros: a textura não estica conforme o tamanho da peça
function worldUV(geo, w, h, d, tile) {
  const [tu, tv] = Array.isArray(tile) ? tile : [tile, tile];
  const uv = geo.attributes.uv; const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let k = 0; k < 4; k++) {
    const i = f * 4 + k; uv.setXY(i, uv.getX(i) * dims[f][0] / tu, tv ? uv.getY(i) * dims[f][1] / tv : uv.getY(i));
  }
}
export function box(w, h, d, mat, x, y, z, opt = {}) {
  const geo = new THREE.BoxGeometry(w, h, d);
  if (mat.userData.tile) worldUV(geo, w, h, d, mat.userData.tile);
  const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z);
  m.castShadow = opt.cast !== false && !mat.transparent; m.receiveShadow = true; (opt.parent || P).add(m); return m;
}
// caixa por cantos (x0..x1, y0..y1, z0..z1)
export const block = (x0, x1, y0, y1, z0, z1, mat, opt) => box(x1 - x0, y1 - y0, z1 - z0, mat, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, opt);
// caixa com cantos arredondados (estofados, tampos, colchões)
export function rbox(w, h, d, mat, x, y, z, opt = {}) {
  const r = opt.r ?? Math.min(.06, w / 4, h / 4, d / 4);
  const m = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat); m.position.set(x, y, z);
  m.castShadow = !mat.transparent; m.receiveShadow = true; (opt.parent || P).add(m); return m;
}
// folhagem: cartões de folhas espalhados num elipsoide
const card = new THREE.PlaneGeometry(1, 1), FR = rng(321);
export function foliage(x, y, z, rx, ry, rz, n, mat, size = .55) {
  for (let i = 0; i < n; i++) {
    const u = FR() * Math.PI * 2, v = Math.acos(2 * FR() - 1), r = Math.pow(FR(), .35);
    const m = new THREE.Mesh(card, mat);
    m.position.set(x + Math.sin(v) * Math.cos(u) * rx * r, y + Math.cos(v) * ry * r, z + Math.sin(v) * Math.sin(u) * rz * r);
    m.rotation.set(FR() * Math.PI, FR() * Math.PI, FR() * Math.PI); const s = size * (.7 + FR() * .6); m.scale.set(s, s, 1);
    m.castShadow = true; m.receiveShadow = true; P.add(m);
  }
}
// cortina leve junto a uma janela (ao longo de x, na linha z)
export function curtain(x0, x1, z, h = 2.72, y = 0) { box(x1 - x0, h, .03, M.curtain, (x0 + x1) / 2, y + h / 2, z, { cast: false }); }
export function curtainZ(x, z0, z1, h = 2.72, y = 0) { box(.03, h, z1 - z0, M.curtain, x, y + h / 2, (z0 + z1) / 2, { cast: false }); }

export function cyl(rt, rb, h, mat, x, y, z, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z);
  m.castShadow = !mat.transparent; m.receiveShadow = true; P.add(m); return m;
}
export function mesh(geo, mat, x, y, z) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true; P.add(m); return m; }

// Parede em eixo X ou Z com aberturas [início, fim, peitoril, verga, vidro?].
// opt.t espessura, opt.off desloca a linha da parede, opt.glass=false omite o vidro.
export function wall(x1, z1, x2, z2, ops = [], mat = M.plaster, opt = {}) {
  const H = opt.h ?? 2.8, T = opt.t ?? 0.14, off = opt.off ?? 0, glass = opt.glass !== false;
  const alongX = z1 === z2, a = alongX ? x1 : z1, b = alongX ? x2 : z2, f = (alongX ? z1 : x1) + off;
  const skirt = (mat === M.plaster || mat === M.accent) && opt.skirt !== false;
  const seg = (s, e, y0, y1) => {
    if (e - s < .01 || y1 - y0 < .01) return; const L = e - s, c = (s + e) / 2, h = y1 - y0, y = (y0 + y1) / 2; alongX ? box(L, h, T, mat, c, y, f) : box(T, h, L, mat, f, y, c);
    // rodapé dos dois lados da parede
    if (skirt && y0 === 0 && y1 > .5) alongX ? box(L, .075, T + .024, M.base, c, .0375, f, { cast: false }) : box(T + .024, .075, L, M.base, f, .0375, c, { cast: false });
  };
  let cur = a; const list = [...ops].sort((p, q) => p[0] - q[0]);
  for (const [s, e, bot, top, isGlass] of list) {
    seg(cur, s, 0, H); seg(s, e, 0, bot); seg(s, e, top, H);
    if (isGlass && glass) {
      const L = e - s, c = (s + e) / 2, gh = top - bot, y = (bot + top) / 2;
      alongX ? box(L, gh, .02, M.glass, c, y, f, { cast: false }) : box(.02, gh, L, M.glass, f, y, c, { cast: false });
      const fr = yy => alongX ? box(L, .05, .08, M.dark, c, yy, f) : box(.08, .05, L, M.dark, f, yy, c); fr(bot + .025); fr(top - .025);
      const n = Math.max(1, Math.round(L / 1.4)); for (let i = 0; i <= n; i++) { const p = s + L * i / n; alongX ? box(.05, gh, .08, M.dark, p, y, f) : box(.08, gh, .05, M.dark, f, y, p); }
    }
    cur = e;
  }
  seg(cur, b, 0, H);
}
// parede de fachada: madeira por fora, reboco por dentro. dir = +1 se o lado de fora é +eixo
export function facadeWall(x1, z1, x2, z2, ops, dir, h) {
  wall(x1, z1, x2, z2, ops, M.plaster, { t: .08, off: -dir * .04, h });
  wall(x1, z1, x2, z2, ops, M.clad, { t: .1, off: dir * .05, glass: false, h });
}

// plantas dentro das unidades: a versão simples fica para a vista de fora; ao entrar, viram modelos escaneados
let UT = null; export const PLANTS = {}; export const setUnitTag = n => { UT = n; };
// marca a posição de uma peça que vira modelo escaneado dentro da unidade (frente da peça = +z local)
export const PROPS = {};
export function propMark(kind, x, y, z, ry = 0, extra = {}) {
  if (UT == null) return; const d = new THREE.Object3D(); d.position.set(x, y, z); d.rotation.y = ry; P.add(d); (PROPS[UT] ||= []).push({ kind, d, ...extra });
}
export function plant(x, z, s = 1, y = 0, top = 0) {
  const inU = UT != null;
  cyl(.18 * s, .14 * s, .4 * s, inU ? M.potI : M.pot, x, y + .2 * s, z);
  foliage(x, y + .78 * s, z, .34 * s, .38 * s, .34 * s, Math.round(18 * s + 6), inU ? M.leafI : M.leafCard, .34 * s);
  if (inU) { const d = new THREE.Object3D(); d.position.set(x, y + top, z); P.add(d); (PLANTS[UT] ||= []).push({ d, s, top }); }
}
export function tree(x, z, s = 1, kind = 'round', y = 0) {
  if (kind === 'pine') {
    cyl(.1 * s, .18 * s, 4.6 * s, M.trunk, x, y + 2.3 * s, z, 8);
    for (let k = 0; k < 6; k++) { const t = k / 5, r = (1.5 - t * 1.2) * s; foliage(x, y + (1.4 + t * 3.4) * s, z, r, .45 * s, r, Math.round(60 - t * 30), M.pineCard, 1.05 * s); }
  } else if (kind === 'araucaria') {
    cyl(.12 * s, .2 * s, 7 * s, M.trunk, x, y + 3.5 * s, z, 8);
    for (let k = 0; k < 3; k++) foliage(x, y + (6.2 + k * .55) * s, z, (2.6 - k * .7) * s, .35 * s, (2.6 - k * .7) * s, 70 - k * 15, M.pineCard, 1.15 * s);
  } else {
    cyl(.12 * s, .17 * s, 2.2 * s, M.trunk, x, y + 1.1 * s, z, 8);
    for (const [dx, dz] of [[.5, .2], [-.4, .4], [.1, -.5]]) { const b = cyl(.05 * s, .08 * s, 1.4 * s, M.trunk, x + dx * s * .5, y + 2.5 * s, z + dz * s * .5, 6); b.rotation.set(dz * .8, 0, -dx * .8); }
    const mat = kind === 'blossom' ? M.blossomCard : M.leafCard;
    foliage(x, y + 3.0 * s, z, 1.6 * s, 1.25 * s, 1.6 * s, Math.round(230 * s), mat, .95 * s);
    foliage(x, y + 3.2 * s, z, 1.3 * s, 1.0 * s, 1.3 * s, Math.round(100 * s), kind === 'blossom' ? M.blossomCard : M.leafCard2, .85 * s);
  }
}
// cadeira de jantar; dentro da unidade visitada vira modelo escaneado (swap)
export function chair(x, z, ry, mat = M.terra, y = 0, swap = true) {
  const sw = swap && UT != null, g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g);
  rbox(.46, .07, .46, sw ? M.chairI : mat, 0, .46, 0, { parent: g, r: .03 }); rbox(.46, .42, .06, sw ? M.chairI : mat, 0, .7, -.2, { parent: g, r: .025 });
  for (const [a, b] of [[-.19, -.19], [.19, -.19], [-.19, .19], [.19, .19]]) box(.03, .45, .03, sw ? M.chairLegI : M.dark, a, .22, b, { parent: g });
  if (sw) propMark('dchair', x, y, z, ry);
}
// livros empilhados, vaso de cerâmica e um galho: o que faz a mesa parecer de alguém
export function decor(x, y, z, s = 1, mark = true) {
  if (mark) propMark('decor', x, y, z);
  box(.3, .04, .22, M.bookA, x - .12, y + .02, z, { cast: true }); box(.27, .035, .2, M.bookB, x - .11, y + .0575, z + .01); box(.24, .03, .18, M.bookC, x - .12, y + .09, z - .005);
  const v = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.07, 0], [.095, .06], [.08, .16], [.04, .22], [.045, .25], [0, .25]].map(p => new THREE.Vector2(p[0] * s, p[1] * s)), 24), M.ceramic);
  v.position.set(x + .16, y, z + .02); v.castShadow = v.receiveShadow = true; P.add(v);
  const b = new THREE.Mesh(new THREE.SphereGeometry(.05, 16, 12), M.ceramicDark); b.position.set(x + .02, y + .04, z + .09); b.scale.y = .8; b.castShadow = true; P.add(b);
}
// quadro com moldura fina; normal = eixo da parede para onde o quadro olha ('x' ou 'z'), sgn = sentido
export function artwork(x, y, z, w, h, axis, sgn, mat) {
  if (axis === 'x') { box(.03, h + .06, w + .06, M.frame, x + sgn * .015, y, z); box(.01, h, w, mat, x + sgn * .033, y, z, { cast: false }); }
  else { box(w + .06, h + .06, .03, M.frame, x, y, z + sgn * .015); box(w, h, .01, mat, x, y, z + sgn * .033, { cast: false }); }
}
// spot embutido no forro
export function downlight(x, z, y = 2.8) { const d = new THREE.Mesh(new THREE.CircleGeometry(.055, 20), M.spot); d.rotation.x = Math.PI / 2; d.position.set(x, y - .061, z); P.add(d); const r = new THREE.Mesh(new THREE.RingGeometry(.055, .075, 20), M.base); r.rotation.x = Math.PI / 2; r.position.set(x, y - .0615, z); P.add(r); }
export function stool(x, z) { cyl(.2, .2, .06, M.tan, x, .74, z); cyl(.025, .025, .72, M.dark, x, .36, z, 8); cyl(.18, .18, .02, M.dark, x, .02, z); }
export function sofa(x, z, w, ry, mat = M.fabric, y = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g);
  rbox(w, .36, .9, mat, 0, .2, 0, { parent: g, r: .07 }); rbox(w - .1, .5, .22, mat, 0, .62, -.34, { parent: g, r: .09 });
  rbox(.2, .58, .9, mat, -w / 2 + .1, .3, 0, { parent: g, r: .08 }); rbox(.2, .58, .9, mat, w / 2 - .1, .3, 0, { parent: g, r: .08 });
  // almofadas soltas e manta, para a peça parecer usada
  for (const [s, pm, tilt] of [[-1, M.pillowA, .25], [1, M.pillowB, -.2]]) { const pw = rbox(.46, .44, .14, pm, s * (w / 2 - .42), .7, -.14, { parent: g, r: .07 }); pw.rotation.set(-.28, s * .18, tilt); }
  if (w > 2.4) { const pw = rbox(.44, .42, .13, M.pillowC, -w / 2 + .9, .68, -.12, { parent: g, r: .06 }); pw.rotation.set(-.3, .1, .08); }
  rbox(.5, .02, .62, M.throwM, w / 2 - .35, .555, .05, { parent: g, r: .008 }); rbox(.5, .32, .02, M.throwM, w / 2 - .35, .4, .37, { parent: g, r: .008 });
  const n = Math.max(2, Math.round(w / .9)); for (let i = 0; i < n; i++) { const cw = (w - .44) / n; rbox(cw - .02, .17, .68, mat === M.boucle ? M.boucle : M.fabric2, -w / 2 + .22 + cw * (i + .5), .45, .06, { parent: g, r: .07 }); rbox(cw - .1, .4, .14, mat === M.boucle ? M.boucle : M.fabric2, -w / 2 + .22 + cw * (i + .5), .74, -.2, { parent: g, r: .07 }); }
}
export function bed(x, z, ry, duvet, y = 0) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g);
  rbox(1.7, .32, 2.05, M.panel, 0, .16, 0, { parent: g, r: .03 }); rbox(1.62, .24, 1.98, M.sheet, 0, .43, 0, { parent: g, r: .08 });
  rbox(1.7, .09, 1.3, duvet, 0, .57, .34, { parent: g, r: .04 }); rbox(1.9, 1.05, .1, M.panel, 0, .52, -1.06, { parent: g, r: .03 });
  rbox(.62, .18, .38, M.pillow, -.38, .64, -.74, { parent: g, r: .08 }); rbox(.62, .18, .38, M.pillow, .38, .64, -.74, { parent: g, r: .08 });
  rbox(1.6, .03, .5, duvet, 0, .62, .75, { parent: g, r: .012 });
  // almofadas decorativas e quadro sobre a cabeceira
  for (const [x, pm, r] of [[-.3, M.pillowB, .12], [.32, M.pillowA, -.1], [0, M.pillowC, 0]]) { const p = rbox(x ? .44 : .5, x ? .38 : .3, .12, pm, x, x ? .72 : .69, -.54, { parent: g, r: .06 }); p.rotation.set(-.3, 0, r); }
  box(.94, .64, .03, M.frame, 0, 1.62, -1.115, { parent: g }); box(.88, .58, .01, M.art2, 0, 1.62, -1.095, { parent: g, cast: false });
  for (const s of [-1, 1]) {
    box(.45, .45, .4, M.panel, s * 1.15, .22, -.8, { parent: g });
    const l = new THREE.Mesh(new THREE.CylinderGeometry(.11, .14, .22, 16), M.lamp); l.position.set(s * 1.15, .65, -.8); g.add(l);
  }
}
export function wardrobe(x0, x1, z0, z1, y = 0, h = 2.4) {
  const w = x1 - x0, d = z1 - z0; box(w, h, d, M.panel, (x0 + x1) / 2, y + h / 2, (z0 + z1) / 2);
  const n = Math.round(Math.max(w, d) / .09);
  for (let i = 0; i < n; i++) { const t = i / n; w > d ? box(.03, h - .1, .02, M.dark, x0 + w * t, y + h / 2, z1 + .01, { cast: false }) : box(.02, h - .1, .03, M.dark, x1 + .01, y + h / 2, z0 + d * t, { cast: false }); }
}
export function lounger(x, z, alongX, y = 0) {
  if (alongX) { rbox(1.8, .3, .7, M.porch, x, y + .2, z, { r: .06 }); rbox(.5, .25, .66, M.porch, x - .65, y + .45, z, { r: .06 }); }
  else { rbox(.7, .3, 1.8, M.porch, x, y + .2, z, { r: .06 }); rbox(.66, .25, .5, M.porch, x, y + .45, z - .65, { r: .06 }); }
}
export function roundTable(x, z, chairs = 4, y = 0, mat = M.chairLight) {
  cyl(.55, .55, .04, M.plaster, x, y + .72, z); cyl(.06, .06, .7, M.dark, x, y + .36, z, 8);
  for (let i = 0; i < chairs; i++) { const a = i * Math.PI * 2 / chairs; chair(x + Math.sin(a) * .85, z + Math.cos(a) * .85, a + Math.PI, mat, y); }
}
export function car(x, z, ry, mat, y) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; P.add(g);
  box(1.85, .7, 4.5, mat, 0, .55, 0, { parent: g }); box(1.65, .55, 2.4, mat, 0, 1.15, -.2, { parent: g });
  box(1.67, .42, 2.3, M.glassDark, 0, 1.17, -.2, { parent: g, cast: false });
  for (const [a, b] of [[-.85, 1.4], [.85, 1.4], [-.85, -1.4], [.85, -1.4]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(.34, .34, .24, 14), M.tire); w.rotation.z = Math.PI / 2; w.position.set(a, .34, b); w.castShadow = true; g.add(w); }
}
