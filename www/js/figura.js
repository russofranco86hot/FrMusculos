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

let recursos = null;
export function cargarRecursos() {
  recursos ??= (async () => {
    const u = (f) => new URL('../model/' + f, import.meta.url).href;
    const tex = (f) => new T.TextureLoader().loadAsync(u(f));
    const [info, bin, ids, det] = await Promise.all([
      fetch(u('body.json')).then((r) => r.json()),
      fetch(u('body.bin')).then((r) => r.arrayBuffer()),
      tex('regiones.png'), tex('detalle.png')]);
    ids.magFilter = ids.minFilter = T.NearestFilter; ids.generateMipmaps = false;
    det.anisotropy = 4;
    const A = {}, tipo = { f4: Float32Array, i2: Int16Array, u2: Uint16Array, u1: Uint8Array };
    for (const [k, [t, o, n]] of Object.entries(info.attrs)) A[k] = new tipo[t](bin, o, n);
    return { info, A, ids, det };
  })();
  return recursos;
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

/* ---------- figura ---------- */
export class Figura {
  constructor(r) {
    const { info, A } = r;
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
    const mat = new T.MeshStandardMaterial({ roughness: 0.62, metalness: 0, bumpMap: r.det, bumpScale: 1.5 });
    mat.onBeforeCompile = (s) => {
      Object.assign(s.uniforms, { uIds: { value: r.ids }, uPal: { value: this.palTex }, uPulso: this.pulso });
      s.fragmentShader = s.fragmentShader
        .replace('#include <common>', `#include <common>
          uniform sampler2D uIds, uPal; uniform float uPulso;
          vec4 reg(vec2 u){ vec4 c=texture2D(uPal, vec2((floor(texture2D(uIds,u).r*255.+.5)+.5)/64., .5)); return vec4(pow(c.rgb,vec3(2.2)),c.a); }`)
        .replace('#include <map_fragment>', `
          vec2 fx=dFdx(vBumpMapUv)*.33, fy=dFdy(vBumpMapUv)*.33; vec2 u0=vBumpMapUv;
          vec4 hl=(reg(u0)+reg(u0+fx+fy)+reg(u0+fx-fy)+reg(u0-fx+fy)+reg(u0-fx-fy))*.2;
          vec3 dt=texture2D(bumpMap,u0).rgb;
          vec3 piel=vec3(.46,.27,.175);
          float pelo=step(.9,hl.b*step(hl.a,.02)*step(hl.r,.02));
          piel=mix(piel,vec3(.022,.018,.016),pelo);
          vec3 tela=vec3(.030,.036,.055);
          vec3 c=mix(piel,tela,dt.b);
          float on=hl.a*(.86+.14*uPulso);
          c=mix(c,hl.rgb,on);
          c*=mix(.5,1.04,mix(dt.r,1.,max(pelo,dt.b*(1.-hl.a))));
          diffuseColor.rgb=c; float encendido=on*dt.r;`)
        .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=hl.rgb*encendido*.22*uPulso;');
    };
    this.obj = new T.Group();
    this.bones = this.rest.map(() => new T.Bone());
    this.bones.forEach((b) => this.obj.add(b));
    this.skel = new T.Skeleton(this.bones, this.rest.map((p) => new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)));
    this.meshes = [new T.SkinnedMesh(geo(0), mat), new T.SkinnedMesh(ge, new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.2 }))];
    for (const m of this.meshes) { m.bind(this.skel, new T.Matrix4()); m.frustumCulled = false; m.castShadow = true; this.obj.add(m); }
    this.meshes[0].receiveShadow = true;
    this.Q = this.rest.map(() => new T.Quaternion()); this.P = this.rest.map((p) => p.clone());
    this._reposo();
    this.resaltar({});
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
    const { Q, P, i, rest } = this;
    P[i.hips].fromArray(o.h); Q[i.hips].copy(eul(o.hr));
    for (const [n, p, e] of [['spine', 'hips', o.sp], ['chest', 'spine', o.ch], ['neck', 'chest', o.nk.map((v) => v / 2)], ['head', 'neck', o.nk.map((v) => v / 2)]]) {
      const k = this.fk(n); Q[k].copy(Q[i[p]]).multiply(eul(e));
    }
    const qc = Q[i.chest];
    for (const s of ['L', 'R']) this._brazo(s, o[s], o, qc);
    for (const s of ['L', 'R']) this._pierna(s, s === 'L' ? o.fL : o.fR);
    this.bones.forEach((b, k) => { b.position.copy(P[k]); b.quaternion.copy(Q[k]); });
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
};
const malla = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; return o; };
const cil = (r, l, m, seg = 20) => malla(new T.CylinderGeometry(r, r, l, seg), m); // eje Y
const caja = (a, b, c, m, x, y, z) => malla(new T.BoxGeometry(a, b, c), m, x, y, z);
const tubo = (a, b, r, m) => { const A = V(a), B = V(b), o = cil(r, A.distanceTo(B), m); orientar(o, A, B); return o; };
function orientar(o, A, B) { o.position.copy(A).lerp(B, 0.5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.clone().sub(A).normalize()); }
const grupo = (...o) => { const g = new T.Group(); g.add(...o); return g; };
const disco = (r, a, y) => { const o = grupo(cil(r, a, M.negro, 32), cil(r * 0.72, a + 0.004, M.tapiz, 32), cil(r * 0.2, a + 0.008, M.cromo, 20)); o.position.y = y; return o; };

const EQ = {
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
  escalon: ({ h = 0.4 } = {}) => grupo(caja(0.62, h, 0.42, M.tapiz, 0, h / 2, 0), caja(0.64, 0.025, 0.44, M.azul, 0, h - 0.0125, 0)),
  pared: () => { const m = malla(new T.BoxGeometry(1.7, 2, 0.04), new T.MeshStandardMaterial({ color: 0x3a4150, roughness: 0.95 }), 0, 1, 0); return m; },
  torre: ({ h = 2.1 } = {}) => grupo(caja(0.09, h, 0.09, M.negro, 0, h / 2, 0), caja(0.5, 0.05, 0.4, M.negro, 0, 0.025, 0), ...[0, 1, 2, 3, 4, 5, 6].map((k) => caja(0.26, 0.05, 0.11, k < 3 ? M.cromo : M.tapiz, 0, 0.12 + k * 0.056, -0.08))),
  racks: ({ h = 2.25, w = 0.62 } = {}) => grupo(...[-w, w].flatMap((x) => [caja(0.055, h, 0.055, M.negro, x, h / 2, 0), caja(0.055, 0.04, 0.7, M.negro, x, 0.02, 0)])),
  asientoPolea: () => grupo(caja(0.34, 0.07, 0.36, M.tapiz, 0, 0.45, 0), tubo([0, 0, 0], [0, 0.42, 0], 0.03, M.blanco)),
};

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
    this.fig = new Figura(r); this.esc.add(this.fig.obj);
    this.eq = new T.Group(); this.esc.add(this.eq); this.mov = [];
    this.az = 35; this.elv = 10; this.zoom = 1; this.t = 0; this.vel = 1; this.pausa = false; this.centro = V(0, 0.9, 0); this.radio = 1; this.autogiro = 0;
    this._gestos();
    this._bucle = this._bucle.bind(this);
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
    this.caja = b; b.getCenter(this.centro); this.cuadro(0);
  }

  estatico(mapa, { az = 0, elv = 4, pose = POSE_MAPA, col } = {}) {
    this.ejercicio({ k: [pose], az, elv }, {}); this.fig.resaltar(mapa, col); this.render();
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
      } else if (tipo === 'cable' || tipo === 'banda') { // desde un punto fijo (o el pie) a las manos
        const f = o.r || (tipo === 'banda' ? 0.008 : 0.004), mt = tipo === 'banda' ? M.banda : M.cromo;
        const ls = o.manos === 'entre' ? [0] : o.junto ? [0] : [0, 1];
        for (const k of ls) {
          const m = malla(new T.CylinderGeometry(f, f, 1, 8), mt); this.eq.add(m);
          this.mov.push(() => {
            const a = this.fig.agarre('L').c, b = this.fig.agarre('R').c; let A, B;
            if (o.manos === 'entre') { A = a; B = b; } else { B = o.junto ? a.clone().lerp(b, 0.5) : k ? b : a; A = o.pie ? this.fig.pos('toe' + (k ? 'R' : 'L')).clone().add(V(0, -0.03, -0.05)) : V(o.de); if (!o.pie && !o.junto && o.sep) A.x += k ? -o.sep : o.sep; }
            m.scale.set(1, A.distanceTo(B), 1); orientar(m, A, B);
          });
        }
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

let unico = null;
/** Visor compartido (un solo contexto WebGL en toda la app) */
export async function visor() {
  if (!unico) { const r = await cargarRecursos(); unico = new Visor(r); unico._img = r.ids.image; }
  return unico;
}
