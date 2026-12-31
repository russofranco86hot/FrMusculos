// Figura 3D: malla con esqueleto, músculos resaltados y cinemática inversa.
import * as T from '../lib/three.module.min.js';

export const MUSCULOS = {
  pecho: { n: 'Pecho', r: ['chest'] },
  delt_ant: { n: 'Hombro frontal', r: ['delt_f'] },
  delt_lat: { n: 'Hombro lateral', r: ['delt_s'] },
  delt_post: { n: 'Hombro posterior', r: ['delt_r'] },
  biceps: { n: 'Bíceps', r: ['biceps'] },
  triceps: { n: 'Tríceps', r: ['triceps', 'triceps2'] },
  antebrazo: { n: 'Antebrazos', r: ['farm_a', 'farm_b'] },
  trapecio: { n: 'Trapecio', r: ['traps_f', 'traps_u', 'traps_l'] },
  espalda_alta: { n: 'Espalda alta', r: ['upback'] },
  dorsal: { n: 'Dorsales', r: ['lats'] },
  lumbar: { n: 'Zona lumbar', r: ['lowback'] },
  abdomen: { n: 'Abdomen', r: ['abs0', 'abs1', 'abs2', 'abs3'] },
  oblicuos: { n: 'Oblicuos', r: ['obl', 'serratus'] },
  gluteos: { n: 'Glúteos', r: ['glute'] },
  abductores: { n: 'Abductores', r: ['abduct'] },
  aductores: { n: 'Aductores', r: ['adduct'] },
  cuadriceps: { n: 'Cuádriceps', r: ['quad_rf', 'quad_vl', 'quad_vm'] },
  isquios: { n: 'Isquiotibiales', r: ['ham_l', 'ham_m'] },
  gemelos: { n: 'Gemelos', r: ['calf_l', 'calf_m', 'soleus'] },
  tibial: { n: 'Tibial', r: ['shin'] },
  cuello: { n: 'Cuello', r: ['neck'] },
};

const V = (a = 0, b = 0, c = 0) => (Array.isArray(a) ? new T.Vector3(a[0], a[1], a[2]) : new T.Vector3(a, b, c));
const RAD = Math.PI / 180;
const eul = (e) => new T.Quaternion().setFromEuler(new T.Euler((e[0] || 0) * RAD, (e[1] || 0) * RAD, (e[2] || 0) * RAD, 'YXZ'));
const base = (d, h) => { // base ortonormal: dirección + eje
  const x = d.clone().normalize();
  const y = h.clone().addScaledVector(x, -h.dot(x)).normalize();
  return new T.Matrix4().makeBasis(x, y, x.clone().cross(y));
};
const qDe = (rest, pose) => new T.Quaternion().setFromRotationMatrix(pose.clone().multiply(rest.clone().transpose()));

/** aspecto de cada figura: colores lineales de la ropa, luz de contorno y material de entrenamiento */
const LOOK = {
  m: { ropa: 'ropa_m.png', piel: [0.46, 0.27, 0.175], tela: [0.030, 0.036, 0.055], acento: [0.045, 0.13, 0.85], zapato: [0.03, 0.075, 0.42], detalle: [0.75, 0.77, 0.80], pie: 1, labio: [0.40, 0.17, 0.12], relieve: 1.5, surco: 0.5, borde: 0x4d7dff, mat: [0x2b5bff, 0x2f7bff, 0x24386e, 0x2c4a9e] },
  f: { ropa: 'ropa_f.png', piel: [0.52, 0.30, 0.20], tela: [0.055, 0.026, 0.046], acento: [0.80, 0.075, 0.26], zapato: [0.66, 0.08, 0.24], detalle: [0.80, 0.77, 0.79], pie: 0.91, labio: [0.52, 0.13, 0.13], relieve: 1.0, surco: 0.64, borde: 0xff5fa8, mat: [0xff4d94, 0xff5a9e, 0x7a2850, 0xa8386f] },
};
let base3d = null; const porSexo = {};
/** malla, texturas y esqueleto; las dos figuras comparten topología, músculos y poses */
export function cargarRecursos(sexo = 'm') {
  const u = (f) => new URL('../model/' + f, import.meta.url).href;
  const tex = (f) => new T.TextureLoader().loadAsync(u(f)), bin = (f) => fetch(u(f)).then((r) => r.arrayBuffer());
  const leer = (attrs, b, A = {}) => { const tipo = { f4: Float32Array, i2: Int16Array, u2: Uint16Array, u1: Uint8Array }; for (const [k, [t, o, n]] of Object.entries(attrs)) A[k] = new tipo[t](b, o, n); return A; };
  base3d ??= (async () => {
    const [info, b, ids, det] = await Promise.all([fetch(u('body.json')).then((r) => r.json()), bin('body.bin'), tex('regiones.png'), tex('detalle.png')]);
    ids.magFilter = ids.minFilter = T.NearestFilter; ids.generateMipmaps = false; det.anisotropy = 4;
    return { info, A: leer(info.attrs, b), ids, det };
  })();
  return (porSexo[sexo] ??= (async () => {
    const [B, ropa, f] = await Promise.all([base3d, tex(LOOK[sexo].ropa), sexo === 'f' ? bin('body_f.bin') : null]); ropa.anisotropy = 4;
    const o = { ...B, ropa, sexo }; if (f) { o.info = { ...B.info, bones: B.info.bonesF }; o.A = leer(B.info.attrsF, f, { ...B.A }); }
    return o;
  })());
}

/* ---------- poses ---------- */
const PIE = { p: [0.12, 0.072, 0], r: [0, 8, 0], k: [0.25, 0, 1], b: 0 };
const MANO = { m: 's', p: [0.06, -0.52, 0.03], el: [0.3, 0, -1], pm: [-1, 0, 0.15], hd: null, g: 0.35 };
const DEF = { h: [0, 0.94, 0], hr: [0, 0, 0], sp: [0, 0, 0], ch: null, nk: [0, 0, 0], sh: 0 };
const mx = (a) => (a ? [-a[0], a[1], a[2]] : a);
const mr = (a) => (a ? [a[0], -(a[1] || 0), -(a[2] || 0)] : a);
const espMano = (a) => ({ ...a, u: mx(a.u), v: mx(a.v), p: mx(a.p), el: mx(a.el), pm: mx(a.pm), hd: mx(a.hd) });
const espPie = (a) => ({ ...a, u: mx(a.u), v: mx(a.v), p: mx(a.p), r: mr(a.r), k: mx(a.k) });
export function normalizar(p) {
  const o = { ...DEF, ...p };
  o.ch = o.ch || o.sp;
  const L = { ...MANO, ...p.a, ...p.aL }, Rl = { ...MANO, ...p.a };
  o.L = L; o.R = { ...espMano(Rl), ...p.aR };
  o.fL = { ...PIE, ...p.f, ...p.fL }; o.fR = { ...espPie({ ...PIE, ...p.f }), ...p.fR };
  for (const k of ['a', 'aL', 'aR', 'f']) delete o[k];
  return o;
}
export function espejo(o) {
  return { ...o, h: mx(o.h), hr: mr(o.hr), sp: mr(o.sp), ch: mr(o.ch), nk: mr(o.nk), L: espMano(o.R), R: espMano(o.L), fL: espPie(o.fR), fR: espPie(o.fL) };
}
const mez = (a, b, t) => {
  if (typeof a === 'number') return a + ((b ?? a) - a) * t;
  if (Array.isArray(a)) return Array.isArray(b) ? a.map((v, i) => v + ((b[i] ?? v) - v) * t) : (t < 0.5 ? a : b);
  if (a && typeof a === 'object') { const o = {}; for (const k in a) o[k] = mez(a[k], b?.[k], t); return o; }
  return t < 0.5 ? a : b;
};
const suave = (t) => t * t * (3 - 2 * t);

/** Convierte la animación de un ejercicio en [pose, segundos hasta la siguiente][] */
export function secuencia(an) {
  const ks = an.k.map(normalizar);
  let out;
  const d = an.t || [1.3, 0.25, 1.1, 0.25];
  if (an.alt) {
    const [A, B] = ks, eA = espejo(A);
    out = [[A, d[0]], [B, d[1]], [B, d[2]], [eA, d[0]], [espejo(B), d[1]], [espejo(B), d[2]]];
  } else if (an.seq) out = ks.map((k, i) => [k, Array.isArray(d) && d.length === ks.length ? d[i] : 0.5]);
  else if (ks.length === 1) out = [[ks[0], 2]];
  else out = [[ks[0], d[0]], [ks[1], d[1]], [ks[1], d[2]], [ks[0], d[3]]];
  return out;
}

/* ---------- zapatillas ---------- */
const PERFIL = { // a lo largo del pie izquierdo: borde interior, borde exterior y altura del empeine
  u: [-0.073, -0.066, -0.045, -0.015, 0.02, 0.05, 0.075, 0.105, 0.14, 0.17, 0.193, 0.207, 0.213],
  i: [0.004, -0.014, -0.028, -0.034, -0.033, -0.030, -0.029, -0.029, -0.027, -0.023, -0.013, 0.000, 0.012],
  o: [0.014, 0.029, 0.041, 0.049, 0.060, 0.070, 0.077, 0.082, 0.081, 0.075, 0.063, 0.048, 0.034],
  h: [0.066, 0.084, 0.094, 0.099, 0.101, 0.096, 0.083, 0.069, 0.060, 0.054, 0.047, 0.040, 0.032],
};
const interp = (X, Y, x) => { let k = 0; while (k < X.length - 2 && x > X[k + 1]) k++; const t = Math.max(0, Math.min(1, (x - X[k]) / (X[k + 1] - X[k]))); return Y[k] + (Y[k + 1] - Y[k]) * t; };
function zapatilla(foot, toe, g, iF, iT, K) {
  const e = K.pie, d = toe.clone().sub(foot).setY(0), lT = d.length(); d.normalize(); const lat = V(d.z, 0, -d.x).multiplyScalar(g);
  const pos = [], col = [], id = [], pt = (u, l, y) => foot.clone().setY(0).addScaledVector(d, u * e).addScaledVector(lat, l * e).add(V(0, y * e, 0));
  const pon = (v, c) => { pos.push(v.x, v.y, v.z); col.push(...c); return pos.length / 3 - 1; };
  const tira = (a, b, n) => { for (let k = 0; k < n - 1; k++) id.push(a + k, a + k + 1, b + k, b + k, a + k + 1, b + k + 1); };
  const U = Array.from({ length: 27 }, (_, k) => { const t = k / 26; return -0.073 + 0.286 * (0.5 - 0.5 * Math.cos(Math.PI * t)) * 0.55 + 0.286 * t * 0.45; });
  // empeine
  const nC = 19; let ant = -1;
  for (const u of U) {
    const a = interp(PERFIL.u, PERFIL.i, u), b = interp(PERFIL.u, PERFIL.o, u), h = interp(PERFIL.u, PERFIL.h, u), ini = pos.length / 3;
    for (let k = 0; k < nC; k++) {
      const q = (k / (nC - 1)) * Math.PI, c = Math.cos(q), n = Math.sin(q), l = (a + b) / 2 - ((b - a) / 2) * Math.sign(c) * Math.abs(c) ** 0.7, y = 0.02 + (h - 0.02) * n ** 0.62;
const punta = u > 0.178 && y < 0.046, talon = u < -0.05 && y > 0.05;
      pon(pt(u, l, y), talon ? K.detalle : punta ? K.zapato.map((x) => x * 0.6) : K.zapato);
    }
    if (ant >= 0) tira(ant, ini, nC); ant = ini;
  }
  // suela: contorno del pie en cuatro anillos
  const cont = [...U.map((u) => [u, interp(PERFIL.u, PERFIL.o, u)]), ...[...U].reverse().map((u) => [u, interp(PERFIL.u, PERFIL.i, u)])], N = cont.length, cu = 0.07, cl = 0.024;
  let prev = -1; const bl = [0.74, 0.75, 0.78], go = K.zapato;
  for (const [y, f, c] of [[0, -0.003, go], [0.005, 0.003, go], [0.0052, 0.0032, bl], [0.024, 0.0045, bl], [0.029, 0.001, bl], [0.029, -0.012, bl]]) {
    const ini = pos.length / 3; for (let k = 0; k <= N; k++) { const [u, l] = cont[k % N], du = u - cu, dl = l - cl, n = Math.hypot(du, dl); pon(pt(u + (du / n) * f, l + (dl / n) * f, y), c); }
    if (prev >= 0) tira(prev, ini, N + 1); else { const c0 = pon(pt(cu, cl, 0), go); for (let k = 0; k < N; k++) id.push(c0, ini + k, ini + k + 1); } prev = ini;
  }
  const une = (geo, c) => { const n = pos.length / 3, q = geo.attributes.position; for (let k = 0; k < q.count; k++) pon(pt(q.getX(k), q.getY(k), q.getZ(k)), c); for (const x of geo.index.array) id.push(n + x); };
  // cuello acolchado y cordones
  const cue = new T.TorusGeometry(1, 0.2, 10, 30); { const q = cue.attributes.position; for (let k = 0; k < q.count; k++) q.setXYZ(k, q.getX(k) * 0.047 + 0.001, q.getY(k) * 0.034 + 0.006, 0.0985 + q.getZ(k) * 0.05 + q.getX(k) * -0.006); } une(cue, K.zapato.map((x) => x * 0.45));
  for (const u of [0.056, 0.07, 0.084, 0.098]) { const h = interp(PERFIL.u, PERFIL.h, u); une(new T.TubeGeometry(new T.CatmullRomCurve3([V(u + 0.004, 0.002, h - 0.009), V(u, 0.014, h + 0.001), V(u, 0.032, h + 0.0005), V(u + 0.004, 0.047, h - 0.012)]), 10, 0.0032, 6), bl); }
  const G = new T.BufferGeometry(), n = pos.length / 3, si = new Uint8Array(n * 4), sw = new Float32Array(n * 4);
  for (let k = 0; k < n; k++) { const u = (pos[k * 3] - foot.x) * d.x + (pos[k * 3 + 2] - foot.z) * d.z, t = suave(Math.max(0, Math.min(1, (u - lT + 0.03) / 0.05))); si[k * 4] = iF; si[k * 4 + 1] = iT; sw[k * 4] = 1 - t; sw[k * 4 + 1] = t; }
  G.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); G.setAttribute('color', new T.Float32BufferAttribute(col, 3)); G.setAttribute('skinIndex', new T.BufferAttribute(si, 4)); G.setAttribute('skinWeight', new T.BufferAttribute(sw, 4)); G.setIndex(id); G.computeVertexNormals(); return G;
}

/* ---------- figura ---------- */
export class Figura {
  constructor(r) {
    const { info, A } = r, K = LOOK[r.sexo || 'm'], col3 = (c) => ({ value: new T.Vector3(...c) }); this.sexo = r.sexo;
    this.info = info; this.i = {}; this.rest = [];
    info.bones.forEach(([n, , x, y, z], k) => { this.i[n] = k; this.rest.push(V(x, y, z)); });
    this.par = info.bones.map((b) => b[1]);
    const geo = (sel) => {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.BufferAttribute(A.position, 3));
      g.setAttribute('normal', new T.BufferAttribute(A.normal, 3, true));
      g.setAttribute('uv', new T.BufferAttribute(A.uv, 2, true));
      g.setAttribute('skinIndex', new T.BufferAttribute(A.skinIndex, 4));
      g.setAttribute('skinWeight', new T.BufferAttribute(A.skinWeight, 4, true));
      const id = []; for (let k = 0; k < A.index.length; k += 3) if (A.part[A.index[k]] === sel) id.push(A.index[k], A.index[k + 1], A.index[k + 2]);
      g.setIndex(id); return g;
    };
    // ojos: iris oscuro por color de vértice
    const ge = geo(1), n = A.position.length / 3, col = new Float32Array(n * 3).fill(0.85);
    for (const s of [1, -1]) {
      let zm = -9, cx = 0, cy = 0, c = 0;
      for (let k = 0; k < n; k++) if (A.part[k] === 1 && A.position[k * 3] * s > 0) { zm = Math.max(zm, A.position[k * 3 + 2]); cx += A.position[k * 3]; cy += A.position[k * 3 + 1]; c++; }
      cx /= c; cy /= c;
      for (let k = 0; k < n; k++) if (A.part[k] === 1 && A.position[k * 3] * s > 0 && Math.hypot(A.position[k * 3] - cx, A.position[k * 3 + 1] - cy) < 0.0062 && A.position[k * 3 + 2] > zm - 0.006) col.set([0.05, 0.035, 0.03], k * 3);
    }
    ge.setAttribute('color', new T.BufferAttribute(col, 3));

    this.pal = new Uint8Array(64 * 4); this.palTex = new T.DataTexture(this.pal, 64, 1); this.palTex.needsUpdate = true;
    this.pulso = { value: 1 };
    const mat = new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0, bumpMap: r.det, bumpScale: K.relieve });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uIds: { value: r.ids }, uPal: { value: this.palTex }, uPulso: this.pulso, uRopa: { value: r.ropa }, uPiel: col3(K.piel), uTela: col3(K.tela), uAcento: col3(K.acento), uLabio: col3(K.labio), uSurco: { value: K.surco } });
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uIds, uPal, uRopa; uniform float uPulso, uSurco; uniform vec3 uPiel, uTela, uAcento, uLabio; float brillo;
          vec4 reg(vec2 u){ vec4 c=texture2D(uPal, vec2((floor(texture2D(uIds,u).r*255.+.5)+.5)/64., .5)); return vec4(pow(c.rgb,vec3(2.2)),c.a); }`)
        .replace('#include <map_fragment>', `
          vec2 fx=dFdx(vBumpMapUv)*.33, fy=dFdy(vBumpMapUv)*.33; vec2 u0=vBumpMapUv;
          vec4 hl=(reg(u0)+reg(u0+fx+fy)+reg(u0+fx-fy)+reg(u0-fx+fy)+reg(u0-fx-fy))*.2;
          vec3 dt=texture2D(bumpMap,u0).rgb, rp=texture2D(uRopa,u0).rgb; rp=smoothstep(.25,.75,rp); if(rp.b>.5) discard;
          float pelo=step(.9,hl.b*step(hl.a,.02)*step(hl.r,.02)), vestido=rp.r;
          vec3 c=mix(uPiel,uLabio,dt.b*.75); c=mix(c,vec3(.035,.022,.016),dt.g);
          float hebra=sin(vBumpMapUv.x*820.+sin(vBumpMapUv.y*240.)*1.5)*.5+.5;
          c=mix(c,mix(vec3(.016,.012,.010),vec3(.040,.027,.020),hebra),pelo);
          c=mix(c,uTela,rp.r); c=mix(c,uAcento,rp.r*rp.g);
          float on=hl.a*(.86+.14*uPulso);
          c=mix(c,hl.rgb,on);
          c*=mix(uSurco,1.04,mix(dt.r,1.,max(pelo,vestido*(1.-hl.a*.8))));
          brillo=mix(.60,.86,rp.r); brillo=mix(brillo,.44,pelo); brillo=mix(brillo,.42,dt.b);
          diffuseColor.rgb=c; float encendido=on*dt.r;`)
        .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=brillo;')
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=hl.rgb*encendido*.22*uPulso;');
    };
    this.obj = new T.Group();
    this.bones = this.rest.map(() => new T.Bone());
    this.bones.forEach((b) => this.obj.add(b));
    this.skel = new T.Skeleton(this.bones, this.rest.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    this.meshes = [new T.SkinnedMesh(geo(0), mat), new T.SkinnedMesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.2 }))];
    const mz = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: T.DoubleSide });
    for (const s of ['L', 'R']) this.meshes.push(new T.SkinnedMesh(zapatilla(this.rest[this.i['foot' + s]], this.rest[this.i['toe' + s]], s === 'L' ? 1 : -1, this.i['foot' + s], this.i['toe' + s], K), mz));
    for (const m of this.meshes) { m.bind(this.skel, new T.Matrix4()); m.frustumCulled = false; m.castShadow = true; this.obj.add(m); }
    this.meshes[0].receiveShadow = true;
    this.Q = this.rest.map(() => new T.Quaternion()); this.P = this.rest.map((p) => p.clone());
    if (r.sexo === 'f') this._coleta(K);
    this._reposo();
    this.resaltar({});
  }

  /** coleta: tubo que cuelga por gravedad y rodea la cabeza */
  _coleta(K) {
    const N = 14, C = 12, g = new T.BufferGeometry(), id = [];
    g.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * C * 3), 3));
    for (let a = 0; a < N; a++) for (let b = 0; b < C; b++) { const p = a * C + b, q = a * C + ((b + 1) % C); id.push(p, q, p + C, q, q + C, p + C); }
    g.setIndex(id);
    const m = new T.Mesh(g, new T.MeshStandardMaterial({ color: 0x35281f, roughness: 0.42, side: T.DoubleSide })); m.castShadow = true; m.frustumCulled = false;
    const goma = new T.Mesh(new T.TorusGeometry(0.0165, 0.0065, 10, 24), new T.MeshStandardMaterial({ color: new T.Color(...K.acento), roughness: 0.6 }));
    this.obj.add(m, goma); this.cola = { N, C, m, goma };
  }
  _peinar() {
    const { N, C, m, goma } = this.cola, k = this.i.head, q = this.Q[k], O = this.P[k];
    const loc = (x, y, z) => V(x, y, z).applyQuaternion(q), cen = loc(0, 0.062, 0.018).add(O);
    let p = loc(0, 0.093, -0.082).add(O), d = loc(0, 0.42, -1).normalize(); const atras = loc(0, 0, -1), piso = atras.y < -0.45 ? p.y - 0.022 : 0.03, w = V(0, -1, 0).addScaledVector(loc(0, 1, 0), 0.25).addScaledVector(loc(1, 0, 0), Math.max(0, atras.y) * 0.8).normalize(), rig = 0.24 + 0.2 * Math.max(0, atras.y);
    goma.position.copy(p); goma.quaternion.setFromUnitVectors(V(0, 0, 1), d);
    const pos = m.geometry.attributes.position, L = 0.25 / N; let lado = loc(1, 0, 0);
    for (let a = 0; a <= N; a++) {
      const t = a / N, R = 0.0125 + 0.021 * Math.sin(Math.min(1, t * 2.6) * Math.PI * 0.5) * (1 - t ** 2.4) - 0.009 * t;
      lado.addScaledVector(d, -lado.dot(d)).normalize(); const e = d.clone().cross(lado);
      for (let b = 0; b < C; b++) { const u = (b / C) * Math.PI * 2, f = R * (1 + 0.07 * Math.sin(b * 3 + a)), v = p.clone().addScaledVector(lado, Math.cos(u) * f).addScaledVector(e, Math.sin(u) * f * 0.8); pos.setXYZ(a * C + b, v.x, v.y, v.z); }
      const n = d.clone().lerp(w, rig).normalize(), s = p.clone().addScaledVector(n, L), r = s.clone().sub(cen), min = 0.128;
      if (r.length() < min) s.copy(cen).addScaledVector(r.normalize(), min);
      const nu = r.copy(s).sub(this.P[this.i.neck]), ej = O.clone().sub(this.P[this.i.neck]).normalize(), al = nu.dot(ej); // nuca
      if (al > -0.12 && al < 0.12) { const fu = nu.addScaledVector(ej, -al); if (fu.length() < 0.092) s.addScaledVector(fu.clone().normalize(), 0.092 - fu.length()); }
      if (s.y < piso) s.y = piso;
      d = s.clone().sub(p).normalize(); p = s;
    }
    pos.needsUpdate = true; m.geometry.computeVertexNormals();
  }

  _reposo() {
    const R = (n) => this.rest[this.i[n]]; this.lado = {};
    for (const s of ['L', 'R']) {
      const g = s === 'L' ? 1 : -1;
      const u = R('farm' + s).clone().sub(R('uarm' + s)), f = R('hand' + s).clone().sub(R('farm' + s));
      const h = u.clone().cross(f);
      const hd = R('f31' + s).clone().sub(R('hand' + s)).normalize();
      const ip = R('f51' + s).clone().sub(R('f21' + s));
      const pn = ip.clone().cross(hd).multiplyScalar(g); pn.addScaledVector(hd, -pn.dot(hd)).normalize();
      const th = R('shin' + s).clone().sub(R('thigh' + s)), sh = R('foot' + s).clone().sub(R('shin' + s));
      const eje = th.clone().add(sh).cross(V(g * 0.22, 0, 1).negate());
      const muslo = V(0, 0, 0);
      this.lado[s] = {
        lu: u.length(), lf: f.length(), bu: base(u, h), bf: base(f, h), hd, pn, bh: base(hd, pn),
        lt: th.length(), ls: sh.length(), bt: base(th, eje), bs: base(sh, eje), muslo,
        toe: R('toe' + s).clone().sub(R('foot' + s)),
      };
    }
  }

  /** mapa: {musculo: intensidad 0..1 | [r,g,b,a]} */
  resaltar(mapa, col) {
    const reg = this.info.regions, P = this.pal; P.fill(0);
    P[reg.indexOf('hair') * 4 + 2] = 255;
    for (const [m, v] of Object.entries(mapa)) {
      const M = MUSCULOS[m]; if (!M || !v) continue;
      const c = Array.isArray(v) ? v : col ? col(v) : v >= 0.9 ? [235, 38, 24, 255] : v >= 0.5 ? [246, 128, 18, 225] : [250, 186, 60, 150];
      for (const r of M.r) P.set(c, reg.indexOf(r) * 4);
    }
    this.palTex.needsUpdate = true;
  }

  fk(n) {
    const k = this.i[n], p = this.par[k];
    this.P[k].copy(this.rest[k]).sub(this.rest[p]).applyQuaternion(this.Q[p]).add(this.P[p]); return k;
  }

  posar(o) {
    const { Q, P, i, rest } = this; this.pose = o;
    P[i.hips].fromArray(o.h); Q[i.hips].copy(eul(o.hr));
    for (const [n, p, e] of [['spine', 'hips', o.sp], ['chest', 'spine', o.ch], ['neck', 'chest', o.nk.map((v) => v / 2)], ['head', 'neck', o.nk.map((v) => v / 2)]]) {
      const k = this.fk(n); Q[k].copy(Q[i[p]]).multiply(eul(e));
    }
    const qc = Q[i.chest];
    for (const s of ['L', 'R']) this._brazo(s, o[s], o, qc);
    for (const s of ['L', 'R']) this._pierna(s, s === 'L' ? o.fL : o.fR);
    this.bones.forEach((b, k) => { b.position.copy(P[k]); b.quaternion.copy(Q[k]); });
    if (this.cola) this._peinar();
    return rest;
  }

  _brazo(s, a, o, qc) {
    const { Q, P, i } = this, L = this.lado[s], g = s === 'L' ? 1 : -1;
    const kc = this.fk('clav' + s);
    const ejes = (v) => (a.m === 'c' ? V(v).applyQuaternion(qc) : V(v));
    const dir = (v) => ejes(v).normalize();
    const objetivo = (S) => (a.u ? dir(a.u).multiplyScalar(L.lu).addScaledVector(dir(a.v), L.lf).add(S) : a.m === 'w' ? V(a.p) : ejes(a.p).add(S));
    Q[kc].copy(qc); this.fk('uarm' + s);
    // elevación automática de la escápula
    const d0 = objetivo(P[i['uarm' + s]]).sub(P[i['uarm' + s]]).applyQuaternion(qc.clone().invert());
    const el = Math.atan2(d0.y, Math.hypot(d0.x, d0.z)) / RAD, fw = d0.z / (d0.length() || 1), ln = Math.min(1, d0.length() / 0.5);
    const up = Math.max(0, (el + 25) * 0.24) * ln + (o.sh || 0);
    Q[kc].copy(qc).multiply(eul([0, -g * Math.max(-10, Math.min(16, fw * 14 * ln)), g * up]));
    const ku = this.fk('uarm' + s), S = P[ku], W = objetivo(S);
    const d = W.clone().sub(S); let D = d.length(); const mxD = (L.lu + L.lf) * 0.9985;
    d.normalize(); D = Math.min(Math.max(D, 0.13), mxD);
    const pole = ejes(a.el); pole.addScaledVector(d, -pole.dot(d)).normalize();
    const x = (L.lu ** 2 - L.lf ** 2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L.lu ** 2 - x * x));
    let E = S.clone().addScaledVector(d, x).addScaledVector(pole, y), H = S.clone().addScaledVector(d, D);
    const hinge = d.clone().cross(pole.clone().negate());
    if (a.u) { // modo directo: brazo y antebrazo por dirección
      const uu = dir(a.u), vv = dir(a.v); E = S.clone().addScaledVector(uu, L.lu); H = E.clone().addScaledVector(vv, L.lf);
      hinge.multiplyScalar(0.12).add(uu.cross(vv)).normalize();
    }
    const u = E.clone().sub(S), f = H.clone().sub(E);
    Q[ku].copy(qDe(L.bu, base(u, hinge)));
    const kf = i['farm' + s]; P[kf].copy(E); Q[kf].copy(qDe(L.bf, base(f, hinge)));
    const hd = a.hd ? ejes(a.hd) : f.clone(), kh = i['hand' + s];
    Q[kh].copy(qDe(L.bh, base(hd, ejes(a.pm))));
    // la mitad del giro de muñeca va al antebrazo
    const fd = f.normalize(), q = Q[kh].clone().multiply(Q[kf].clone().invert());
    const tw = new T.Quaternion(fd.x * (q.x * fd.x + q.y * fd.y + q.z * fd.z), fd.y * (q.x * fd.x + q.y * fd.y + q.z * fd.z), fd.z * (q.x * fd.x + q.y * fd.y + q.z * fd.z), q.w).normalize();
    if (tw.w < 0) tw.set(-tw.x, -tw.y, -tw.z, -tw.w);
    const kt = this.fk('twist' + s); Q[kt].copy(new T.Quaternion().slerp(tw, 0.6)).multiply(Q[kf]);
    P[kh].copy(H);
    // dedos
    const eje = L.hd.clone().cross(L.pn).normalize(), c = a.g ?? 0.3;
    for (let n = 2; n <= 5; n++) {
      let acc = 0;
      [72, 88, 55].forEach((deg, j) => {
        const k = this.fk(`f${n}${j + 1}${s}`); acc += deg * c - (c < 0.05 ? 4 : 0);
        Q[k].copy(Q[kh]).multiply(new T.Quaternion().setFromAxisAngle(eje, acc * RAD));
      });
    }
    const t1 = new T.Quaternion().setFromAxisAngle(L.hd, g * 42 * c * RAD), ej2 = L.pn.clone();
    let acc = 0;
    [10, 28, 40].forEach((deg, j) => {
      const k = this.fk(`f1${j + 1}${s}`); acc += deg * c;
      Q[k].copy(Q[kh]).multiply(t1).multiply(new T.Quaternion().setFromAxisAngle(ej2, -g * acc * RAD));
    });
  }

  _pierna(s, a) {
    const { Q, P, i } = this, L = this.lado[s];
    const kt = this.fk('thigh' + s), S = P[kt], qf = eul(a.r);
    const A = V(a.p); if (a.b) A.sub(L.toe.clone().applyQuaternion(qf));
    const d = A.clone().sub(S); let D = Math.min(Math.max(d.length(), 0.16), (L.lt + L.ls) * 0.9992); d.normalize();
    const pole = V(a.k); pole.addScaledVector(d, -pole.dot(d)).normalize();
    const x = (L.lt ** 2 - L.ls ** 2 + D * D) / (2 * D), y = Math.sqrt(Math.max(0, L.lt ** 2 - x * x));
    let K = S.clone().addScaledVector(d, x).addScaledVector(pole, y), F = S.clone().addScaledVector(d, D);
    let hinge = d.clone().cross(pole.clone().negate());
    if (a.u) {
      const uu = V(a.u).normalize(), vv = V(a.v).normalize(), kk = V(a.k);
      K = S.clone().addScaledVector(uu, L.lt); F = K.clone().addScaledVector(vv, L.ls);
      hinge = uu.clone().cross(kk.clone().addScaledVector(uu, -kk.dot(uu)).normalize().negate()).multiplyScalar(0.12).add(uu.clone().cross(vv)).normalize();
    }
    Q[kt].copy(qDe(L.bt, base(K.clone().sub(S), hinge)));
    const ks = i['shin' + s]; P[ks].copy(K); Q[ks].copy(qDe(L.bs, base(F.clone().sub(K), hinge)));
    const kf = i['foot' + s]; P[kf].copy(F);
    Q[kf].copy(a.u ? Q[ks].clone().multiply(qf) : qf);
    const ko = this.fk('toe' + s); Q[ko].copy(a.b ? eul([Math.min(0, (a.r[0] || 0) - 55), a.r[1], 0]) : Q[kf]);
    if (!a.b) Q[ko].copy(Q[kf]);
  }

  /** centro y ejes de agarre de una mano */
  agarre(s) {
    const L = this.lado[s], q = this.Q[this.i['hand' + s]];
    const d = L.hd.clone().applyQuaternion(q), n = L.pn.clone().applyQuaternion(q);
    return { c: this.P[this.i['hand' + s]].clone().addScaledVector(d, 0.082).addScaledVector(n, 0.038), eje: d.clone().cross(n).normalize(), d, n };
  }
  pos(n) { return this.P[this.i[n]]; }
}

/* ---------- equipamiento ---------- */
const M = {
  negro: new T.MeshStandardMaterial({ color: 0x474c57, roughness: 0.5, metalness: 0.15 }),
  cromo: new T.MeshStandardMaterial({ color: 0xb9c0c9, roughness: 0.28, metalness: 0.75 }),
  blanco: new T.MeshStandardMaterial({ color: 0xd4d8de, roughness: 0.45, metalness: 0.2 }),
  azul: new T.MeshStandardMaterial({ color: 0x2b5bff, roughness: 0.5 }),
  tapiz: new T.MeshStandardMaterial({ color: 0x4d5463, roughness: 0.75 }),
  banda: new T.MeshStandardMaterial({ color: 0x2f7bff, roughness: 0.6 }),
  mat: new T.MeshStandardMaterial({ color: 0x24386e, roughness: 0.9 }),
  rojo: new T.MeshStandardMaterial({ color: 0xe5402c, roughness: 0.6 }),
  lona: new T.MeshStandardMaterial({ color: 0x2c4a9e, roughness: 0.85 }),
  crema: new T.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.95 }),
  agua: new T.MeshStandardMaterial({ color: 0x5fb4ff, roughness: 0.15, transparent: true, opacity: 0.72 }),
  naranja: new T.MeshStandardMaterial({ color: 0xff8a1f, roughness: 0.7 }),
};
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const cil = (r, l, m, seg = 20) => malla(new T.CylinderGeometry(r, r, l, seg), m); // eje Y
const caja = (a, b, c, m, x, y, z) => malla(new T.BoxGeometry(a, b, c), m, x, y, z);
const tubo = (a, b, r, m) => { const A = V(a), B = V(b), o = cil(r, A.distanceTo(B), m); orientar(o, A, B); return o; };
function orientar(o, A, B) { o.position.copy(A).lerp(B, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); }
const grupo = (...o) => { const g = new T.Group(); g.add(...o); return g; };
const disco = (r, a, y) => { const o = grupo(cil(r, a, M.negro, 32), cil(r * 0.72, a + 0.004, M.tapiz, 32), cil(r * 0.2, a + 0.008, M.cromo, 20)); o.position.y = y; return o; };

const bola = (r, m, y = r) => malla(new T.SphereGeometry(r, 40, 28), m, 0, y, 0);
const redondo = (a, b, c, m, x, y, z, r = 0.04) => { // caja con cantos redondeados
  const sh = new T.Shape(), w = a / 2 - r, h = b / 2 - r; sh.absarc(w, h, r, 0, Math.PI / 2); sh.absarc(-w, h, r, Math.PI / 2, Math.PI); sh.absarc(-w, -h, r, Math.PI, Math.PI * 1.5); sh.absarc(w, -h, r, Math.PI * 1.5, Math.PI * 2);
  const g = new T.ExtrudeGeometry(sh, { depth: c - 0.02, bevelSize: 0.01, bevelThickness: 0.01, bevelSegments: 3, curveSegments: 10 }); g.translate(0, 0, -(c - 0.02) / 2); return malla(g, m, x, y, z);
};
const curva = (pts, r, m, cerrada = false) => malla(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((q) => V(q)), cerrada), 120, r, 10, cerrada), m);
const plana = (o, x = 1, y = 1, z = 1) => { o.scale.set(x, y, z); return o; };
const giro = (o, x, y = 0, z = 0) => { o.rotation.set(x * RAD, y * RAD, z * RAD); return o; };
const mover = (o, x, y, z) => { o.position.set(x, y, z); return o; };

const EQ = {
  barraZ: () => { const P = [-0.6, -0.27, -0.17, -0.06, 0.06, 0.17, 0.27, 0.6], X = [0, 0, 0.035, 0, 0, 0.035, 0, 0]; return grupo(...P.slice(1).map((y, i) => tubo([X[i], P[i], 0], [X[i + 1], y, 0], 0.0135, M.cromo)), ...[-1, 1].flatMap((q) => [disco(0.12, 0.03, q * 0.46), disco(0.1, 0.025, q * 0.49), cil(0.022, 0.02, M.cromo).translateY(q * 0.515)])); },
  discoP: ({ r = 0.16 } = {}) => { const g = grupo(malla(new T.TorusGeometry(r - 0.02, 0.02, 14, 48), M.negro), giro(cil(r - 0.02, 0.022, M.tapiz, 48), 90), giro(cil(0.05, 0.034, M.negro, 32), 90), giro(cil(0.026, 0.038, M.cromo, 24), 90)); return g; },
  balon: () => grupo(bola(0.13, M.negro, 0), malla(new T.TorusGeometry(0.1295, 0.006, 8, 48), M.rojo), giro(malla(new T.TorusGeometry(0.1295, 0.006, 8, 48), M.rojo), 0, 90), giro(malla(new T.TorusGeometry(0.1295, 0.006, 8, 48), M.rojo), 90)),
  tobillera: () => grupo(plana(malla(new T.TorusGeometry(0.052, 0.022, 14, 36), M.lona), 1, 1, 2.2), caja(0.03, 0.012, 0.07, M.rojo, 0, 0.074, 0)),
  mochila: ({ puesta } = {}) => grupo(...(puesta ? [-1, 1].map((q) => curva([[q * 0.1, 0.17, 0.05], [q * 0.115, 0.235, 0.12], [q * 0.12, 0.2, 0.24], [q * 0.125, 0.08, 0.292], [q * 0.15, -0.05, 0.25], [q * 0.17, -0.12, 0.1]], 0.013, M.tapiz)) : []), redondo(0.3, 0.42, 0.16, M.lona, 0, 0, 0, 0.09), redondo(0.22, 0.18, 0.06, M.tapiz, 0, -0.08, -0.095, 0.05), caja(0.2, 0.012, 0.01, M.naranja, 0, 0.09, -0.085), curva([[-0.03, 0.2, -0.02], [-0.03, 0.26, -0.02], [0.03, 0.26, -0.02], [0.03, 0.2, -0.02]], 0.008, M.negro)),
  chaleco: () => {
    const sh = new T.Shape(); [[-0.2, -0.24], [0.2, -0.24], [0.21, 0.06], [0.155, 0.12], [0.16, 0.25], [0.075, 0.27], [0.06, 0.15], [-0.06, 0.15], [-0.075, 0.27], [-0.16, 0.25], [-0.155, 0.12], [-0.21, 0.06]].forEach(([x, y], i) => (i ? sh.lineTo(x, y) : sh.moveTo(x, y)));
    const pan = (z) => { const g = new T.ExtrudeGeometry(sh, { depth: 0.035, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3 }); return malla(g, M.negro, 0, 0, z); };
    return grupo(pan(0.08), pan(-0.12), ...[-1, 1].map((q) => caja(0.085, 0.02, 0.2, M.negro, q * 0.117, 0.262, 0)), ...[-1, 1].map((q) => caja(0.015, 0.1, 0.18, M.tapiz, q * 0.205, -0.12, 0)), ...[0, 1, 2].flatMap((f) => [-1, 0, 1].map((q) => redondo(0.1, 0.075, 0.035, M.tapiz, q * 0.12, -0.19 + f * 0.092, 0.135, 0.012))), caja(0.16, 0.02, 0.01, M.rojo, 0, 0.095, 0.127));
  },
  paralelas: () => grupo(...[-1, 1].flatMap((q) => [giro(cil(0.019, 0.75, M.cromo).translateY(0), 90).translateX(0), caja(0.05, 1.08, 0.05, M.negro, q * 0.29, 0.54, -0.3), caja(0.06, 0.04, 0.9, M.negro, q * 0.29, 0.02, -0.05)]).map((o, i) => { if (i % 3 === 0) o.position.set(i ? 0.29 : -0.29, 1.1, 0.02); return o; }), caja(0.58, 0.05, 0.05, M.negro, 0, 0.9, -0.3), redondo(0.3, 0.4, 0.06, M.tapiz, 0, 1.32, -0.29, 0.05), caja(0.05, 0.5, 0.05, M.negro, 0, 1.1, -0.34), redondo(0.24, 0.12, 0.05, M.tapiz, 0, 1.32, -0.29)),
  prensaBase: () => { const g = grupo(redondo(0.42, 0.09, 0.42, M.tapiz, 0, 0.4, 0.02), caja(0.08, 0.36, 0.3, M.negro, 0, 0.18, 0), caja(0.1, 0.06, 1.7, M.negro, 0, 0.03, 0.35), caja(0.6, 0.04, 0.08, M.negro, 0, 0.02, -0.45), caja(0.6, 0.04, 0.08, M.negro, 0, 0.02, 1.15), caja(0.07, 0.05, 1.3, M.blanco, 0, 0.24, 0.52)); const r = giro(redondo(0.4, 0.72, 0.09, M.tapiz, 0, 0, 0), -35); mover(r, 0, 0.7, -0.37); g.add(r, tubo([0, 0.05, -0.42], [0, 0.62, -0.42], 0.025, M.negro), ...[-1, 1].map((q) => tubo([q * 0.24, 0.44, -0.02], [q * 0.24, 0.44, 0.16], 0.014, M.cromo))); return g; },
  prensaPlaca: () => grupo(redondo(0.56, 0.5, 0.04, M.blanco, 0, 0.72, 0), caja(0.08, 0.5, 0.05, M.negro, 0, 0.45, 0.05), ...[-1, 1].map((q) => mover(giro(cil(0.17, 0.05, M.negro, 32), 0, 0, 90), q * 0.34, 0.55, 0.06))),
  asiento: ({ h = 0.5, ang = 8, alto = 0.62, z = 0 } = {}) => { const r = giro(redondo(0.36, alto, 0.08, M.tapiz, 0, 0, 0), -ang); mover(r, 0, h + alto / 2 + 0.06, z - 0.2 - Math.sin(ang * RAD) * alto * 0.5); return grupo(caja(0.38, 0.08, 0.42, M.tapiz, 0, h - 0.04, z + 0.04), r, caja(0.07, h - 0.08, 0.07, M.negro, 0, (h - 0.08) / 2, z), caja(0.08, 0.05, 0.9, M.negro, 0, 0.025, z), caja(0.5, 0.04, 0.07, M.negro, 0, 0.02, z - 0.42), caja(0.5, 0.04, 0.07, M.negro, 0, 0.02, z + 0.42), tubo([0, 0.05, z - 0.36], [0, h + alto * 0.7, z - 0.3], 0.024, M.negro)); },
  rodilloMaq: () => grupo(giro(cil(0.045, 0.44, M.tapiz, 28), 0, 0, 90), giro(cil(0.012, 0.52, M.cromo), 0, 0, 90)),
  cinta: () => grupo(redondo(0.72, 0.1, 1.7, M.negro, 0, 0.06, 0, 0.03), caja(0.5, 0.012, 1.62, M.tapiz, 0, 0.114, 0), ...[-1, 1].flatMap((q) => [caja(0.09, 0.02, 1.6, M.blanco, q * 0.3, 0.115, 0), tubo([q * 0.34, 0.08, 0.7], [q * 0.34, 1.18, 0.9], 0.026, M.negro), tubo([q * 0.34, 1.0, 0.86], [q * 0.34, 1.0, 0.42], 0.018, M.tapiz)]), giro(redondo(0.7, 0.26, 0.05, M.negro, 0, 1.24, 0.9), -28), giro(caja(0.34, 0.15, 0.01, M.azul, 0, 1.25, 0.874), -28)),
  bici: () => grupo(caja(0.5, 0.05, 0.08, M.negro, 0, 0.025, -0.45), caja(0.5, 0.05, 0.08, M.negro, 0, 0.025, 0.7), tubo([0, 0.05, -0.45], [0, 0.32, 0.05], 0.03, M.negro), tubo([0, 0.32, 0.05], [0, 0.1, 0.7], 0.03, M.negro), tubo([0, 0.32, 0.05], [0, 0.84, -0.2], 0.028, M.negro), plana(redondo(0.24, 0.07, 0.3, M.tapiz, 0, 0.855, -0.2, 0.03)), tubo([0, 0.25, 0.5], [0, 1.06, 0.42], 0.028, M.negro), tubo([-0.24, 1.08, 0.42], [0.24, 1.08, 0.42], 0.016, M.cromo), ...[-1, 1].map((q) => tubo([q * 0.22, 1.08, 0.42], [q * 0.22, 1.1, 0.6], 0.017, M.tapiz)), giro(caja(0.2, 0.13, 0.03, M.azul, 0, 1.2, 0.5), -25), mover(giro(cil(0.23, 0.05, M.negro, 48), 0, 0, 90), 0, 0.33, 0.5), mover(giro(cil(0.17, 0.056, M.cromo, 48), 0, 0, 90), 0, 0.33, 0.5)),
  bielas: () => { const g = grupo(...[-1, 1].flatMap((q) => [tubo([q * 0.06, 0, 0], [q * 0.06, q * 0.16, 0], 0.013, M.cromo), caja(0.1, 0.02, 0.09, M.tapiz, q * 0.115, q * 0.16, 0)]), giro(cil(0.02, 0.14, M.cromo), 0, 0, 90)); return g; },
  remoErg: () => grupo(caja(0.07, 0.06, 1.75, M.blanco, 0, 0.3, 0.12), caja(0.46, 0.04, 0.06, M.negro, 0, 0.02, -0.7), tubo([0, 0.02, -0.7], [0, 0.29, -0.7], 0.024, M.negro), caja(0.5, 0.04, 0.06, M.negro, 0, 0.02, 1.15), tubo([0, 0.02, 1.15], [0, 0.4, 1.1], 0.028, M.negro), mover(giro(cil(0.27, 0.1, M.negro, 48), 0, 0, 90), 0, 0.44, 1.15), mover(giro(cil(0.18, 0.108, M.tapiz, 48), 0, 0, 90), 0, 0.44, 1.15), ...[-1, 1].map((q) => giro(caja(0.11, 0.02, 0.3, M.tapiz, q * 0.11, 0.24, 0.83), -38)), tubo([0, 0.6, 1.1], [0, 0.95, 0.92], 0.015, M.negro), giro(caja(0.2, 0.15, 0.03, M.azul, 0, 1.0, 0.9), -10)),
  asientoErg: () => grupo(redondo(0.3, 0.05, 0.24, M.tapiz, 0, 0.355, 0, 0.02)),
  barraCorta: () => cil(0.014, 0.5, M.tapiz),
  eliptica: () => grupo(caja(0.6, 0.05, 0.08, M.negro, 0, 0.025, -0.65), caja(0.6, 0.05, 0.08, M.negro, 0, 0.025, 0.75), caja(0.09, 0.06, 1.4, M.negro, 0, 0.06, 0.05), mover(giro(cil(0.27, 0.12, M.negro, 48), 0, 0, 90), 0, 0.36, 0.72), mover(giro(cil(0.18, 0.128, M.blanco, 48), 0, 0, 90), 0, 0.36, 0.72), tubo([0, 0.1, 0.62], [0, 1.35, 0.5], 0.03, M.negro), giro(redondo(0.26, 0.18, 0.04, M.negro, 0, 1.4, 0.48), -20), giro(caja(0.18, 0.1, 0.01, M.azul, 0, 1.4, 0.455), -20)),
  fitball: ({ r = 0.3 } = {}) => grupo(bola(r, M.azul, r), ...[-0.5, 0, 0.5].map((q) => mover(giro(malla(new T.TorusGeometry(r * Math.sqrt(1 - q * q) + 0.001, 0.004, 6, 60), M.lona), 90), 0, r + q * r, 0))),
  rueda: () => grupo(giro(cil(0.09, 0.045, M.negro, 40), 0, 0, 90), giro(cil(0.065, 0.05, M.rojo, 40), 0, 0, 90), giro(cil(0.011, 0.34, M.cromo), 0, 0, 90), ...[-1, 1].map((q) => mover(giro(cil(0.017, 0.1, M.tapiz), 0, 0, 90), q * 0.13, 0, 0))),
  rodillo: ({ y = 0.075 } = {}) => grupo(mover(giro(cil(0.075, 0.48, M.naranja, 40), 0, 0, 90), 0, y, 0), ...[-3, -2, -1, 0, 1, 2, 3].map((k) => mover(giro(malla(new T.TorusGeometry(0.075, 0.005, 8, 40), M.rojo), 0, 90), k * 0.07, y, 0)), mover(giro(cil(0.05, 0.484, M.negro, 32), 0, 0, 90), 0, y, 0)),
  botella: () => grupo(cil(0.045, 0.2, M.agua, 28), mover(cil(0.046, 0.06, M.azul, 28), 0, 0, 0), mover(malla(new T.CylinderGeometry(0.016, 0.045, 0.05, 28), M.agua), 0, 0.125, 0), mover(cil(0.017, 0.025, M.blanco), 0, 0.16, 0)),
  toalla: () => redondo(0.34, 0.26, 0.022, M.crema, 0, 0, 0, 0.015),
  mancuerna: () => grupo(cil(0.0145, 0.15, M.cromo), ...[-1, 1].flatMap((s) => [disco(0.058, 0.03, s * 0.085), disco(0.047, 0.022, s * 0.112)])),
  barra: () => grupo(cil(0.0145, 1.9, M.cromo), ...[-1, 1].flatMap((s) => [disco(0.2, 0.035, s * 0.7), disco(0.16, 0.03, s * 0.737), cil(0.024, 0.02, M.cromo).translateY(s * 0.765)])),
  barraFija: () => cil(0.017, 1.25, M.cromo),
  barraPolea: () => cil(0.013, 0.95, M.cromo),
  pesaRusa: () => { const a = new T.TorusGeometry(0.05, 0.013, 12, 24, Math.PI * 1.25); a.rotateZ(-Math.PI * 0.125); return grupo(malla(a, M.negro, 0, -0.01, 0), malla(new T.SphereGeometry(0.092, 24, 18), M.negro, 0, -0.13, 0)); },
  banco: ({ ang = 0, h = 0.43, l = 1.2 } = {}) => {
    const g = new T.Group();
    if (!ang) { g.add(caja(0.29, 0.07, l, M.tapiz, 0, h - 0.035, 0)); }
    else {
      g.add(caja(0.29, 0.07, 0.36, M.tapiz, 0, h - 0.035, 0.24));
      const r = caja(0.29, 0.07, 0.85, M.tapiz, 0, 0, -0.42), p = grupo(r); p.position.set(0, h - 0.035, 0.05); p.rotation.x = ang * RAD; g.add(p);
      g.add(tubo([0, 0.05, -0.45], [0, h + Math.sin(ang * RAD) * 0.45 - 0.05, 0.05 - Math.cos(ang * RAD) * 0.45], 0.018, M.blanco));
    }
    const z = ang ? 0.33 : l / 2 - 0.12;
    g.add(tubo([0, 0.02, z], [0, h - 0.07, z], 0.02, M.blanco), caja(0.4, 0.03, 0.05, M.blanco, 0, 0.015, z), caja(0.4, 0.03, 0.05, M.blanco, 0, 0.015, ang ? -0.45 : -z), caja(0.045, 0.045, ang ? 0.8 : 2 * z, M.blanco, 0, ang ? 0.05 : h - 0.1, ang ? -0.06 : 0));
    if (!ang) g.add(tubo([0, 0.02, -z], [0, h - 0.07, -z], 0.02, M.blanco));
    return g;
  },
  silla: ({ h = 0.45 } = {}) => {
    const g = new T.Group(); g.add(caja(0.42, 0.045, 0.42, M.tapiz, 0, h - 0.022, 0));
    for (const x of [-0.18, 0.18]) { g.add(tubo([x, 0, 0.18], [x, h - 0.04, 0.18], 0.016, M.blanco), tubo([x, 0, -0.18], [x, h + 0.42, -0.2], 0.016, M.blanco)); }
    g.add(caja(0.36, 0.09, 0.02, M.blanco, 0, h + 0.36, -0.198), caja(0.36, 0.05, 0.02, M.blanco, 0, h + 0.2, -0.19)); return g;
  },
  colchoneta: ({ l = 1.9, w = 0.68 } = {}) => caja(w, 0.012, l, M.mat, 0, -0.006, 0),
  escalon: ({ h = 0.4 } = {}) => grupo(caja(0.62, h - 0.02, 0.42, M.tapiz, 0, h / 2 - 0.01, 0), caja(0.64, 0.025, 0.44, M.azul, 0, h - 0.0125, 0)),
  pared: () => { const m = malla(new T.BoxGeometry(1.7, 2, 0.04), new T.MeshStandardMaterial({ color: 0x3a4150, roughness: 0.95 }), 0, 1, 0); return m; },
  torre: ({ h = 2.1 } = {}) => grupo(caja(0.09, h, 0.09, M.negro, 0, h / 2, 0), caja(0.5, 0.05, 0.4, M.negro, 0, 0.025, 0), ...[0, 1, 2, 3, 4, 5, 6].map((k) => caja(0.26, 0.05, 0.11, k < 3 ? M.cromo : M.tapiz, 0, 0.12 + k * 0.056, -0.08))),
  racks: ({ h = 2.25, w = 0.62 } = {}) => grupo(...[-w, w].flatMap((x) => [caja(0.055, h, 0.055, M.negro, x, h / 2, 0), caja(0.055, 0.04, 0.7, M.negro, x, 0.02, 0)])),
  smith: () => grupo(...[-0.6, 0.6].flatMap((x) => [caja(0.07, 2.2, 0.07, M.negro, x, 1.1, -0.12), caja(0.07, 0.05, 1.0, M.negro, x, 0.025, 0), cil(0.014, 2.05, M.cromo).translateX(x).translateY(1.08), caja(0.07, 0.06, 0.18, M.negro, x, 2.14, -0.06), ...[0, 1, 2, 3, 4, 5, 6].map((k) => caja(0.03, 0.02, 0.05, M.cromo, x, 0.45 + k * 0.22, -0.07))]), caja(1.2, 0.07, 0.07, M.negro, 0, 2.18, -0.12), caja(1.2, 0.05, 0.07, M.negro, 0, 0.025, -0.46)),
  hackBase: () => grupo(...[-1, 1].flatMap((q) => [tubo([q * 0.3, 0.06, 0.09], [q * 0.3, 1.75, -0.885], 0.026, M.cromo), tubo([q * 0.3, 0.04, -0.85], [q * 0.3, 1.72, -0.87], 0.03, M.negro), caja(0.07, 0.05, 1.5, M.negro, q * 0.3, 0.025, -0.15)]), caja(0.6, 0.05, 0.07, M.negro, 0, 0.025, -0.86), caja(0.6, 0.05, 0.07, M.negro, 0, 1.7, -0.88), giro(redondo(0.62, 0.5, 0.05, M.blanco, 0, 0.13, 0.34, 0.03), 62), caja(0.5, 0.12, 0.05, M.negro, 0, 0.12, 0.52)),
  hackCarro: () => grupo(redondo(0.34, 0.66, 0.07, M.tapiz, 0, 0.0, -0.02), redondo(0.24, 0.2, 0.06, M.tapiz, 0, 0.46, -0.02), caja(0.66, 0.06, 0.06, M.negro, 0, 0.2, -0.07), caja(0.66, 0.06, 0.06, M.negro, 0, -0.2, -0.07), ...[-1, 1].flatMap((q) => [redondo(0.11, 0.09, 0.2, M.tapiz, q * 0.145, 0.335, 0.12, 0.035), tubo([q * 0.23, 0.3, 0.03], [q * 0.23, 0.3, 0.42], 0.016, M.cromo), mover(giro(cil(0.16, 0.05, M.negro, 32), 0, 0, 90), q * 0.4, 0, -0.08)])),
  maqEmpuje: ({ alto = 1.7 } = {}) => grupo(EQ.asiento({ h: 0.5, alto: 0.75, ang: 4 }), caja(0.07, alto, 0.07, M.negro, 0, alto / 2, -0.4), caja(0.62, 0.06, 0.07, M.negro, 0, alto - 0.04, -0.38), caja(0.44, 0.9, 0.16, M.negro, 0, 0.5, -0.62), ...[0, 1, 2, 3, 4, 5].map((k) => caja(0.28, 0.05, 0.165, k < 3 ? M.cromo : M.tapiz, 0, 0.16 + k * 0.058, -0.625))),
  maqRemo: () => grupo(caja(0.36, 0.07, 0.36, M.tapiz, 0, 0.465, -0.04), caja(0.07, 0.44, 0.07, M.negro, 0, 0.22, 0), redondo(0.26, 0.36, 0.08, M.tapiz, 0, 1.0, 0.29), caja(0.06, 0.8, 0.06, M.negro, 0, 0.55, 0.38), caja(0.09, 0.05, 1.35, M.negro, 0, 0.025, 0.35), caja(0.5, 0.05, 0.07, M.negro, 0, 0.025, -0.3), caja(0.55, 0.05, 0.07, M.negro, 0, 0.025, 1), caja(0.08, 1.35, 0.08, M.negro, 0, 0.68, 0.92), caja(0.62, 0.06, 0.07, M.negro, 0, 1.33, 0.9), ...[0, 1, 2, 3, 4, 5].map((k) => caja(0.28, 0.05, 0.12, k < 3 ? M.cromo : M.tapiz, 0, 0.16 + k * 0.058, 1.02)), tubo([-0.26, 0.2, 0.62], [0.26, 0.2, 0.62], 0.02, M.tapiz)),
  gemeloBase: () => grupo(caja(0.36, 0.08, 0.36, M.tapiz, 0, 0.46, -0.05), caja(0.07, 0.42, 0.07, M.negro, 0, 0.21, -0.05), caja(0.08, 0.05, 1.0, M.negro, 0, 0.025, 0.2), caja(0.48, 0.05, 0.07, M.negro, 0, 0.025, -0.28), redondo(0.48, 0.13, 0.14, M.tapiz, 0, 0.065, 0.55, 0.03), caja(0.07, 0.85, 0.07, M.negro, 0, 0.43, 0.68), tubo([-0.17, 0.86, 0.68], [0.17, 0.86, 0.68], 0.018, M.tapiz)),
  romana: () => grupo(...[-1, 1].map((q) => giro(redondo(0.17, 0.26, 0.08, M.tapiz, q * 0.1, 0.86, 0.12), -45)), tubo([0, 0.05, -0.55], [0, 0.82, 0.07], 0.034, M.negro), tubo([0, 0.05, 0.42], [0, 0.6, -0.12], 0.028, M.negro), caja(0.55, 0.05, 0.08, M.negro, 0, 0.025, -0.55), caja(0.55, 0.05, 0.08, M.negro, 0, 0.025, 0.45), giro(caja(0.46, 0.03, 0.26, M.blanco, 0, 0.215, -0.5), 45), mover(giro(cil(0.05, 0.44, M.tapiz, 28), 0, 0, 90), 0, 0.31, -0.66), ...[-1, 1].map((q) => tubo([q * 0.2, 0.6, 0.02], [q * 0.2, 0.74, 0.3], 0.014, M.cromo))),
  scott: () => grupo(giro(redondo(0.56, 0.34, 0.07, M.tapiz, 0, 0.77, 0.36), -42), caja(0.07, 0.7, 0.07, M.negro, 0, 0.35, 0.35), caja(0.36, 0.08, 0.36, M.tapiz, 0, 0.46, -0.08), caja(0.07, 0.42, 0.07, M.negro, 0, 0.21, -0.08), caja(0.08, 0.05, 0.95, M.negro, 0, 0.025, 0.18), caja(0.5, 0.05, 0.07, M.negro, 0, 0.025, -0.28), caja(0.5, 0.05, 0.07, M.negro, 0, 0.025, 0.64), ...[-1, 1].map((q) => tubo([q * 0.22, 0.5, 0.42], [q * 0.22, 0.82, 0.62], 0.014, M.cromo))),
  barraHex: () => { const P = [[-0.3, -0.42], [0.3, -0.42], [0.36, 0], [0.3, 0.42], [-0.3, 0.42], [-0.36, 0]].map(([z, x]) => [x, -0.07, z]), Q = [[0.2, 0.36], [0.46, 0], [0.2, -0.36], [-0.2, -0.36], [-0.46, 0], [-0.2, 0.36]].map(([x, z]) => [x, -0.09, z]); return grupo(...Q.map((a, i) => tubo(a, Q[(i + 1) % 6], 0.015, M.cromo)), ...[-1, 1].flatMap((q) => [tubo([q * 0.33, 0, -0.07], [q * 0.33, 0, 0.07], 0.015, M.tapiz), tubo([q * 0.33, 0, -0.07], [q * 0.33, -0.09, -0.17], 0.012, M.cromo), tubo([q * 0.33, 0, 0.07], [q * 0.33, -0.09, 0.17], 0.012, M.cromo), tubo([q * 0.46, -0.09, 0], [q * 0.8, -0.09, 0], 0.02, M.cromo), mover(giro(disco(0.2, 0.04, 0), 0, 0, 90), q * 0.6, -0.09, 0), mover(giro(disco(0.17, 0.035, 0), 0, 0, 90), q * 0.65, -0.09, 0)])); },
  sacoArena: () => grupo(plana(malla(new T.CapsuleGeometry(0.115, 0.42, 10, 28), M.lona), 1, 1, 0.85), ...[-0.16, 0.16].map((y) => mover(giro(plana(malla(new T.TorusGeometry(0.117, 0.009, 8, 36), M.negro), 1, 0.86, 1.6), 90), 0, y, 0)), ...[-0.13, 0.13].map((y) => curva([[0, y - 0.06, 0.098], [0, y - 0.05, 0.14], [0, y + 0.05, 0.14], [0, y + 0.06, 0.098]], 0.009, M.negro))),
  aro: () => grupo(malla(new T.TorusGeometry(0.098, 0.0155, 14, 44), M.crema, 0, 0.098, 0)),
  sacoBoxeo: ({ y = 0.62 } = {}) => grupo(cil(0.18, 0.95, M.rojo, 40).translateY(y + 0.475), cil(0.182, 0.1, M.negro, 40).translateY(y + 0.86), cil(0.182, 0.05, M.negro, 40).translateY(y + 0.03), ...[0, 1, 2, 3].map((k) => { const a = (k * Math.PI) / 2 + 0.6; return tubo([Math.cos(a) * 0.165, y + 0.95, Math.sin(a) * 0.165], [0, y + 1.25, 0], 0.006, M.cromo); }), tubo([0, y + 1.25, 0], [0, y + 1.5, 0], 0.01, M.cromo)),
  escaladora: () => grupo(caja(0.68, 0.06, 1.0, M.negro, 0, 0.03, 0.12), ...[0, 1, 2].map((k) => caja(0.5, 0.035, 0.24, M.tapiz, 0, 0.2 + k * 0.2, -0.12 + k * 0.22)), ...[0, 1, 2].map((k) => caja(0.5, 0.17, 0.02, M.blanco, 0, 0.1 + k * 0.2, -0.01 + k * 0.22 - 0.22)), ...[-1, 1].flatMap((q) => [caja(0.07, 0.62, 0.92, M.negro, q * 0.3, 0.33, 0.14), tubo([q * 0.3, 0.6, 0.5], [q * 0.3, 1.52, 0.56], 0.026, M.negro), tubo([q * 0.3, 1.38, 0.55], [q * 0.3, 1.28, 0.0], 0.019, M.tapiz), tubo([q * 0.3, 1.28, 0], [q * 0.3, 0.6, -0.2], 0.019, M.negro)]), giro(redondo(0.62, 0.24, 0.05, M.negro, 0, 1.6, 0.55), -22), giro(caja(0.32, 0.14, 0.01, M.azul, 0, 1.6, 0.522), -22)),
  bosu: ({ inv } = {}) => { const g = grupo(cil(0.32, 0.045, M.negro, 56).translateY(0.0225), malla(new T.SphereGeometry(0.3, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2), M.azul, 0, 0.045, 0)); g.children[1].scale.y = 0.7; [0.1, 0.17].forEach((h) => g.add(mover(giro(malla(new T.TorusGeometry(0.3 * Math.sqrt(1 - (h / 0.21) ** 2) + 0.001, 0.004, 6, 60), M.lona), 90), 0, 0.045 + h, 0))); return inv ? grupo(mover(giro(g, 180), 0, 0.255, 0)) : g; },
  handgrip: ({ ab = 1 } = {}) => grupo(...[-1, 1].flatMap((q) => [tubo([q * 0.012, 0.075, 0], [q * (0.012 + 0.02 * ab), 0.02, 0], 0.0035, M.cromo), tubo([q * (0.012 + 0.018 * ab), 0.028, 0], [q * (0.012 + 0.038 * ab), -0.075, 0], 0.0115, M.naranja)]), ...[-1, 0, 1].map((k) => malla(new T.TorusGeometry(0.015, 0.0035, 10, 28), M.cromo, 0, 0.083, k * 0.0075))),
  soporte: () => grupo(giro(cil(0.019, 0.15, M.tapiz), 90), ...[-1, 1].flatMap((q) => [tubo([0, 0, q * 0.075], [0, -0.115, q * 0.105], 0.013, M.azul), tubo([-0.065, -0.122, q * 0.105], [0.065, -0.122, q * 0.105], 0.014, M.negro)])),
  bloque: () => redondo(0.23, 0.15, 0.09, M.azul, 0, 0, 0, 0.014),
  tablaFlex: () => grupo(redondo(0.62, 0.022, 0.24, M.negro, 0, 0.011, 0, 0.01), ...[-1, 1].flatMap((q) => [[0.1, M.rojo], [0.19, M.azul], [0.27, M.naranja]].flatMap(([x, m]) => [-1, 1].map((k) => mover(cil(0.017, 0.004, m), q * x, 0.0235, k * 0.075))))),
  step: ({ h = 0.15 } = {}) => grupo(redondo(0.72, 0.045, 0.32, M.tapiz, 0, h - 0.0225, 0, 0.02), redondo(0.64, 0.006, 0.26, M.negro, 0, h + 0.0005, 0, 0.003), ...[-1, 1].map((q) => redondo(0.13, h - 0.045, 0.32, M.azul, q * 0.27, (h - 0.045) / 2, 0, 0.018))),
  cojin: () => redondo(0.1, 0.2, 0.17, M.tapiz, 0, 0, 0, 0.04),
  asientoPolea: () => grupo(caja(0.34, 0.07, 0.36, M.tapiz, 0, 0.45, 0), tubo([0, 0, 0], [0, 0.42, 0], 0.03, M.blanco)),
};

/** modelo suelto de cada elemento, para su imagen: [objeto, azimut, elevación] */
const maquina = (...o) => grupo(...o);
const MODELOS = {
  mancuernas: () => [grupo(mover(giro(EQ.mancuerna(), 90, 0, 0), -0.1, 0.058, 0), mover(giro(EQ.mancuerna(), 90, 0, 14), 0.09, 0.058, 0.03)), 32, 24],
  pesa_rusa: () => [EQ.pesaRusa(), 28, 12], barra: () => [grupo(giro(cil(0.0145, 1.1, M.cromo), 0, 0, 90), ...[-1, 1].flatMap((q) => [giro(disco(0.2, 0.035, 0), 0, 0, 90).translateY(-q * 0.38), giro(disco(0.16, 0.03, 0), 0, 0, 90).translateY(-q * 0.42)])), 38, 14],
  barra_z: () => [giro(EQ.barraZ(), 0, 0, 90), 24, 22], disco: () => [EQ.discoP(), 28, 8], balon: () => [EQ.balon(), 28, 16], tobilleras: () => [grupo(mover(EQ.tobillera(), -0.08, 0, 0), mover(giro(EQ.tobillera(), 0, 24), 0.09, 0, 0.05)), 26, 18], chaleco: () => [EQ.chaleco(), 26, 6],
  banco: () => [EQ.banco(), 52, 20], banco_incl: () => [EQ.banco({ ang: 45 }), 58, 14], silla: () => [EQ.silla(), 38, 14], escalon: () => [EQ.escalon(), 34, 22], paralelas: () => [EQ.paralelas(), 32, 12],
  barra_fija: () => [grupo(EQ.racks({ h: 1.5, w: 0.5 }), mover(giro(cil(0.02, 1.1, M.cromo), 0, 0, 90), 0, 1.47, 0)), 30, 8], polea: () => [grupo(EQ.torre({ h: 1.7 }), mover(giro(EQ.barraPolea(), 0, 0, 90), 0, 1.05, 0.42), tubo([0, 1.66, 0], [0, 1.66, 0.42], 0.025, M.negro), tubo([0, 1.66, 0.42], [0, 1.05, 0.42], 0.006, M.cromo), mover(EQ.asientoPolea(), 0, 0, 0.62)), 48, 10],
  trx: () => [grupo(curva([[0, 0.95, 0], [-0.02, 0.8, 0], [-0.09, 0.4, 0], [-0.13, 0.12, 0]], 0.012, M.negro), curva([[0, 0.95, 0], [0.02, 0.8, 0], [0.09, 0.4, 0], [0.13, 0.12, 0]], 0.012, M.negro), malla(new T.TorusGeometry(0.035, 0.008, 10, 28), M.cromo, 0, 0.98, 0), ...[-1, 1].flatMap((q) => [curva([[q * 0.13, 0.13, 0], [q * 0.13 - 0.06, 0.02, 0], [q * 0.13 + 0.06, 0.02, 0]], 0.007, M.naranja, true), mover(giro(cil(0.018, 0.12, M.tapiz), 0, 0, 90), q * 0.13, 0.0, 0)]), caja(0.05, 0.1, 0.03, M.naranja, 0, 0.72, 0)), 14, 4],
  prensa: () => [maquina(EQ.prensaBase(), mover(EQ.prensaPlaca(), 0, 0, 0.92)), 58, 16], extensora: () => [maquina(EQ.asiento({ h: 0.5 }), mover(EQ.rodilloMaq(), 0, 0.22, 0.42), tubo([0.24, 0.45, 0.2], [0.24, 0.22, 0.42], 0.018, M.blanco), tubo([-0.24, 0.45, 0.2], [-0.24, 0.22, 0.42], 0.018, M.blanco)), 48, 14],
  femoral: () => [maquina(mover(EQ.banco({ h: 0.5 }), 0, 0, 0.1), mover(EQ.rodilloMaq(), 0, 0.58, -0.75), tubo([0.24, 0.44, -0.4], [0.24, 0.58, -0.75], 0.018, M.blanco), tubo([-0.24, 0.44, -0.4], [-0.24, 0.58, -0.75], 0.018, M.blanco), ...[-1, 1].map((q) => tubo([q * 0.18, 0.44, 0.5], [q * 0.18, 0.4, 0.68], 0.014, M.cromo))), 128, 18],
  contractora: () => [maquina(EQ.asiento({ h: 0.5, alto: 0.75, ang: 2 }), caja(0.6, 0.06, 0.08, M.negro, 0, 1.62, -0.28), caja(0.07, 1.6, 0.07, M.negro, 0, 0.8, -0.34), ...[-1, 1].flatMap((q) => [tubo([q * 0.28, 1.6, -0.26], [q * 0.52, 1.24, 0.24], 0.02, M.blanco), mover(cil(0.024, 0.22, M.tapiz), q * 0.52, 1.13, 0.24)])), 30, 10],
  cuerda: () => [grupo(curva([[-0.16, 0.2, 0], [-0.24, 0.0, 0.05], [-0.1, -0.14, 0.1], [0.16, -0.06, 0.05], [0.1, 0.1, 0], [-0.12, 0.04, -0.03], [-0.06, -0.17, 0], [0.24, -0.08, 0.02], [0.17, 0.2, 0]], 0.007, M.banda), mover(giro(cil(0.016, 0.14, M.negro), 0, 0, 20), -0.137, 0.265, 0), mover(giro(cil(0.016, 0.14, M.negro), 0, 0, 10), 0.156, 0.268, 0)), 12, 6],
  cinta: () => [EQ.cinta(), 62, 16], bici: () => [grupo(EQ.bici(), mover(EQ.bielas(), 0, 0.32, 0.05)), 66, 10], remo_erg: () => [grupo(EQ.remoErg(), EQ.asientoErg()), 58, 18], eliptica: () => [grupo(EQ.eliptica(), ...[-1, 1].flatMap((q) => [redondo(0.13, 0.03, 0.34, M.tapiz, q * 0.12, 0.26 - q * 0.05, -0.1 + q * 0.2, 0.012), tubo([q * 0.1, 0.36, 0.72], [q * 0.12, 0.24 - q * 0.05, -0.1 + q * 0.2], 0.018, M.blanco), tubo([q * 0.27, 0.5, 0.6], [q * 0.27, 1.4, 0.38 - q * 0.1], 0.018, M.blanco), tubo([q * 0.27, 1.2, 0.43 - q * 0.08], [q * 0.27, 1.45, 0.37 - q * 0.1], 0.024, M.tapiz)])), 60, 10],
  banda: () => [curva([[-0.3, 0.1, 0], [-0.15, 0.16, 0.05], [0, 0.04, 0.02], [0.16, 0.13, -0.04], [0.31, 0.03, 0], [0.18, -0.08, 0.05], [0, -0.03, -0.02], [-0.17, -0.1, 0.03], [-0.33, -0.02, 0]], 0.014, M.banda, true), 10, 26],
  minibanda: () => [grupo(...[[M.rojo, -0.13, 0], [M.azul, 0.05, 0.05], [M.naranja, 0.2, -0.02]].map(([m, x, z], i) => { const g = new T.CylinderGeometry(0.1, 0.1, 0.055, 48, 1, true), q = m.clone(); q.side = T.DoubleSide; const o = malla(g, q, x, 0, z); return giro(plana(o, 1.05, 1, 0.75), 12 * i, 20 * i); })), 10, 34],
  fitball: () => [EQ.fitball(), 30, 14], rueda: () => [EQ.rueda(), 38, 16], rodillo: () => [EQ.rodillo(), 34, 22],
  smith: () => [grupo(EQ.smith(), mover(giro(EQ.barra(), 0, 0, 90), 0, 1.25, 0)), 28, 8], hack: () => [grupo(EQ.hackBase(), mover(giro(EQ.hackCarro(), -30), 0, 1.02, -0.38)), 52, 10],
  press_maq: () => [grupo(EQ.maqEmpuje(), ...[-1, 1].flatMap((q) => [tubo([q * 0.3, 1.64, -0.36], [q * 0.34, 1.12, 0.3], 0.02, M.blanco), tubo([q * 0.2, 1.0, 0.33], [q * 0.36, 1.0, 0.33], 0.02, M.tapiz), tubo([q * 0.36, 1.14, 0.29], [q * 0.36, 1.0, 0.33], 0.018, M.blanco)])), 34, 10],
  hombro_maq: () => [grupo(EQ.maqEmpuje({ alto: 1.25 }), ...[-1, 1].flatMap((q) => [tubo([q * 0.3, 0.95, -0.4], [q * 0.4, 1.5, 0.02], 0.02, M.blanco), tubo([q * 0.4, 1.5, 0.0], [q * 0.24, 1.5, 0.12], 0.02, M.tapiz)])), 34, 10],
  remo_maq: () => [grupo(EQ.maqRemo(), ...[-1, 1].flatMap((q) => [tubo([q * 0.28, 1.32, 0.88], [q * 0.26, 0.98, 0.58], 0.018, M.blanco), tubo([q * 0.26, 0.9, 0.56], [q * 0.26, 1.06, 0.56], 0.02, M.tapiz)])), 122, 12],
  gemelo_maq: () => [grupo(EQ.gemeloBase(), redondo(0.4, 0.09, 0.16, M.tapiz, 0, 0.68, 0.4, 0.035), tubo([0, 0.7, 0.68], [0, 0.7, 0.45], 0.02, M.blanco), ...[-1, 1].map((q) => mover(giro(cil(0.13, 0.05, M.negro, 32), 0, 0, 90), q * 0.12, 0.7, 0.78))), 60, 14],
  colchoneta: () => [grupo(redondo(0.62, 0.022, 1.0, M.lona, 0, 0.011, -0.1, 0.01), giro(cil(0.075, 0.62, M.lona, 40), 0, 0, 90).translateX(0.075).translateZ(0.43), ...[-1, 1].map((q) => mover(giro(cil(0.058, 0.004, M.naranja, 32), 0, 0, 90), q * 0.311, 0.075, 0.43))), 38, 26],
  piso_goma: () => [grupo(...[[0, 0], [1, 0], [0, 1], [1, 1]].flatMap(([i, j]) => { const m = (i + j) % 2 ? M.tapiz : M.negro, x = i * 0.5 - 0.25, z = j * 0.5 - 0.25; return [caja(0.492, 0.03, 0.492, m, x, 0.015, z), ...[-1, 0, 1].flatMap((k) => [i ? mover(cil(0.034, 0.03, m, 20), 0.516, 0.015, z + k * 0.16) : null, j ? mover(cil(0.034, 0.03, m, 20), x + k * 0.16, 0.015, 0.516) : null])].filter(Boolean); }), ...[-1, 0, 1].flatMap((k) => [mover(cil(0.032, 0.031, M.negro), 0.02, 0.0155, -0.25 + k * 0.16), mover(cil(0.032, 0.031, M.tapiz), -0.02, 0.0155, 0.25 + k * 0.16), mover(cil(0.032, 0.031, M.negro), -0.25 + k * 0.16, 0.0155, 0.02), mover(cil(0.032, 0.031, M.tapiz), 0.25 + k * 0.16, 0.0155, 0.02)])), 32, 34],
  step: () => [EQ.step(), 34, 22], tabla_flex: () => [grupo(EQ.tablaFlex(), ...[-1, 1].map((q) => mover(EQ.soporte(), q * 0.19, 0.155, 0))), 30, 30],
  banda_tela: () => [grupo(...[[M.rojo, -0.11, 0, 0], [M.lona, 0.11, 0.04, 16]].flatMap(([m, x, z, a]) => { const f = (r, h, c) => { const q = c.clone(); q.side = T.DoubleSide; return plana(malla(new T.CylinderGeometry(r, r, h, 56, 1, true), q), 1.05, 1, 0.62); }; return [mover(giro(grupo(f(0.13, 0.085, m), f(0.1315, 0.01, M.crema).translateY(0.024), f(0.1315, 0.01, M.crema).translateY(-0.024)), a, a), x, 0, z)]; })), 14, 30],
  handgrip: () => [giro(EQ.handgrip(), 0, 0, 0), 24, 8],
  abductora: () => [grupo(EQ.asiento({ h: 0.5, alto: 0.75, ang: 12 }), ...[-1, 1].flatMap((q) => [mover(giro(EQ.cojin(), 0, q * 18), q * 0.27, 0.58, 0.4), tubo([q * 0.1, 0.3, 0.1], [q * 0.3, 0.5, 0.4], 0.02, M.blanco), tubo([q * 0.2, 0.16, 0.5], [q * 0.3, 0.5, 0.4], 0.016, M.blanco), caja(0.12, 0.02, 0.2, M.tapiz, q * 0.2, 0.15, 0.5), tubo([q * 0.23, 0.46, -0.02], [q * 0.23, 0.6, 0.06], 0.014, M.cromo)])), 30, 14],
  romana: () => [EQ.romana(), 62, 12], scott: () => [EQ.scott(), 52, 16], barra_hex: () => [EQ.barraHex(), 32, 28],
  landmine: () => [grupo(tubo([-0.4, 0.05, -0.55], [0.32, 0.82, 0.42], 0.0145, M.cromo), tubo([0.2, 0.69, 0.26], [0.33, 0.83, 0.44], 0.024, M.cromo), (() => { const d = disco(0.19, 0.05, 0), g = grupo(d), n = V(0.72, 0.77, 0.97).normalize(); g.quaternion.setFromUnitVectors(V(0, 1, 0), n); g.position.set(0.17, 0.66, 0.22); return g; })(), caja(0.2, 0.09, 0.2, M.negro, -0.4, 0.045, -0.55)), -38, 14],
  saco_arena: () => [giro(EQ.sacoArena(), 0, 0, 78), 24, 16], anillas: () => [grupo(...[-1, 1].flatMap((q) => [mover(EQ.aro(), q * 0.15, 0, 0), caja(0.028, 0.6, 0.005, M.negro, q * 0.15, 0.49, 0), caja(0.036, 0.05, 0.016, M.cromo, q * 0.15, 0.62, 0)])), 16, 4],
  cuerdas_batalla: () => [grupo(...[-1, 1].flatMap((q) => [curva([[q * 0.1, 0.02, -0.75], [q * 0.13, 0.2, -0.5], [q * 0.14, 0.03, -0.25], [q * 0.16, 0.26, 0.02], [q * 0.18, 0.06, 0.28], [q * 0.2, 0.3, 0.5]], 0.022, M.negro), tubo([q * 0.2, 0.27, 0.47], [q * 0.2, 0.36, 0.64], 0.026, M.azul)]), caja(0.3, 0.07, 0.1, M.tapiz, 0, 0.035, -0.77)), 34, 20],
  saco_boxeo: () => [EQ.sacoBoxeo(), 20, 4], escaladora: () => [EQ.escaladora(), 128, 12], bosu: () => [EQ.bosu(), 30, 18],
  soportes: () => [grupo(...[-1, 1].map((q) => giro(mover(EQ.soporte(), q * 0.13, 0.137, 0), 0, q * -14))), 38, 20], bloque: () => [grupo(mover(EQ.bloque(), 0, 0.075, 0), mover(giro(redondo(0.23, 0.15, 0.09, M.naranja, 0, 0, 0, 0.014), 90, 24), 0.03, 0.197, 0)), 34, 20],
  botellas: () => [grupo(mover(EQ.botella(), -0.07, 0.1, 0), mover(EQ.botella(), 0.07, 0.1, 0.05)), 20, 8], mochila: () => [giro(EQ.mochila(), 0, 180), 28, 8], toalla: () => [grupo(...[0, 1, 2].map((k) => giro(redondo(0.36 - k * 0.01, 0.24 - k * 0.01, 0.04, k === 1 ? M.agua : M.crema, 0, k * 0.044, 0, 0.018), 90))), 30, 28],
};

export const EQUIPO_3D = Object.keys(MODELOS);

/* ---------- visor ---------- */
export class Visor {
  constructor(r, { preservar = false } = {}) {
    this.can = document.createElement('canvas'); this.can.className = 'lienzo3d';
    this.ren = new T.WebGLRenderer({ canvas: this.can, antialias: true, alpha: true, preserveDrawingBuffer: preservar, powerPreference: 'high-performance' });
    this.ren.shadowMap.enabled = true; this.ren.shadowMap.type = T.PCFSoftShadowMap;
    this.ren.toneMapping = T.ACESFilmicToneMapping; this.ren.toneMappingExposure = 1.18;
    this.esc = new T.Scene(); this.cam = new T.PerspectiveCamera(26, 1, 0.1, 30);
    this.esc.add(new T.HemisphereLight(0xe8eeff, 0x2a2d38, 1.5));
    this.sol = new T.DirectionalLight(0xfff1e2, 3.1); this.sol.castShadow = true;
    this.sol.shadow.mapSize.set(1024, 1024); const c = this.sol.shadow.camera; c.left = c.bottom = -1.4; c.right = c.top = 1.4; c.near = 0.5; c.far = 9; this.sol.shadow.bias = -0.0006; this.sol.shadow.normalBias = 0.012; this.sol.shadow.radius = 4;
    this.rim = new T.DirectionalLight(0x4d7dff, 3.2); this.esc.add(this.sol, this.sol.target, this.rim, this.rim.target);
    this.suelo = new T.Mesh(new T.PlaneGeometry(14, 14), new T.ShadowMaterial({ opacity: 0.42 })); this.suelo.rotation.x = -Math.PI / 2; this.suelo.receiveShadow = true; this.esc.add(this.suelo);
    this.vestir(r);
    this.eq = new T.Group(); this.esc.add(this.eq); this.mov = [];
    this.az = 35; this.elv = 10; this.zoom = 1; this.t = 0; this.vel = 1; this.pausa = false; this.centro = V(0, 0.9, 0); this.radio = 1; this.autogiro = 0;
    this._gestos();
    this._bucle = this._bucle.bind(this);
  }

  /** pone una figura (y los colores de su tema) */
  vestir(r) {
    if (this.fig) { this.esc.remove(this.fig.obj); this.fig.meshes.forEach((m) => { m.geometry.dispose(); m.material.dispose(); }); }
    const K = LOOK[r.sexo || 'm']; this.fig = new Figura(r); this.esc.add(this.fig.obj); this.sexo = r.sexo || 'm'; this.rim.color.setHex(K.borde);
    [M.azul, M.banda, M.mat, M.lona].forEach((m, i) => m.color.setHex(K.mat[i]));
  }

  /** an: {k:[poses], t, alt, seq, eq:[[tipo,opts]], az, elv} */
  ejercicio(an, musculos = {}) {
    this.an = an; this.sec = secuencia(an); this.total = this.sec.reduce((a, b) => a + b[1], 0); this.t = 0;
    this.az = an.az ?? 40; this.elv = an.elv ?? 8; this.zoom = 1; this._montar(an.eq || []);
    this.fig.resaltar(musculos);
    // encuadre estable para todo el movimiento
    const b = new T.Box3();
    for (const [p] of this.sec) { this.fig.posar(p); this.fig.P.forEach((q) => b.expandByPoint(q)); b.expandByPoint(this.fig.pos('head').clone().add(V(0, 0.15, 0).applyQuaternion(this.fig.Q[this.fig.i.head]))); }
    if (an.enc) { b.expandByPoint(V(an.enc[0])); b.expandByPoint(V(an.enc[1])); }
    b.min.y = Math.min(b.min.y, 0); b.expandByScalar(0.07); b.min.y = Math.max(b.min.y, -0.03);
    if (an.foco) b.set(V(an.foco[0]), V(an.foco[1])); // primer plano
    this.caja = b; b.getCenter(this.centro); this.cuadro(0);
  }

  estatico(mapa, { az = 0, elv = 4, pose = POSE_MAPA, col } = {}) {
    this.ejercicio({ k: [pose], az, elv }, {}); this.fig.resaltar(mapa, col); this.render();
  }

  /** muestra solo un elemento de equipamiento (para generar su imagen) */
  objeto(id) {
    const [m, az, elv] = MODELOS[id](); this.eq.clear(); this.mov = []; this.fig.obj.visible = false; this.eq.add(m); this.an = this.an || {};
    this.az = az; this.elv = elv; this.zoom = 1; this.caja = new T.Box3().setFromObject(m); this.caja.getCenter(this.centro); this.zoom = 0.97; this.render(); this.fig.obj.visible = true;
  }

  _montar(lista) {
    this.eq.clear(); this.mov = [];
    for (const e of lista) {
      const [tipo, o = {}] = Array.isArray(e) ? e : [e];
      if (tipo === 'mancuernas' || tipo === 'mancuerna') {
        for (const s of tipo === 'mancuerna' ? [o.s || 'L'] : ['L', 'R']) { const m = EQ.mancuerna(); this.eq.add(m); this.mov.push(() => { const g = this.fig.agarre(s); m.position.copy(g.c); m.quaternion.setFromUnitVectors(V(0, 1, 0), g.eje); }); }
      } else if (tipo === 'goblet' || tipo === 'mancuernaDos') {
        const m = EQ.mancuerna(); this.eq.add(m); this.mov.push(() => { const a = this.fig.agarre('L'), b = this.fig.agarre('R'); m.position.copy(a.c).lerp(b.c, 0.5); const d = tipo === 'goblet' ? V(0, 1, 0) : V(o.eje || [0, 0, 1]); if (o.brazo) d.copy(this.fig.pos('handL')).add(this.fig.pos('handR')).sub(this.fig.pos('farmL')).sub(this.fig.pos('farmR')).normalize(); m.quaternion.setFromUnitVectors(V(0, 1, 0), d); });
      } else if (['barra', 'barraFija', 'barraPolea'].includes(tipo)) {
        const m = EQ[tipo](); this.eq.add(m); this.mov.push(() => { const a = this.fig.agarre('L').c, b = this.fig.agarre('R').c; if (o.en) { const p = this.fig.pos('chest').clone().add(V(o.en).applyQuaternion(this.fig.Q[this.fig.i.chest])); m.position.copy(p); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, 0, 0)); } else if (o.cadera) { m.position.copy(this.fig.pos('hips')).add(V(o.cadera)); m.quaternion.setFromUnitVectors(V(0, 1, 0), V(1, 0, 0)); } else { m.position.copy(a).lerp(b, 0.5); m.quaternion.setFromUnitVectors(V(0, 1, 0), a.sub(b).normalize()); } });
      } else if (tipo === 'pesaRusa') {
        const m = EQ.pesaRusa(); this.eq.add(m); this.mov.push(() => { const a = this.fig.agarre('L'), b = this.fig.agarre('R'); m.position.copy(a.c).lerp(b.c, 0.5); const d = this.fig.pos('handL').clone().add(this.fig.pos('handR')).sub(this.fig.pos('uarmL')).sub(this.fig.pos('uarmR')).normalize(); m.quaternion.setFromUnitVectors(V(0, -1, 0), d); });
      } else if (tipo === 'entre') { // objeto sujeto con las dos manos
        const m = EQ[o.obj](o); this.eq.add(m); this.mov.push(() => { const a = this.fig.agarre('L').c, b = this.fig.agarre('R').c; m.position.copy(a).lerp(b, 0.5); if (o.suelo) m.position.y = o.suelo; if (o.eje === 'caras') m.quaternion.setFromUnitVectors(V(0, 0, 1), a.sub(b).normalize()); else if (o.eje === 'manos') m.quaternion.setFromUnitVectors(V(0, 1, 0), a.sub(b).normalize()); else if (o.eje === 'antebrazo') { const d = this.fig.pos('handL').clone().add(this.fig.pos('handR')).sub(this.fig.pos('farmL')).sub(this.fig.pos('farmR')).normalize(); m.quaternion.setFromUnitVectors(V(0, 0, 1), d); } });
      } else if (tipo === 'espalda') { // sujeto al tronco
        const m = EQ[o.obj](o), k = this.fig.i.chest; this.eq.add(m); this.mov.push(() => { m.position.copy(this.fig.P[k]).add(V(o.en || [0, 0.1, -0.165]).applyQuaternion(this.fig.Q[k])); m.quaternion.copy(this.fig.Q[k]); });
      } else if (tipo === 'tobilleras') {
        for (const s of ['L', 'R']) { const m = EQ.tobillera(); this.eq.add(m); this.mov.push(() => { const A = this.fig.pos('shin' + s), B = this.fig.pos('foot' + s); m.position.copy(A).lerp(B, 0.84); m.quaternion.setFromUnitVectors(V(0, 0, 1), B.clone().sub(A).normalize()); }); }
      } else if (tipo === 'minibanda') { // alrededor de los muslos, sobre las rodillas
        const g = [0, 1].map(() => { const m = malla(new T.BoxGeometry(1, 0.05, 0.006), M.rojo); this.eq.add(m); return m; }), an = ['L', 'R'].map(() => { const m = plana(malla(new T.TorusGeometry(0.082, 0.006, 8, 32), M.rojo), 1, 1, 4); this.eq.add(m); return m; });
        this.mov.push(() => { const F = this.fig, pt = (s) => F.pos('thigh' + s).clone().lerp(F.pos('shin' + s), 0.8), A = pt('L'), B = pt('R'), m = F.pos('shinL').clone().add(F.pos('shinR')).sub(F.pos('thighL')).sub(F.pos('thighR')).normalize(), x = A.clone().sub(B).normalize(), z = x.clone().cross(m).normalize();
          an.forEach((q, i) => { const s = i ? 'R' : 'L'; q.position.copy(i ? B : A); q.quaternion.setFromUnitVectors(V(0, 0, 1), F.pos('shin' + s).clone().sub(F.pos('thigh' + s)).normalize()); });
          g.forEach((q, i) => { q.position.copy(A).lerp(B, 0.5).addScaledVector(z, i ? -0.083 : 0.083); q.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, m.clone().negate(), z)); q.scale.x = A.distanceTo(B); }); });
      } else if (tipo === 'enPies') { // se mueve con los pies: placa, balón, rodillo de máquina, toalla
        const m = EQ[o.obj](o); this.eq.add(m); this.mov.push(() => { const p = this.fig.pos('footL').clone().add(this.fig.pos('footR')).multiplyScalar(0.5), d = V(o.d || [0, 0, 0]); if (o.gira) { const a = this.fig.pos('shinL'), e = this.fig.pos('footL'), v = e.clone().sub(a).normalize(); p.addScaledVector(v, -0.07).addScaledVector(V(1, 0, 0).cross(v), o.gira); } if (o.y !== undefined) p.y = o.y; m.position.copy(p).add(d); if (o.rx) m.rotation.x = o.rx * RAD; });
      } else if (tipo === 'enCadera') {
        const m = EQ[o.obj](o); this.eq.add(m); this.mov.push(() => { m.position.z = this.fig.pos('hips').z; });
      } else if (tipo === 'bielas') {
        const m = EQ.bielas(); m.position.copy(V(o.p)); this.eq.add(m); this.mov.push(() => { const p = this.fig.pos('footL'); m.rotation.x = Math.atan2(p.z - 0.01 - o.p[2], p.y - 0.055 - o.p[1]); });
      } else if (tipo === 'palancas') { // empuñaduras de máquina: de un punto alto o bajo a cada mano
        for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, m = malla(new T.CylinderGeometry(0.018, 0.018, 1, 12), M.blanco), h = cil(0.02, 0.17, M.tapiz); this.eq.add(m, h); this.mov.push(() => { const q = this.fig.agarre(s), A = V(o.de[0] * g, o.de[1], o.de[2]), B = q.c.clone().add(V(0, o.pasa ?? 0.09, 0)); m.scale.y = A.distanceTo(B); orientar(m, A, B); h.position.copy(q.c); }); }
        if (o.pedales) for (const s of ['L', 'R']) { const c = redondo(0.13, 0.03, 0.34, M.tapiz, 0, 0, 0, 0.012), r = malla(new T.CylinderGeometry(0.018, 0.018, 1, 12), M.blanco); this.eq.add(c, r); this.mov.push(() => { const p = this.fig.pos('foot' + s); c.position.copy(p).add(V(0, -0.088, 0.07)); const A = V(p.x * 0.8, 0.36, 0.72), B = c.position.clone().add(V(0, -0.03, 0)); r.scale.y = A.distanceTo(B); orientar(r, A, B); }); }
      } else if (tipo === 'toallaPie') { // de las manos al pie más alto
        for (const s of ['L', 'R']) { const m = malla(new T.BoxGeometry(0.05, 1, 0.012), M.crema); this.eq.add(m); this.mov.push(() => { const a = this.fig.agarre(s).c, l = this.fig.pos('toeL'), r = this.fig.pos('toeR'), B = l.y > r.y ? l : r; m.scale.y = a.distanceTo(B); orientar(m, a, B); }); }
      } else if (tipo === 'cable' || tipo === 'banda') { // desde un punto fijo (o el pie) a las manos
        const f = o.r || (tipo === 'banda' ? 0.008 : 0.004), mt = o.mat ? M[o.mat] : tipo === 'banda' ? M.banda : M.cromo;
        const ls = o.manos === 'entre' ? [0] : o.junto ? [0] : [0, 1];
        for (const k of ls) {
          const m = malla(new T.CylinderGeometry(f, f, 1, 8), mt); this.eq.add(m);
          this.mov.push(() => {
            const a = this.fig.agarre('L').c, b = this.fig.agarre('R').c; let A, B;
            if (o.manos === 'entre') { A = a; B = b; } else { B = o.junto ? a.clone().lerp(b, 0.5) : k ? b : a; A = o.pie ? this.fig.pos('toe' + (k ? 'R' : 'L')).clone().add(V(0, -0.03, -0.05)) : V(o.de); if (!o.pie && !o.junto && o.sep) A.x += k ? -o.sep : o.sep; }
            m.scale.set(1, A.distanceTo(B), 1); orientar(m, A, B);
          });
        }
      } else if (tipo === 'landmine') { // barra apoyada en una esquina: del punto fijo a las manos
        const m = grupo(cil(0.0145, 1, M.cromo)), d = grupo(disco(o.r || 0.19, 0.04, 0)), z = grupo(cil(0.024, 0.3, M.cromo)), A = V(o.de || [0, 0.05, 1.5]), b = caja(0.16, 0.08, 0.16, M.negro, A.x, 0.04, A.z); this.eq.add(m, d, z, b);
        this.mov.push(() => { const F = this.fig, a = F.agarre('L').c, c = F.agarre('R').c, B = o.mano ? (o.mano === 'L' ? a : c).clone() : a.clone().lerp(c, 0.5), n = B.clone().sub(A).normalize(); B.addScaledVector(n, 0.06); m.scale.y = A.distanceTo(B); orientar(m, A, B); d.position.copy(B).addScaledVector(n, -(o.disco ?? 0.26)); d.quaternion.copy(m.quaternion); z.position.copy(B).addScaledVector(n, -0.15); z.quaternion.copy(m.quaternion); });
      } else if (tipo === 'handgrip') { // se cierra con la mano izquierda
        const ms = [1.7, 1.3, 0.9, 0.45, 0.05].map((ab) => { const m = EQ.handgrip({ ab }); m.scale.setScalar(1.05); this.eq.add(m); return m; });
        this.mov.push(() => { const q = this.fig.agarre('L'), g = this.fig.pose?.aL?.g ?? 0.9, i = Math.max(0, Math.min(4, Math.round((g - 0.55) / 0.4 * 4))), y = q.eje.clone().multiplyScalar(o.inv ? 1 : -1), x = q.n.clone(), z = x.clone().cross(y).normalize(); if (y.y < 0) { y.negate(); z.negate(); } x.copy(y).cross(z); ms.forEach((m, j) => { m.visible = j === i; m.position.copy(q.c).addScaledVector(q.d, 0.012); m.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, y, z)); }); });
      } else if (tipo === 'bandaPie') { // banda larga de la barra a un pie
        const l = [0, 1].map(() => { const m = malla(new T.BoxGeometry(0.03, 1, 0.006), M.rojo); this.eq.add(m); return m; }), A = V(o.de || [0, 2.18, 0]);
        this.mov.push(() => { const p = this.fig.pos('footL').clone().lerp(this.fig.pos('toeL'), 0.55).add(V(0, -0.035, 0)); l.forEach((m, k) => { const a = A.clone().add(V(0, 0, k ? 0.02 : -0.02)), b = p.clone().add(V(k ? 0.055 : -0.055, 0, 0)); m.scale.y = a.distanceTo(b); orientar(m, a, b); }); });
      } else if (tipo === 'anillas') {
        for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, m = malla(new T.BoxGeometry(0.028, 1, 0.005), M.negro), a = EQ.aro(), A = V(g * (o.sep ?? 0.22), 2.4, o.z || 0); this.eq.add(m, a); this.mov.push(() => { const q = this.fig.agarre(s), up = A.clone().sub(q.c).normalize(), x = q.eje.clone().addScaledVector(up, -q.eje.dot(up)).normalize(); a.position.copy(q.c); a.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(x, up, x.clone().cross(up))); const B = q.c.clone().addScaledVector(up, 0.19); m.scale.y = A.distanceTo(B); orientar(m, A, B); }); }
      } else if (tipo === 'soportes') {
        for (const s of ['L', 'R']) { const m = EQ.soporte(); this.eq.add(m); this.mov.push(() => { m.position.copy(this.fig.agarre(s).c); m.position.y = 0.137; }); }
      } else if (tipo === 'rodillas') { // almohadillas junto a las rodillas (lado 1 por fuera, -1 por dentro) o encima
        for (const s of ['L', 'R']) { const g = s === 'L' ? 1 : -1, m = o.encima ? redondo(0.17, 0.09, 0.16, M.tapiz, 0, 0, 0, 0.035) : EQ.cojin(), b = malla(new T.CylinderGeometry(0.018, 0.018, 1, 12), M.blanco); this.eq.add(m, b);
          this.mov.push(() => { const p = this.fig.pos('shin' + s).clone(); if (o.encima) { p.add(V(0, 0.105, -0.05)); m.position.copy(p); const A = V(0, p.y, 0.68); b.scale.y = A.distanceTo(p); orientar(b, A, p); } else { p.lerp(this.fig.pos('thigh' + s), 0.12).add(V(g * o.lado * 0.115, 0, 0)); m.position.copy(p); m.rotation.y = Math.atan2(this.fig.pos('shin' + s).x - this.fig.pos('thigh' + s).x, 0.42); const A = V(g * 0.1, 0.3, 0.1), B = p.clone().add(V(g * o.lado * 0.05, -0.08, 0)); b.scale.y = A.distanceTo(B); orientar(b, A, B); } }); }
      } else if (tipo === 'ondas') { // cuerdas de batalla: del anclaje a cada mano, con una onda que avanza
        const N = 26, A = V(o.de || [0, 0.05, 2.3]);
        for (const s of ['L', 'R']) { const seg = Array.from({ length: N }, () => { const m = malla(new T.CylinderGeometry(0.017, 0.017, 1, 8), M.negro); this.eq.add(m); return m; }), fa = s === 'L' ? 0 : o.par ? 0 : Math.PI, g = s === 'L' ? 1 : -1;
          this.mov.push((u) => { const H = this.fig.agarre(s).c, pt = (j) => { const q = j / N, c = H.clone().lerp(A, q); c.x += g * 0.1 * Math.sin(q * Math.PI); c.y = Math.max(0.018, H.y * (1 - q) ** 2.1 + 0.03 + Math.cos(u * Math.PI * 2 - q * 15 + fa) * 0.15 * Math.sin(Math.min(1, q * 2.6) * Math.PI / 2) * (1 - q) ** 0.7); return c; }; seg.forEach((m, j) => { const a = pt(j), b = pt(j + 1); m.scale.y = a.distanceTo(b) * 1.08; orientar(m, a, b); }); }); }
        const an = grupo(caja(0.16, 0.06, 0.12, M.negro, A.x, 0.03, A.z)); this.eq.add(an);
      } else if (tipo === 'cuerda') { // saltar la cuerda
        const N = 28, geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(new Float32Array((N + 1) * 3), 3));
        const seg = Array.from({ length: N }, () => { const m = malla(new T.CylinderGeometry(0.0055, 0.0055, 1, 6), M.banda); this.eq.add(m); return m; });
        this.mov.push((u) => { const a = this.fig.agarre('L').c, b = this.fig.agarre('R').c, w = u * Math.PI * 2 + Math.PI * 0.9; const pt = (j) => { const q = j / N, c = Math.sin(q * Math.PI) ** 0.55; return a.clone().lerp(b, q).add(V(0, Math.cos(w) * 1.0 * c, Math.sin(w) * 0.95 * c)); }; seg.forEach((m, j) => { const A = pt(j), B = pt(j + 1); m.scale.y = A.distanceTo(B) * 1.05; orientar(m, A, B); }); });
      } else {
        const m = EQ[tipo](o); if (o.p) m.position.add(V(o.p)); if (o.ry) m.rotation.y = o.ry * RAD; this.eq.add(m);
      }
    }
  }

  cuadro(t) {
    const w = this.total; let u = ((t % w) + w) % w; const f = u / w;
    let j = 0; while (j < this.sec.length - 1 && u >= this.sec[j][1]) { u -= this.sec[j][1]; j++; }
    const [A, d] = this.sec[j], B = this.sec[(j + 1) % this.sec.length][0];
    const p = A === B ? A : mez(A, B, suave(Math.min(1, u / d)));
    this.fig.posar(p); for (const m of this.mov) m(f);
    this.fase = f;
  }

  encuadrar() {
    const a = this.az * RAD, e = this.elv * RAD, dir = V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e));
    const t = Math.tan((this.cam.fov / 2) * RAD), asp = this.cam.aspect, b = this.caja;
    const der = V(Math.cos(a), 0, -Math.sin(a)), arr = dir.clone().cross(der); let dist = 0;
    for (let k = 0; k < 8; k++) {
      const p = V(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z).sub(this.centro);
      dist = Math.max(dist, p.dot(dir) + Math.max(Math.abs(p.dot(der)) / (t * asp), Math.abs(p.dot(arr)) / t));
    }
    dist = (dist * 1.0) / this.zoom;
    this.cam.position.copy(this.centro).addScaledVector(dir, dist); this.cam.lookAt(this.centro);
    this.sol.position.copy(this.centro).addScaledVector(der, -1.6).addScaledVector(dir, 2.2).add(V(0, 3.4, 0)); this.sol.target.position.copy(this.centro);
    this.rim.position.copy(this.centro).addScaledVector(der, 2.4).addScaledVector(dir, -2.4).add(V(0, 1.4, 0)); this.rim.target.position.copy(this.centro);
  }
  render() { this.encuadrar(); this.ren.render(this.esc, this.cam); }

  montar(el) {
    if (this.can.parentNode !== el) el.prepend(this.can);
    this.el = el; this.ro?.disconnect(); this.ro = new ResizeObserver(() => this.tam()); this.ro.observe(el); this.tam();
    if (!this.raf) { this.ant = 0; this.raf = requestAnimationFrame(this._bucle); }
  }
  desmontar() { cancelAnimationFrame(this.raf); this.raf = 0; this.ro?.disconnect(); this.can.remove(); this.el = null; }
  tam(w, h, dpr = Math.min(2, devicePixelRatio || 1)) {
    w ??= this.el?.clientWidth; h ??= this.el?.clientHeight; if (!w || !h) return;
    this.ren.setPixelRatio(dpr); this.ren.setSize(w, h, false); this.cam.aspect = w / h; this.cam.updateProjectionMatrix();
    if (this.an) this.render();
  }
  _bucle(t) {
    this.raf = requestAnimationFrame(this._bucle);
    if (!this.can.isConnected) { this.desmontar(); return; }
    if (document.hidden || !this.an) return;
    const dt = Math.min(0.05, (t - (this.ant || t)) / 1000); this.ant = t;
    if (!this.pausa) this.t += dt * this.vel;
    if (this.autogiro && !this.toca) this.az += dt * this.autogiro;
    this.fig.pulso.value = 0.5 + 0.5 * Math.sin(t / 380);
    this.cuadro(this.t); this.render();
  }
  _gestos() {
    const c = this.can, pts = new Map(); let d0 = 0, z0 = 1, mv = 0;
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', (e) => { pts.set(e.pointerId, [e.clientX, e.clientY]); this.toca = true; mv = 0; if (pts.size === 2) { const [a, b] = [...pts.values()]; d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); z0 = this.zoom; } try { c.setPointerCapture(e.pointerId); } catch { /* */ } });
    c.addEventListener('pointermove', (e) => {
      const p = pts.get(e.pointerId); if (!p) return; const dx = e.clientX - p[0], dy = e.clientY - p[1]; mv += Math.abs(dx) + Math.abs(dy); pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 2) { const [a, b] = [...pts.values()]; this.zoom = Math.min(2.6, Math.max(0.8, (z0 * Math.hypot(a[0] - b[0], a[1] - b[1])) / (d0 || 1))); } else { this.az -= dx * 0.5; if (e.pointerType === 'mouse') this.elv = Math.min(60, Math.max(-5, this.elv + dy * 0.3)); }
    });
    const fin = (e) => { if (pts.delete(e.pointerId) && mv < 8 && e.type === 'pointerup') this.alTocar?.(this.musculoEn(e.clientX, e.clientY)); if (!pts.size) this.toca = false; };
    c.addEventListener('pointerup', fin); c.addEventListener('pointercancel', fin);
  }

  /** músculo bajo un punto de la pantalla */
  musculoEn(x, y) {
    const r = this.can.getBoundingClientRect(), rc = new T.Raycaster();
    rc.setFromCamera(new T.Vector2(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1), this.cam);
    const m = this.fig.meshes[0]; m.boundingSphere = null; m.boundingBox = null; const h = rc.intersectObject(m)[0]; if (!h) return null;
    if (!this._ids) { const c = document.createElement('canvas'), im = this.fig.meshes[0].material && this._img; c.width = c.height = 2048; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); this._ids = g; }
    const id = this._ids.getImageData(Math.floor(h.uv.x * 2048), Math.floor((1 - h.uv.y) * 2048), 1, 1).data[0], n = this.fig.info.regions[id];
    return Object.keys(MUSCULOS).find((k) => MUSCULOS[k].r.includes(n)) || null;
  }
}

export const POSE_MAPA = { h: [0, 0.935, 0], f: { p: [0.13, 0.072, 0], r: [0, 14, 0] }, a: { p: [0.2, -0.47, 0.06], el: [0.25, 0, -1], pm: [-0.75, 0, 0.7], g: 0.25 } };

let unico = null, sexoActual = 'm';
export const ponerFigura = (s) => { sexoActual = s === 'f' ? 'f' : 'm'; };
/** Visor compartido (un solo contexto WebGL en toda la app) */
export async function visor() {
  const s = sexoActual, r = await cargarRecursos(s);
  if (!unico) { unico = new Visor(r); unico._img = r.ids.image; } else if (unico.sexo !== s && s === sexoActual) unico.vestir(r);
  return unico;
}
