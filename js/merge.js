// Funde as peças estáticas de um grupo por material: de milhares de objetos para algumas dezenas.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

function flipWinding(g) {
  for (const name of ['position', 'normal', 'uv']) {
    const a = g.attributes[name]; if (!a) continue; const s = a.itemSize, arr = a.array;
    for (let i = 0; i < a.count; i += 3) for (let k = 0; k < s; k++) { const p = (i + 1) * s + k, q = (i + 2) * s + k; const t = arr[p]; arr[p] = arr[q]; arr[q] = t; }
  }
}

export function mergeGroup(group, tag = {}) {
  group.updateMatrixWorld(true);
  const inv = new THREE.Matrix4().copy(group.matrixWorld).invert();
  const buckets = new Map(), keep = [];
  group.traverse(o => {
    if (!o.isMesh) return;
    if (o.userData.flame || o.isInstancedMesh) { keep.push(o); return; }
    const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld);
    let g = o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone();
    for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k);
    if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
    g.clearGroups(); g.applyMatrix4(m); if (m.determinant() < 0) flipWinding(g);
    const key = o.material.uuid + (o.castShadow ? '+' : '-');
    if (!buckets.has(key)) buckets.set(key, { mat: o.material, cast: o.castShadow, list: [] });
    buckets.get(key).list.push(g);
  });
  const out = new THREE.Group(); out.name = group.name; out.position.copy(group.position); out.rotation.copy(group.rotation); out.scale.copy(group.scale);
  for (const { mat, cast, list } of buckets.values()) {
    const geo = mergeGeometries(list, false); list.forEach(g => g.dispose());
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = cast; mesh.receiveShadow = true; Object.assign(mesh.userData, tag);
    out.add(mesh);
  }
  for (const o of keep) { o.updateMatrixWorld(true); const m = new THREE.Matrix4().multiplyMatrices(inv, o.matrixWorld); o.removeFromParent(); m.decompose(o.position, o.quaternion, o.scale); Object.assign(o.userData, tag); out.add(o); }
  return out;
}
