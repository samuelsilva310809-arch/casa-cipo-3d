// Unidades: Garden (térreo), tipo e cobertura 501.
// Coordenadas locais da posição 1: x 0..11 (oeste→hall), z 0..9.4 (divisa→fachada).
// As posições 2, 3 e 4 são espelhos, como mostram as plantas públicas.
import * as THREE from 'three';
import { M } from './materials.js';
import { box, rbox, block, cyl, mesh, wall, facadeWall, plant, chair, stool, sofa, bed, wardrobe, lounger, roundTable, curtain, curtainZ, setParent, getParent, decor, artwork, downlight, propMark } from './kit.js';

const H = 2.8;

function stair(x0, x1, z0, steps, rise, run, mat, y = 0) {
  for (let i = 0; i < steps; i++) block(x0 + i * run, x0 + (i + 1) * run, y, y + (i + 1) * rise, z0[0], z0[1], mat);
}

function railing(x0, x1, z, y = 0) { block(x0, x1, y, y + 1.05, z - .01, z + .01, M.rail, { cast: false }); }
function railingZ(x, z0, z1, y = 0) { block(x - .01, x + .01, y, y + 1.05, z0, z1, M.rail, { cast: false }); }

// ---------- apartamento Garden e tipo ----------
export function buildUnit(v, ceil) {
  const sw = v.side, g = getParent();
  // pisos
  block(0, 11, 0, .04, 0, 9.4, M.floor, { cast: false });
  block(0, 2.9, 0, .045, 3.1, 6.5, M.tile, { cast: false });
  block(9.6, 11, 0, .045, 0, 2.6, M.tile, { cast: false });
  if (v.terrace === 'garden') {
    block(-sw, 11, -.03, .03, 9.4, 11.7, M.stone, { cast: false });
    block(-sw, 0, -.03, .03, 0, 9.4, M.stone, { cast: false });
    block(-sw, 0, 0, .7, 11.3, 11.7, M.hedge);
  } else {
    block(0, 11, -.3, .04, 9.4, 11.0, M.porch, { cast: false });
    railing(0, 11, 10.98);
    block(-.55, -.02, 0, .5, 0, 11.0, M.concrete); block(-.5, -.07, .5, .85, .1, 10.9, M.hedge);
  }
  // forro (grupo separado para poder esconder ao ver o pavimento de cima)
  setParent(ceil); block(0, 11, H - .06, H, 0, 9.4, M.ceil, { cast: true });
  for (const [x, z] of [[5.3, 5.0], [5.3, 8.6], [7.3, 5.0], [7.3, 8.6], [9.4, 5.0], [9.4, 8.6], [7.6, 1.6], [7.6, 3.6], [2.0, .9], [2.0, 2.3], [1.6, 7.2], [1.6, 8.8]]) downlight(x, z, H);
  setParent(g);
  // paredes
  wall(0, 0, 11, 0);
  wall(11, 0, 11, 9.4, [[2.75, 3.6, 0, 2.2]]);
  facadeWall(0, 9.4, 11, 9.4, [[.5, 3.6, 0, 2.45, true], [4.35, 10.3, 0, 2.5, true]], 1);
  facadeWall(0, 0, 0, 9.4, [[.6, 2.6, .5, 2.3, true], [3.5, 4.3, 1.6, 2.1, true], [5.2, 6.0, 1.6, 2.1, true], [7.0, 9.0, .5, 2.3, true]], -1);
  wall(4.1, 0, 4.1, 9.4, [[3.15, 4.55, 0, 2.3]]);
  block(4.17, 4.19, .05, H - .05, 4.55, 9.35, M.accent, { cast: false });
  block(4.17, 4.19, .05, H - .05, .05, 3.15, M.accent, { cast: false });
  wall(0, 3.1, 4.1, 3.1, [[3.0, 3.9, 0, 2.2]]); wall(0, 6.5, 4.1, 6.5, [[3.0, 3.9, 0, 2.2]]);
  wall(2.9, 3.1, 2.9, 6.5, [[3.4, 4.2, 0, 2.2], [5.4, 6.2, 0, 2.2]]); wall(0, 4.8, 2.9, 4.8);
  wall(9.6, 0, 9.6, 2.6, [[1.6, 2.4, 0, 2.2]]); wall(9.6, 2.6, 11, 2.6);
  box(.9, H, .7, M.panel, 8.95, H / 2, .45);
  // sala
  box(2.9, .012, 3.6, M.rug, 5.9, .045, 6.9, { cast: false });
  if (v.living === 'a' || v.living === 'e') {
    sofa(4.65, 6.85, 3.1, Math.PI / 2, M.fabric);
    if (v.living === 'a') {
      for (const z of [5.15, 8.6]) { const a = new THREE.Group(); a.position.set(6.1, 0, z); a.rotation.y = z < 6 ? 0 : Math.PI; g.add(a); rbox(.8, .42, .78, M.armI, 0, .21, 0, { parent: a, r: .12 }); rbox(.8, .42, .18, M.armI, 0, .55, -.3, { parent: a, r: .08 }); propMark('arm', 6.1, 0, z, z < 6 ? 0 : Math.PI); }
      cyl(.42, .42, .04, M.ctI, 6.25, .4, 6.6); propMark('ctable', 6.25, 0, 6.6); cyl(.06, .06, .38, M.ctI, 6.25, .2, 6.6, 8); cyl(.38, .34, .12, M.panel, 6.55, .3, 7.35, 12);
    } else {
      block(5.1, 6.1, 0, .42, 7.6, 8.4, M.fabric); cyl(.38, .38, .38, M.panel, 6.1, .19, 6.6, 6); box(.78, .4, .75, M.armI, 6.2, .2, 5.0); propMark('lounge', 6.2, 0, 5.0, 0);
    }
  } else if (v.living === 'b') {
    sofa(4.65, 6.85, 3.1, Math.PI / 2, M.fabric);
    for (const z of [5.2, 8.5]) { const s = z < 6 ? -1 : 1; rbox(.78, .4, .76, M.armI, 6.3, .2, z, { r: .16 }); rbox(.78, .42, .2, M.armI, 6.3, .56, z + s * .3, { r: .09 }); propMark('arm', 6.3, 0, z, z < 6 ? 0 : Math.PI); }
    box(.85, .36, .85, M.panel, 6.0, .18, 6.85); cyl(.015, .015, 1.5, M.dark, 4.9, .75, 8.75, 6); cyl(.18, .12, .22, M.lamp, 4.9, 1.55, 8.75);
  } else if (v.living === 'c') {
    sofa(4.65, 6.85, 3.1, Math.PI / 2, M.fabric);
    const o1 = cyl(.5, .5, .06, M.greenTop, 6.0, .36, 6.4); o1.scale.set(.7, 1, 1.2); cyl(.05, .05, .33, M.dark, 6.0, .17, 6.4, 8);
    const o2 = cyl(.45, .45, .05, M.panel, 6.35, .28, 7.3); o2.scale.set(1, 1, .6);
    cyl(.3, .3, .4, M.pouf, 6.4, .2, 5.3, 20); for (const z of [5.1, 8.6]) cyl(.22, .2, .45, M.log, 4.65, .22, z, 10);
  } else { // 'd' sofá bouclé, dois pufes, mesa oval
    sofa(4.65, 6.85, 3.2, Math.PI / 2, M.boucle);
    for (const z of [5.2, 8.5]) cyl(.32, .32, .42, M.boucle, 6.3, .21, z, 20);
    const ov = cyl(.42, .42, .36, M.tan, 6.0, .18, 6.85, 24); ov.scale.set(1, 1, 1.5);
  }
  artwork(4.19, 1.72, 6.85, 1.5, 1.0, 'x', 1, M.art1);
  decor(...({ a: [6.25, .42, 6.6], e: [6.1, .38, 6.6], b: [6.0, .36, 6.85], c: [6.0, .39, 6.4], d: [6.0, .36, 6.85] }[v.living] || [6.0, .36, 6.85]));
  // aparador ripado com tampo de pedra e rodapé recuado
  box(.86, .08, 2.06, M.dark, 8.45, .04, 6.2); box(.96, .79, 2.16, M.panel, 8.45, .475, 6.2);
  for (let i = 0; i < 40; i++) { const z = 5.14 + i * 2.12 / 39; box(.02, .74, .028, M.panel, 7.96, .475, z, { cast: false }); box(.02, .74, .028, M.panel, 8.94, .475, z, { cast: false }); }
  box(1.02, .03, 2.22, M.white, 8.45, .885, 6.2); propMark('vase', 8.4, .9, 5.55, 0);
  plant(8.6, 6.9, .55, 0, .9);
  curtain(4.4, 5.0, 9.28); curtain(9.7, 10.3, 9.28); curtain(.5, 1.1, 9.28); curtain(3.0, 3.6, 9.28); curtainZ(.1, .6, 1.0); curtainZ(.1, 2.2, 2.6); curtainZ(.1, 7.0, 7.4); curtainZ(.1, 8.6, 9.0);
  box(.4, H, 1.9, M.dark, 8.8, H / 2, 8.3);
  const fp = mesh(new THREE.SphereGeometry(.42, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.dark, 7.95, .95, 8.4); fp.rotation.x = Math.PI;
  cyl(.07, .07, 1.85, M.dark, 7.95, 1.88, 8.4, 10);
  const fl = mesh(new THREE.SphereGeometry(.16, 12, 8), M.flame, 7.95, .78, 8.4); fl.scale.y = .7; fl.userData.flame = true; fl.castShadow = false;
  const ring = mesh(new THREE.TorusGeometry(.45, .035, 10, 48), M.ring, 6.1, 2.25, 6.8); ring.rotation.x = Math.PI / 2;
  cyl(.008, .008, .5, M.dark, 6.1, 2.5, 6.8, 4); plant(4.6, 8.95, 1); plant(10.2, 9.0, 1.2);
  // jantar e cozinha
  if (v.dining === 'rect') {
    box(1.0, .05, 2.0, M.panel, 5.45, .75, 2.25); for (const [a, b] of [[5.05, 1.4], [5.85, 1.4], [5.05, 3.1], [5.85, 3.1]]) box(.05, .73, .05, M.dark, a, .37, b);
    for (const z of [1.65, 2.25, 2.85]) { chair(4.75, z, Math.PI / 2); chair(6.15, z, -Math.PI / 2); }
  } else if (v.dining === 'oval8') {
    const ov = cyl(.55, .55, .05, M.panel, 5.45, .75, 2.25, 32); ov.scale.set(1, 1, 1.9); cyl(.1, .2, .72, M.dark, 5.45, .36, 2.25, 12);
    for (const z of [1.55, 2.25, 2.95]) { chair(4.7, z, Math.PI / 2, M.chairLight); chair(6.2, z, -Math.PI / 2, M.chairLight); }
    chair(5.45, 1.0, 0, M.chairLight); chair(5.45, 3.5, Math.PI, M.chairLight);
  } else {
    const ov = cyl(.5, .5, .05, M.white, 5.35, .75, 2.0, 32); ov.scale.set(1, 1, 1.7); cyl(.08, .18, .72, M.dark, 5.35, .36, 2.0, 12);
    box(.55, .42, 2.0, M.fabric2, 4.5, .21, 2.0); box(.15, .45, 2.0, M.fabric2, 4.25, .62, 2.0);
    for (const z of [1.4, 2.0, 2.6]) chair(6.15, z, -Math.PI / 2); chair(5.35, 3.2, Math.PI);
  }
  plant(5.45, 2.25, .45, 0, .775);
  const pd = mesh(new THREE.SphereGeometry(.16, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), M.pend, 5.45, 1.75, 2.25); pd.rotation.x = Math.PI;
  box(1.0, .88, 2.5, M.panel, 7.85, .44, 2.75); rbox(1.06, .05, 2.56, M.white, 7.85, .905, 2.75, { r: .02 });
  for (const z of [1.95, 2.75, 3.55]) stool(7.05, z);
  box(.65, .9, 4.4, M.panel, 10.62, .45, 6.8); box(.7, .04, 4.4, M.white, 10.6, .92, 6.8);
  box(.5, .01, .55, M.dark, 10.6, .945, 7.6); box(.42, .02, .5, M.steel, 10.6, .94, 5.6);
  box(.7, 2.1, .85, M.bronze, 10.6, 1.05, 4.1);
  // lavabo
  box(.5, .8, .9, M.panel, 10.7, .4, .9); box(.55, .04, .9, M.white, 10.68, .82, .9); box(.02, .7, .6, M.mirror, 10.94, 1.45, .9); box(.4, .4, .6, M.white, 10.3, .2, 2.15);
  // suítes e banhos
  bed(2.05, 1.25, 0, M.duv1); box(2.8, .012, 2.2, M.rug, 2.05, .045, 1.6, { cast: false }); wardrobe(3.4, 4.0, .15, 2.2);
  for (const z0 of [3.1, 4.8]) {
    box(1.0, .8, .5, M.panel, 1.7, .4, z0 + .3); box(1.0, .04, .52, M.white, 1.7, .82, z0 + .3);
    box(.8, .6, .02, M.mirror, 1.7, 1.45, z0 + .08); box(.4, .42, .6, M.white, .95, .21, z0 + .4); box(.02, 2.0, 1.0, M.glass, .75, 1.0, z0 + 1.15, { cast: false });
  }
  bed(1.3, 8.0, Math.PI / 2, M.duv2);
  if (v.round) { const rr = mesh(new THREE.CircleGeometry(1.35, 40), M.rugLight, 1.6, .05, 8.0); rr.rotation.x = -Math.PI / 2; rr.castShadow = false; }
  else box(2.2, .012, 2.6, M.rug, 1.6, .045, 8.0, { cast: false });
  wardrobe(3.4, 4.0, 7.1, 9.2); plant(.4, 9.0, .8);
  // área externa
  if (v.terrace === 'garden') {
    if (sw > 3) {
      for (const z of [7.3, 8.2]) lounger(-1.9, z, true);
      roundTable(-1.8, 1.7, 4); plant(-3.2, 9.0, 1.2);
    } else plant(-.9, 6.6, 1.1);
    plant(.4, 11.2, 1.3);
  } else {
    chair(2.2, 10.2, Math.PI, M.chairLight, 0, false); chair(3.0, 10.2, Math.PI, M.chairLight, 0, false); cyl(.25, .25, .5, M.panel, 2.6, .25, 10.5);
    plant(10.4, 10.4, 1.0); plant(5.6, 10.55, .8);
  }
}

// ---------- cobertura 501, duplex ----------
export function buildPenthouse(ceil) {
  const g = getParent(), U = 3.1;
  // nível inferior
  block(0, 11, 0, .04, 0, 6.0, M.floor, { cast: false });
  block(0, 2.6, 0, .045, 0, 2.3, M.tile, { cast: false }); block(9.6, 11, 0, .045, 0, 2.0, M.tile, { cast: false });
  block(0, 11, -.3, .04, 6.0, 11.0, M.porch, { cast: false }); railing(0, 11, 10.98);
  block(-.55, -.02, 0, .5, 0, 11.0, M.concrete); block(-.5, -.07, .5, .85, .1, 10.9, M.hedge);
  wall(0, 0, 11, 0); wall(11, 0, 11, 6.0, [[2.75, 3.6, 0, 2.2]]);
  facadeWall(0, 6.0, 11, 6.0, [[.4, 3.7, 0, 2.45, true], [4.3, 10.6, 0, 2.5, true]], 1);
  facadeWall(0, 0, 0, 6.0, [[2.6, 5.4, .5, 2.3, true]], -1);
  wall(0, 2.3, 4.1, 2.3, [[1.6, 2.4, 0, 2.2]]); wall(2.6, 0, 2.6, 2.3);
  wall(4.1, 2.3, 4.1, 6.0, [[2.5, 3.3, 0, 2.2]]);
  block(4.17, 4.19, .05, H - .05, 3.3, 5.95, M.accent, { cast: false });
  wall(9.6, 0, 9.6, 2.0, [[1.1, 1.9, 0, 2.2]]); wall(9.6, 2.0, 11, 2.0);
  // escada interna (do living ao piso superior)
  stair(3.0, 7.3, [.15, 1.15], 16, U / 16, 4.3 / 16, M.panel);
  block(3.0, 7.3, 0, 1.0, 1.17, 1.2, M.rail, { cast: false });
  // living, jantar, cozinha
  box(2.6, .012, 2.6, M.rug, 5.8, .045, 4.1, { cast: false });
  sofa(4.65, 4.1, 2.6, Math.PI / 2, M.fabric);
  for (const z of [2.75, 5.4]) { rbox(.78, .42, .76, M.boucle, 6.3, .21, z, { r: .14 }); rbox(.78, .4, .18, M.boucle, 6.3, .55, z + (z < 4 ? -.3 : .3), { r: .08 }); }
  const o1 = cyl(.4, .4, .3, M.tan, 5.9, .15, 3.8, 20); o1.scale.set(1, 1, 1.4); decor(5.9, .3, 3.8);
  artwork(4.19, 1.72, 4.6, 1.1, .8, 'x', 1, M.art2); const o2 = cyl(.3, .3, .36, M.panel, 6.3, .18, 4.6, 16); o2.scale.set(1.3, 1, 1);
  cyl(.48, .48, .05, M.white, 6.3, .75, 1.7, 28); cyl(.08, .2, .72, M.dark, 6.3, .36, 1.7, 12);
  for (let i = 0; i < 4; i++) { const a = i * Math.PI / 2 + Math.PI / 4; chair(6.3 + Math.sin(a) * .75, 1.7 + Math.cos(a) * .75, a + Math.PI); }
  box(.9, .88, 2.0, M.panel, 8.3, .44, 2.3); box(.96, .05, 2.06, M.white, 8.3, .905, 2.3); for (const z of [1.6, 2.3, 3.0]) stool(7.55, z);
  box(.65, .9, 3.2, M.panel, 10.62, .45, 4.2); box(.7, .04, 3.2, M.white, 10.6, .92, 4.2); box(.5, .01, .55, M.dark, 10.6, .945, 4.9);
  box(.7, 2.1, .7, M.bronze, 10.6, 1.05, 2.35);
  box(.4, H, 1.2, M.dark, 9.9, H / 2, 5.3);
  const fp = mesh(new THREE.SphereGeometry(.4, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), M.dark, 9.2, .95, 5.3); fp.rotation.x = Math.PI;
  cyl(.07, .07, 1.85, M.dark, 9.2, 1.88, 5.3, 10);
  const fl = mesh(new THREE.SphereGeometry(.15, 12, 8), M.flame, 9.2, .78, 5.3); fl.scale.y = .7; fl.userData.flame = true; fl.castShadow = false;
  const ring = mesh(new THREE.TorusGeometry(.42, .035, 10, 48), M.ring, 5.9, 2.25, 4.1); ring.rotation.x = Math.PI / 2;
  // lavabo e banho
  box(.5, .8, .8, M.panel, 10.7, .4, .8); box(.4, .4, .6, M.white, 10.3, .2, 1.6);
  box(1.0, .8, .5, M.panel, 1.4, .4, .3); box(.4, .42, .6, M.white, .4, .21, 1.6); box(.02, 2.0, 1.0, M.glass, 2.0, 1.0, 1.6, { cast: false });
  // suíte térrea
  bed(1.3, 4.2, Math.PI / 2, M.duv1); wardrobe(3.4, 4.0, 2.5, 4.4); plant(.4, 5.6, .8);
  curtain(4.35, 4.95, 5.88); curtain(10.0, 10.6, 5.88); curtainZ(.1, 2.6, 3.0); curtainZ(.1, 5.0, 5.4);
  // terraço
  lounger(1.2, 7.9, false); lounger(2.1, 7.9, false);
  for (const x of [7.0, 8.0]) { box(.75, .4, .75, M.porch, x, .2, 8.8); box(.75, .35, .15, M.porch, x, .55, 9.15); }
  cyl(.3, .3, .4, M.panel, 7.5, .2, 8.1); plant(10.3, 10.3, 1.1); plant(.5, 10.4, 1.0);
  // forro do nível inferior, com o vazio da escada
  setParent(ceil);
  block(0, 3.0, H - .06, H, 0, 6.0, M.ceil); block(7.3, 11, H - .06, H, 0, 6.0, M.ceil); block(3.0, 7.3, H - .06, H, 1.2, 6.0, M.ceil);
  setParent(g);
  // laje do piso superior
  block(0, 3.0, U - .3, U, 0, 7.4, M.concrete); block(7.3, 11, U - .3, U, 0, 7.4, M.concrete); block(3.0, 7.3, U - .3, U, 1.2, 7.4, M.concrete);
  block(0, 3.0, U, U + .04, 0, 7.4, M.floor, { cast: false }); block(7.3, 11, U, U + .04, 0, 7.4, M.floor, { cast: false }); block(3.0, 7.3, U, U + .04, 1.2, 7.4, M.floor, { cast: false });
  block(0, 11, U - .3, U + .04, 7.4, 9.6, M.porch, { cast: false });
  railing(3.0, 7.3, 1.22, U);
  // nível superior (sob o telhado)
  const h2 = 2.5, w2 = (a, b, c, d, ops = []) => { const gg = getParent(); const grp = new THREE.Group(); grp.position.y = U; gg.add(grp); setParent(grp); wall(a, b, c, d, ops, M.plaster, { h: h2 }); setParent(gg); };
  w2(0.3, 2.6, 3.8, 2.6, [[2.6, 3.4, 0, 2.1]]); w2(3.8, 1.3, 3.8, 7.4, [[2.9, 3.7, 0, 2.1], [5.2, 6.0, 0, 2.1]]);
  w2(3.8, 4.4, 10.6, 4.4, [[6.6, 7.4, 0, 2.1]]); w2(8.2, 4.4, 8.2, 7.4, [[4.6, 5.4, 0, 2.1]]);
  w2(0.3, 4.3, 3.8, 4.3);
  { const grp = new THREE.Group(); grp.position.y = U; g.add(grp); setParent(grp);
    wall(0.3, 7.4, 10.6, 7.4, [[.6, 3.4, 0, 2.3, true], [4.2, 7.8, 0, 2.3, true]], M.plaster, { h: h2 });
    setParent(g); }
  const y2 = U;
  bed(2.0, 1.3, 0, M.duv3, y2); box(2.2, .012, 2.0, M.rug, 2.0, y2 + .045, 1.5, { cast: false });
  box(1.0, .8, .5, M.panel, 1.4, y2 + .4, 3.0); box(.4, .42, .6, M.white, .7, y2 + .21, 3.8);
  box(2.8, .012, 2.2, M.rug, 6.2, y2 + .045, 2.9, { cast: false }); sofa(6.3, 1.9, 2.2, 0, M.fabric2, y2); box(.75, .4, .72, M.boucle, 4.6, y2 + .2, 3.4);
  box(1.4, .05, .6, M.panel, 9.4, y2 + .75, 1.6); chair(9.4, 2.2, Math.PI, M.tan, y2);
  bed(6.0, 5.9, Math.PI / 2, M.duv2, y2); wardrobe(4.0, 4.6, 4.7, 5.5, y2, 2.2);
  box(1.0, .8, .5, M.panel, 9.4, y2 + .4, 4.8); box(.4, .42, .6, M.white, 10.0, y2 + .21, 6.6);
  lounger(1.4, 8.5, true, y2); lounger(1.4, 9.3, true, y2); plant(9.8, 8.6, 1.0, y2);
}

// ---------- unidade não divulgada no nível da cobertura (só a casca) ----------
export function buildShell(ceil) {
  const g = getParent();
  block(0, 11, -.3, .02, 0, 9.4, M.concrete, { cast: false });
  block(0, 11, -.3, .04, 9.4, 11.0, M.porch, { cast: false }); railing(0, 11, 10.98);
  block(-.55, -.02, 0, .5, 0, 11.0, M.concrete); block(-.5, -.07, .5, .85, .1, 10.9, M.hedge);
  wall(0, 0, 11, 0); wall(11, 0, 11, 9.4);
  facadeWall(0, 9.4, 11, 9.4, [[.5, 3.6, 0, 2.45, true], [4.35, 10.3, 0, 2.5, true]], 1);
  facadeWall(0, 0, 0, 9.4, [[.6, 2.6, .5, 2.3, true], [7.0, 9.0, .5, 2.3, true]], -1);
  block(.4, 10.6, .05, 2.6, .4, 9.0, M.ghost, { cast: false });
  setParent(ceil); block(0, 11, H - .06, H, 0, 9.4, M.ceil); setParent(g);
}
