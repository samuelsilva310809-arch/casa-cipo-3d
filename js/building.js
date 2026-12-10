// Edifício completo: pavimentos, hall de 15 m, fachada viva, telhado, garagem e entorno.
import * as THREE from 'three';
import { M, rng } from './materials.js';
import { box, rbox, block, cyl, mesh, wall, plant, tree, chair, sofa, car, roundTable, setParent , setUnitTag, PLANTS, PROPS } from './kit.js';
import { buildUnit, buildPenthouse, buildShell } from './unit.js';
import { mergeGroup } from './merge.js';
import { PAVIMENTOS, UNIDADES, POS, DIM } from './data.js';

const { HALL0, HALL1, FLOOR } = DIM;
const HX = (HALL0 + HALL1) / 2;
const TOP = 15.5; // beiral do telhado (nível do piso superior da 501)

function unitGroup(parent, pos, y) {
  const p = POS[pos], g = new THREE.Group(); g.position.set(p.px, y, 0); g.scale.set(p.sx, 1, p.sz); parent.add(g); return g;
}

// ---------- hall ----------
function hallLevel(i, y) {
  const lobby = i === 0;
  // piso e laje do hall (com vazio do átrio nos andares de cima e vão da escada)
  if (lobby) block(HALL0, HALL1, -.3, .03, -9.6, 9.6, M.stoneDark, { cast: false });
  else {
    // laje: pedra só por cima, forro claro por baixo (visto do átrio)
    for (const [a, b, c, d] of [[HALL0, HALL1, -9.6, -5.4], [12.5, HALL1, -5.4, -.9], [HALL0, HALL1, -.9, 3.7]]) {
      block(a, b, y - .3, y, c, d, M.plaster, { cast: false }); block(a, b, y, y + .03, c, d, M.stoneDark, { cast: false });
    }
    block(HALL0, HALL1, y + .03, y + 1.1, 3.69, 3.71, M.glass, { cast: false });
    block(HALL0, HALL1, y + 1.08, y + 1.12, 3.66, 3.74, M.dark);
  }
  // escada (16 degraus por pavimento)
  if (i < 5) for (let s = 0; s < 16; s++) block(11.2, 12.4, y, y + (s + 1) * FLOOR / 16, -1.0 - (s + 1) * .27, -1.0 - s * .27, M.panel);
  if (i < 5) block(11.2, 12.4, y + FLOOR - .12, y + FLOOR, -6.5, -5.3, M.panel);
  // elevador
  block(12.9, 14.1, y, y + FLOOR, -3.0, -1.4, M.panel);
  block(12.86, 12.9, y + .02, y + 2.12, -2.65, -1.75, M.steel);
  // painéis do átrio: madeira até 3 m, faixa escura, reboco acima
  for (const [x0, x1] of [[11.07, 11.1], [14.1, 14.13]]) {
    block(x0, x1, y, y + FLOOR, 3.7, 9.4, lobby ? M.panel : M.plaster, { cast: false });
    if (lobby) block(x0 - .01, x1 + .01, 2.9, 3.4, 3.7, 9.4, M.dark, { cast: false });
  }
  // fachada de vidro do hall (oeste), por pavimento
  block(HALL0, HALL1, y, y + FLOOR, 9.41, 9.43, M.glass, { cast: false });
  block(HALL0, HALL1, y + FLOOR - .25, y + FLOOR, 9.38, 9.46, M.dark);
  for (const x of [HALL0 + .04, HX, HALL1 - .04]) block(x - .04, x + .04, lobby && x === HX ? 2.66 : y, y + FLOOR, 9.38, 9.46, M.dark);
  // fundos do hall (leste)
  if (lobby) wall(HALL0, -9.4, HALL1, -9.4, [[11.8, 13.4, 0, 2.5, true]], M.plaster, { h: FLOOR });
  else { const g = new THREE.Group(); g.position.y = y; getP().add(g); setParent(g); wall(HALL0, -9.4, HALL1, -9.4, [[11.9, 13.3, 1.0, 2.4, true]], M.clad, { h: FLOOR }); setParent(getP()); }
  if (lobby) {
    block(12.0, 13.2, 0, 2.6, 9.38, 9.46, M.panel); block(12.0, 13.2, 2.6, 2.66, 9.36, 9.48, M.dark); // porta de entrada em madeira (conceitual)
    sofa(11.6, 6.4, 2.0, Math.PI / 2, M.fabric);
    const rug = mesh(new THREE.CircleGeometry(.9, 32), M.sage, 12.3, .04, 6.6); rug.rotation.x = -Math.PI / 2; rug.scale.set(1.4, 1, .6); rug.castShadow = false;
    block(13.65, 14.05, 0, .42, 4.9, 6.1, M.greenTop); plant(13.85, 7.6, .9);
    block(14.08, 14.1, 1.3, 2.2, 5.0, 5.7, M.fabric2, { cast: false }); block(11.08, 11.1, 1.2, 2.3, 7.6, 8.6, M.fabric2, { cast: false });
  }
}
let curP = null; const getP = () => curP;

// ---------- trepadeiras (fachadas vivas) ----------
function trellis(level, y) {
  const posts = [];
  for (const pos of [1, 2, 3, 4]) {
    const p = POS[pos];
    for (let x = .3; x <= 10.8; x += .55) posts.push([p.px + p.sx * x, p.sz * 11.0]);
    for (let z = .4; z <= 10.8; z += .6) posts.push([p.px + p.sx * -.35, p.sz * z]);
  }
  const R = rng(100 + level);
  const slat = new THREE.InstancedMesh(new THREE.BoxGeometry(.04, FLOOR, .04), M.panel, posts.length);
  const per = 16, leaves = new THREE.InstancedMesh(new THREE.PlaneGeometry(.42, .42), M.vineCard, posts.length * per);
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(), v = new THREE.Vector3(), c = new THREE.Color();
  posts.forEach(([x, z], i) => {
    m.makeTranslation(x, y + FLOOR / 2, z); slat.setMatrixAt(i, m);
    for (let k = 0; k < per; k++) {
      const h = Math.pow(R(), .6) * FLOOR, sc = .6 + R() * .8;
      q.setFromEuler(new THREE.Euler(R() * 3, R() * 3, R() * 3)); s.set(sc, sc, 1); v.set(x + (R() - .5) * .22, y + h, z + (R() - .5) * .22);
      m.compose(v, q, s); leaves.setMatrixAt(i * per + k, m);
      c.setHSL(.2 + R() * .08, .25 + R() * .3, .55 + R() * .35); leaves.setColorAt(i * per + k, c);
    }
  });
  slat.castShadow = leaves.castShadow = true; slat.receiveShadow = leaves.receiveShadow = true;
  return [slat, leaves];
}

// ---------- telhado com mansarda e empenas ----------
function roof() {
  const g = new THREE.Group(); g.name = 'telhado';
  const slate = M.slate.clone(); slate.map = M.slate.map.clone(); slate.map.repeat.set(.45, .45); slate.map.needsUpdate = true;
  const lining = M.ceil.clone(); lining.side = THREE.BackSide; lining.map = M.ceil.map.clone(); lining.map.repeat.set(.55, .55); lining.map.needsUpdate = true;
  const clad = M.clad.clone(); clad.map = M.clad.map.clone(); clad.map.repeat.set(1 / 2.4, 1 / 2.4); clad.map.needsUpdate = true;
  for (const x0 of [0, 14.2]) {
    const pts = [[-.35, TOP - .3], [.3, 18.3], [5.5, 22.2], [10.7, 18.3], [11.35, TOP - .3]];
    const sh = new THREE.Shape(); sh.moveTo(...pts[0]); pts.slice(1).forEach(p => sh.lineTo(...p)); sh.closePath();
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 19.6, bevelEnabled: false });
    const r = new THREE.Mesh(geo, [clad, slate]); r.position.set(x0, 0, -9.8); r.castShadow = r.receiveShadow = true; g.add(r);
    // forro interno do telhado (visto de dentro da cobertura)
    const lin = new THREE.Mesh(geo, lining); lin.position.set(x0 + .25, .02, -9.55); lin.scale.set(.955, .985, .975); lin.receiveShadow = true; g.add(lin);
    // empena: vidro triangular e varanda, frente e fundos
    for (const zf of [9.82, -9.82]) {
      const tri = new THREE.Shape(); tri.moveTo(2.4, TOP + .2); tri.lineTo(8.6, TOP + .2); tri.lineTo(5.5, 20.6); tri.closePath();
      const tg = new THREE.Mesh(new THREE.ShapeGeometry(tri), M.glassDark); tg.position.set(x0, 0, zf); if (zf < 0) { tg.rotation.y = Math.PI; tg.position.x = x0 + 11; } g.add(tg);
      setParent(g);
      block(x0 + 2.4, x0 + 8.6, TOP + .15, TOP + .25, zf - .05, zf + .05, M.dark);
      block(x0 + 5.45, x0 + 5.55, TOP + .2, 20.5, zf - .05, zf + .05, M.dark);
      block(x0 + 2.4, x0 + 8.6, TOP, TOP + 1.05, zf + (zf > 0 ? .3 : -.3) - .01, zf + (zf > 0 ? .3 : -.3) + .01, M.rail, { cast: false });
    }
    for (const [cx, cz] of [[2.6, 7.4], [8.4, 7.4], [2.6, -7.4], [8.4, -7.4], [5.5, 0]]) {
      block(x0 + cx - .35, x0 + cx + .35, 18.5, cz === 0 ? 23.4 : 21.6, cz - .4, cz + .4, M.dark);
      for (const dx of [-.18, .18]) cyl(.09, .09, .5, M.dark, x0 + cx + dx, (cz === 0 ? 23.4 : 21.6) + .25, cz, 8);
    }
  }
  setParent(g);
  block(HALL0, HALL1, TOP - .3, 17.4, -9.6, 9.6, M.dark);
  // forro do átrio na altura informada pela legenda oficial (DIM.HALL_H = 15 m a partir do piso do hall)
  block(HALL0 + .07, HALL1 - .07, DIM.HALL_H - .06, DIM.HALL_H, 3.7, 9.4, M.ceil, { cast: false });
  // lajes superiores das posições sem informação
  block(0, 11, TOP - .3, TOP, -9.6, 0, M.concrete); block(14.2, 25.2, TOP - .3, TOP, -9.6, 9.6, M.concrete);
  return g;
}

// ---------- garagem ----------
function garage(g) {
  setParent(g); const y = -3.1;
  block(-2, 27.2, y - .2, y + .02, -10.4, 10.4, M.stoneDark, { cast: false });
  for (const [a, b, c, d] of [[-2, 27.2, -10.4, -10.2], [-2, 27.2, 10.2, 10.4], [-2, -1.8, -10.4, 10.4]]) block(a, b, y, -.3, c, d, M.terracotta);
  block(27.0, 27.2, y, -.3, -10.4, 3.5, M.terracotta); block(27.0, 27.2, y, -.3, 8.5, 10.4, M.terracotta);
  for (const x of [3.2, 8.6, 16.6, 22]) for (const z of [-5.4, 0, 5.4]) { block(x - .25, x + .25, y, -.3, z - .25, z + .25, M.terracotta); block(x - .26, x + .26, y, y + .6, z - .26, z + .26, M.dark); }
  // núcleo com elevador e forro de ripas
  block(11.0, 12.86, y, -.3, -3.6, -.6, M.panel);
  block(12.86, 14.1, y, -.3, -3.6, -3.0, M.panel); block(12.86, 14.1, y, -.3, -1.4, -.6, M.panel);
  for (let i = 0; i < 26; i++) { const x = 9.6 + i * .24, d = .4 + ((i * 7) % 5) * .12; block(x, x + .06, -.3 - d, -.3, -.8, 3.2, M.panel); }
  for (let i = 0; i < 6; i++) block(10 + i * 1.1, 10.04 + i * 1.1, -.42, -.38, -.6, 3.0, M.led, { cast: false });
  // vagas (layout conceitual)
  const mats = [M.carA, M.carB, M.carC];
  let k = 0;
  for (const x of [1.0, 3.6, 6.2, 16.0, 18.6, 21.2]) for (const z of [-7.4, 7.4]) {
    block(x - 1.25, x - 1.17, y + .02, y + .03, z - 2.6, z + 2.6, M.stripe, { cast: false });
    if ((k++ % 3) !== 2) car(x, z, z > 0 ? Math.PI : 0, mats[k % 3], y + .02);
  }
  // rampa para a rua lateral
  const ramp = mesh(new THREE.BoxGeometry(5.2, .2, 4.6), M.asphalt, 29.4, -2.75, 6.0); ramp.rotation.z = Math.atan2(.7, 5.2);
}

// ---------- entorno ----------
function site(top, base) {
  // terreno elevado do lote e ruas abaixo
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(131.2, 116.2), M.grass); grass.rotation.x = -Math.PI / 2; grass.position.set(-34.4, -.02, -41.9); grass.receiveShadow = true; top.add(grass);
  for (const [x0, x1, z0, z1] of [[-100, 140, 16.2, 120], [31.2, 140, -100, 16.2]]) {
    const low = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), M.grass); low.rotation.x = -Math.PI / 2; low.position.set((x0 + x1) / 2, -2.45, (z0 + z1) / 2); low.receiveShadow = true; base.add(low);
  }
  setParent(base);
  block(-60, 80, -2.44, -2.4, 18.2, 24.2, M.asphalt, { cast: false });
  block(33.2, 39.2, -2.44, -2.4, -60, 18.2, M.asphalt, { cast: false });
  block(-60, 80, -2.4, -2.28, 16.2, 18.2, M.walk, { cast: false }); block(31.2, 33.2, -2.4, -2.28, -60, 18.2, M.walk, { cast: false });
  for (let x = -56; x < 78; x += 6) block(x, x + 3, -2.39, -2.38, 21.1, 21.3, M.stripe, { cast: false });
  // muro de pedra em dois patamares, como nos renders
  block(-4.4, 31.2, -2.4, .5, 15.8, 16.2, M.wallStone); block(30.8, 31.2, -2.4, .5, -15.5, 16.2, M.wallStone);
  block(-4.4, 31.2, -2.4, -.9, 16.2, 17.2, M.wallStone);
  block(31.2, 32.2, -2.4, -.9, -15.5, 3.5, M.wallStone); block(31.2, 32.2, -2.4, -.9, 8.5, 16.2, M.wallStone);
  // hortênsias junto ao muro
  const R = rng(9), spots = [];
  for (let x = -4; x < 31; x += .3) spots.push([x + R() * .2, -.72 + R() * .12, 16.6 + R() * .9], [x + R() * .2, .75 + R() * .06, 15.9 + R() * .3]);
  for (let z = -15; z < 16; z += .3) if (z < 3.5 || z > 8.5) spots.push([31.2 + R() * .9, -.72 + R() * .12, z + R() * .2]);
  block(-4.4, 31.2, -2.4, -.75, 16.5, 17.6, M.hedge); block(31.1, 32.2, -2.4, -.75, -15.5, 3.5, M.hedge); block(31.1, 32.2, -2.4, -.75, 8.5, 16.2, M.hedge); block(-4.4, 31.2, .45, .75, 15.85, 16.25, M.hedge);
  // hortênsias: cada touceira tem três cabeças de flor (florzinhas em textura) e folhas largas em volta
  const heads = spots.length * 3, hy = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.13, 2), M.flower, heads);
  const lv = new THREE.InstancedMesh(new THREE.PlaneGeometry(.42, .42), M.leafCard2, spots.length * 3);
  const m = new THREE.Matrix4(), c = new THREE.Color(), q = new THREE.Quaternion(), e = new THREE.Euler(), sv = new THREE.Vector3(), pv = new THREE.Vector3();
  spots.forEach(([x, y, z], i) => {
    const w = R(), hue = w < .35 ? [.62, .06, .93] : w < .8 ? [.6 + R() * .03, .5 + R() * .15, .72] : [.78 + R() * .04, .42, .76];
    for (let k = 0; k < 3; k++) {
      const s = .75 + R() * .5; pv.set(x + (R() - .5) * .3, y + (R() - .3) * .14, z + (R() - .5) * .22); e.set(R() * 6, R() * 6, R() * 6); q.setFromEuler(e); sv.set(s, s * .85, s);
      m.compose(pv, q, sv); hy.setMatrixAt(i * 3 + k, m); c.setHSL(hue[0], hue[1], hue[2] * (.92 + R() * .1)); hy.setColorAt(i * 3 + k, c);
      e.set(-.9 + R() * .5, R() * 6.3, 0); q.setFromEuler(e); sv.setScalar(.8 + R() * .5); pv.set(x + (R() - .5) * .35, y - .1 - R() * .1, z + (R() - .5) * .3);
      m.compose(pv, q, sv); lv.setMatrixAt(i * 3 + k, m);
    }
  });
  hy.castShadow = true; base.add(hy); base.add(lv);
  // serra ao fundo: colinas suaves com araucárias, que a névoa dissolve
  const hills = new THREE.PlaneGeometry(560, 560, 90, 90); hills.rotateX(-Math.PI / 2);
  const hp = hills.attributes.position, hH = (x, z) => { const r = Math.hypot(x - 12, z), t = Math.min(1, Math.max(0, (r - 95) / 170)); const n = .6 + .4 * Math.sin(x * .021 + 1.3) * Math.cos(z * .017 - .4) + .15 * Math.sin(x * .07) * Math.sin(z * .05); return r < 95 ? -6 : -2.46 + t * t * (3 - 2 * t) * 34 * n; };
  for (let i = 0; i < hp.count; i++) hp.setY(i, hH(hp.getX(i) + 12, hp.getZ(i)));
  hills.computeVertexNormals();
  const hm = new THREE.Mesh(hills, M.grass.clone()); hm.material.color.set('#9fb08a'); hm.position.x = 12; hm.receiveShadow = true; base.add(hm);
  const TR = rng(77);
  for (let i = 0; i < 70; i++) { const a = TR() * Math.PI * 2, r = 115 + TR() * 110, x = 12 + Math.cos(a) * r, z = Math.sin(a) * r; tree(x, z, 1.4 + TR() * .8, TR() < .7 ? 'araucaria' : 'pine', hH(x, z) - .3); }
  // escada de acesso pela Rua Nações Unidas
  for (let s = 0; s < 10; s++) block(11.4, 13.8, -2.4, -2.4 + (s + 1) * .25, 18.0 - s * .26, 18.26 - s * .26, M.stoneDark);
  // vizinhança (casas com telhado de duas águas, como em Gramado)
  const lvl = (x, z) => (x < 31.2 && z < 16.2) ? 0 : -2.4;
  for (const [x, z, w, d] of [[-20, 30, 9, 8], [-4, 32, 8, 9], [14, 33, 10, 8], [32, 34, 8, 8], [48, 12, 8, 10], [50, -10, 9, 8], [-24, -14, 9, 9], [6, -30, 10, 8], [26, -28, 9, 9]]) {
    const y0 = lvl(x, z);
    block(x - w / 2, x + w / 2, y0 - .1, y0 + 3.6, z - d / 2, z + d / 2, M.plaster);
    const sh = new THREE.Shape(); sh.moveTo(-w / 2 - .4, 0); sh.lineTo(0, 3.2); sh.lineTo(w / 2 + .4, 0); sh.closePath();
    const r = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: d + .8, bevelEnabled: false }), M.slate); r.position.set(x, y0 + 3.6, z - d / 2 - .4); r.castShadow = true; base.add(r);
  }
  for (const [x, z, s, k] of [[-10, 8, 1.3, 'araucaria'], [-12, -6, 1.5, 'araucaria'], [40, 0, 1.4, 'araucaria'], [44, 22, 1.2, 'pine'], [-8, 26, 1.3, 'pine'], [24, 44, 1.5, 'araucaria'], [-30, 10, 1.4, 'pine'], [-14, -24, 1.4, 'araucaria'], [16, -24, 1.3, 'pine']]) tree(x, z, s, k, lvl(x, z));
  // jardim (sobre o lote)
  setParent(top);
  for (let i = 2; i < 7; i++) { // os dois primeiros espelhos d'água dariam sob o estar do fogo de chão
    const x = 2 + i * 3.6 + (i > 2 ? 1.5 : 0), z = 13.1 + Math.sin(i * 1.3) * .5;
    const w = mesh(new THREE.CircleGeometry(1.2, 40), M.water, x, .02, z); w.rotation.x = -Math.PI / 2; w.scale.set(1.9, 1, .55); w.castShadow = false;
    const r = mesh(new THREE.RingGeometry(1.2, 1.3, 40), M.stoneDark, x, .045, z); r.rotation.x = -Math.PI / 2; r.scale.set(1.9, 1, .55); r.castShadow = false;
  }
  block(11.6, 13.6, 0, .14, 11.6, 14.6, M.panel);
  for (const [x, z] of [[12.3, 15.2], [12.9, 15.6]]) block(x - .45, x + .45, 0, .05, z - .25, z + .25, M.walk, { cast: false });
  // Estar Fogo de Chão
  cyl(.6, .7, .3, M.pitStone, 3.5, .15, 14.4); const pit = cyl(.42, .42, .05, M.flame, 3.5, .31, 14.4); pit.userData.flame = true;
  for (const a of [.6, 2.1, 3.6, 5.1]) loungeOut(3.5 + Math.sin(a) * 1.75, 14.4 + Math.cos(a) * 1.5, a + Math.PI, top);
  // playground
  block(2.5, 8.5, 0, .03, -15.0, -11.9, M.walk, { cast: false });
  for (const x of [3, 6]) block(x - .07, x + .07, 0, 2.1, -13.47, -13.33, M.panel); block(2.9, 6.1, 2.0, 2.14, -13.47, -13.33, M.panel);
  for (const x of [3.8, 4.5, 5.2]) { block(x - .01, x + .01, .5, 2.0, -13.41, -13.39, M.dark); cyl(.15, .15, .04, M.panel, x, .5, -13.4, 12); }
  block(7.2, 8.4, 0, 1.4, -14.2, -13.0, M.panel); const roofP = mesh(new THREE.ConeGeometry(1.0, .7, 4), M.panel, 7.8, 1.75, -13.6); roofP.rotation.y = Math.PI / 4;
  const slide = mesh(new THREE.CylinderGeometry(.28, .28, 2.2, 14), M.sage, 7.8, .7, -12.2); slide.rotation.x = 1.15;
  // Estar da Magnólia
  tree(22, -13.6, 1.1, 'blossom');
  for (const a of [.3, 1.9, 3.5, 5.1]) loungeOut(22 + Math.sin(a) * 2.2, -13.2 + Math.cos(a) * 1.7, a + Math.PI, top);
  block(19.4, 24.6, 0, .03, -15.2, -11.9, M.walk, { cast: false });
  // pergolado da esquina
  for (const [x, z] of [[27.4, 12.2], [30.2, 12.2], [27.4, 15.2], [30.2, 15.2]]) block(x - .1, x + .1, 0, 2.7, z - .1, z + .1, M.panel);
  for (let i = 0; i < 10; i++) block(27.2, 30.4, 2.7, 2.84, 12.1 + i * .34, 12.16 + i * .34, M.panel);
  block(27.2, 30.4, 2.84, 3.0, 12.0, 15.4, M.vine, { cast: false });
  // balizadores nos caminhos e postes nas calçadas (ilustrativos, acendem à noite)
  for (const [x, z] of [[11.3, 15.3], [13.9, 15.3], [11.3, 10.4], [13.9, 10.4], [1.6, 15.6], [19.4, -11.5], [24.6, -11.5], [2.3, -11.5], [8.7, -11.5], [-1.4, 11.6], [27.8, 11.6]]) {
    cyl(.06, .07, .7, M.dark, x, .35, z, 10); block(x - .07, x + .07, .62, .72, z - .07, z + .07, M.lampGlow);
  }
  setParent(base);
  for (const [x, z] of [[-2, 17.6], [10, 17.6], [22, 17.6], [32.6, 10], [32.6, -2], [32.6, -14]]) {
    cyl(.07, .1, 4.6, M.dark, x, -.1, z, 10); block(x - .25, x + .25, 2.1, 2.3, z - .25, z + .25, M.dark); block(x - .2, x + .2, 2.02, 2.1, z - .2, z + .2, M.lampGlow);
  }
  setParent(top);
  // árvores do jardim
  for (const [x, z, s, k] of [[-2.8, 13.5, 1.0, 'pine'], [-3.2, -12.5, 1.1, 'pine'], [27.5, -13.0, 1.2, 'pine'], [17.5, 14.5, .9, 'round'], [9.5, -14.0, .8, 'round'], [-3.4, 3.5, 1.0, 'pine'], [29.6, -3.0, 1.0, 'round']]) tree(x, z, s, k);
  for (const [x, z] of [[8.6, 15.0], [24.0, 14.9], [15.8, -12.9]]) plant(x, z, 1.5);
}

// ---------- montagem ----------
export async function buildBuilding(scene, progress = () => { }) {
  const floors = [];
  const tick = () => new Promise(r => setTimeout(r, 0));
  for (let i = 0; i < PAVIMENTOS.length; i++) {
    const pv = PAVIMENTOS[i]; progress(`Montando ${pv.nome}…`); await tick();
    const raw = new THREE.Group(), ceilRaw = new THREE.Group(); curP = raw; setParent(raw);
    const extra = [];
    if (pv.id === 'garagem') garage(raw);
    else {
      // laje do pavimento
      if (i === 1) { block(-.2, HALL0, -.3, 0, -9.6, 9.6, M.concrete, { cast: false }); block(HALL1, 25.4, -.3, 0, -9.6, 9.6, M.concrete, { cast: false }); }
      else { block(-.2, HALL0, pv.y - .3, pv.y, -9.6, 9.6, M.concrete); block(HALL1, 25.4, pv.y - .3, pv.y, -9.6, 9.6, M.concrete); }
      hallLevel(i - 1, pv.y); setParent(raw);
      for (const pos of [1, 2, 3, 4]) {
        const u = UNIDADES.find(u => u.piso === pv.id && u.pos === pos);
        const g = unitGroup(raw, pos, pv.y), cg = unitGroup(ceilRaw, pos, pv.y); setParent(g);
        setUnitTag(u ? u.n : null);
        if (!u) buildShell(cg); else if (u.n === 501) buildPenthouse(cg); else buildUnit(u.v, cg);
        setUnitTag(null);
        setParent(raw);
      }
      if (i >= 2) extra.push(...trellis(i, pv.y));
    }
    raw.updateMatrixWorld(true);
    for (const list of Object.values(PLANTS)) for (const p of list) if (!p.p) { p.p = new THREE.Vector3(); p.d.getWorldPosition(p.p); }
    // peças: posição e direção da frente no mundo (as unidades espelhadas invertem o sentido)
    for (const list of Object.values(PROPS)) for (const p of list) if (!p.p) {
      p.p = new THREE.Vector3(); p.d.getWorldPosition(p.p);
      const f = new THREE.Vector3(0, 0, 1).applyMatrix3(new THREE.Matrix3().setFromMatrix4(p.d.matrixWorld)); p.ry = Math.atan2(f.x, f.z);
    }
    const group = mergeGroup(raw, { floor: i }); const ceil = mergeGroup(ceilRaw, { floor: i, ceil: true });
    extra.forEach(o => { o.userData.floor = i; group.add(o); });
    group.name = pv.id; scene.add(group); scene.add(ceil);
    floors.push({ ...pv, index: i, group, ceil });
  }
  progress('Telhado e jardins…'); await tick();
  const roofM = roof(); scene.add(roofM);
  const topRaw = new THREE.Group(), baseRaw = new THREE.Group(); site(topRaw, baseRaw);
  const top = mergeGroup(topRaw, { site: 'top' }), base = mergeGroup(baseRaw, { site: 'base' });
  scene.add(top); scene.add(base);
  return { floors, roof: roofM, top, base };
}

// poltrona de área externa: estrutura de teca, almofadas de tecido náutico e uma almofada solta
function loungeOut(x, z, ry, parent) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g); const o = { parent: g };
  // estrutura vazada: pés, quadro do assento, braços finos e encosto com travessa
  for (const [a, b] of [[-.37, -.35], [.37, -.35], [-.37, .35], [.37, .35]]) box(.05, .56, .05, M.teak, a, .28, b, o);
  box(.79, .05, .75, M.teak, 0, .27, 0, o);
  for (const sx of [-1, 1]) { box(.07, .04, .8, M.teak, sx * .37, .57, 0, o); box(.05, .3, .05, M.teak, sx * .37, .42, .35, o); }
  box(.79, .06, .05, M.teak, 0, .82, -.37, o); for (const sx of [-1, 1]) box(.05, .3, .05, M.teak, sx * .37, .7, -.37, o);
  rbox(.66, .13, .7, M.outFab, 0, .32, .04, { ...o, r: .05 });
  const b = rbox(.66, .44, .14, M.outFab, 0, .58, -.25, { ...o, r: .06 }); b.rotation.x = -.14;
  const p = rbox(.36, .32, .11, (x * 7 + z) % 2 > 1 ? M.pillowA : M.outFab2, .12, .55, -.13, { ...o, r: .05 }); p.rotation.set(-.3, .2, .12);
}
