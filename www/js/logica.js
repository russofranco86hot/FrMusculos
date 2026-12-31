// Estado guardado, perfil, generador de entrenamientos, plan de comidas y progreso.
import { EJ, POR_ID, AREAS, posible } from './ejercicios.js';
import { RECETAS, REC, DIETAS, COMIDAS, lleva, macros } from './comidas.js';

const CLAVE = 'frmusculos-1';
const INICIAL = {
  v: 1, perfil: null, historial: [], pesos: [], cargas: {}, comidas: {}, agua: {}, extra: {}, compra: {}, desafios: {}, rutinas: [], favoritos: [], medidas: [], inventario: {},
  ajustes: { voz: true, sonido: true, vibrar: true, avisos: true, cuenta: 5, tema: 'm' }, plan: null, hoy: null,
};
export let S = structuredClone(INICIAL);
export function cargar() { try { const d = JSON.parse(localStorage.getItem(CLAVE)); if (d) S = adapta(d); } catch { /* sin almacenamiento */ } return S; }
/** completa lo guardado por versiones anteriores */
function adapta(d) {
  const s = { ...structuredClone(INICIAL), ...d, ajustes: { ...INICIAL.ajustes, ...d.ajustes } }, h = s.ajustes.aviso;
  if (d.perfil && d.ajustes?.avisos === undefined) { s.ajustes.avisos = !!h; if (h) s.perfil.franja = { id: 'propia', de: h, a: masHoras(h, 2) }; }
  delete s.ajustes.aviso; return s;
}
export const masHoras = (h, n) => { const [a, b] = h.split(':').map(Number), m = Math.min(1439, a * 60 + b + n * 60); return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; };
let trasGuardar = null;
export const alGuardar = (f) => { trasGuardar = f; };
export function guardar() { let ok = true; try { localStorage.setItem(CLAVE, JSON.stringify(S)); } catch { ok = false; } trasGuardar?.(); return ok; }
export function reemplazar(d) {
  if (!d || typeof d !== 'object' || !Array.isArray(d.historial) || !d.perfil) throw new Error('El archivo no es una copia de FrMúsculos.');
  S = adapta(d); guardar();
}
export function borrarTodo() { S = structuredClone(INICIAL); guardar(); }

/* ---------- fechas ---------- */
export const DIA = 864e5;
export const iso = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const deIso = (s) => { const [a, m, d] = s.split('-').map(Number); return new Date(a, m - 1, d); };
export const masDias = (s, n) => { const d = deIso(s); d.setDate(d.getDate() + n); return iso(d); };
export const lunes = (s = iso()) => masDias(s, -((deIso(s).getDay() + 6) % 7));
export const difDias = (a, b) => Math.round((deIso(b) - deIso(a)) / DIA);

/* ---------- azar con semilla ---------- */
export function azar(sem) { let h = 2166136261; for (const c of String(sem)) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return () => { h = Math.imul(h ^ (h >>> 15), h | 1); h ^= h + Math.imul(h ^ (h >>> 7), h | 61); return ((h ^ (h >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- nutrición ---------- */
export const pesoActual = () => S.pesos.at(-1)?.kg ?? S.perfil?.peso ?? 70;
export function objetivos(p = S.perfil, kg = pesoActual()) {
  const tmb = 10 * kg + 6.25 * p.altura - 5 * p.edad + (p.sexo === 'm' ? 5 : -161);
  const gasto = tmb * (p.dias <= 3 ? 1.4 : p.dias <= 5 ? 1.5 : 1.6), imc = kg / (p.altura / 100) ** 2;
  let f = { perder: 0.82, tonificar: 0.92, ganar: 1.1, salud: 1 }[p.meta], nota = '';
  if (f < 1 && p.edad < 18) { f = 1; nota = 'Al ser menor de 18 no aplicamos déficit de calorías. Consulta con un profesional.'; }
  if (f < 1 && imc < 18.5) { f = 1; nota = 'Tu peso está por debajo de lo recomendado, así que no aplicamos déficit.'; }
  const k = Math.round(Math.max(gasto * f, p.sexo === 'm' ? 1500 : 1300) / 10) * 10;
  const ref = Math.min(kg, 27 * (p.altura / 100) ** 2); // evita metas de proteína excesivas
  const prot = Math.round(ref * { perder: 1.9, tonificar: 1.8, ganar: 1.8, salud: 1.4 }[p.meta]), g = Math.round((k * 0.28) / 9);
  return { k, p: prot, g, h: Math.round((k - prot * 4 - g * 9) / 4), tmb: Math.round(tmb), gasto: Math.round(gasto), imc, nota, agua: Math.min(14, Math.max(6, Math.round((kg * 33) / 250))) };
}
export function recetasPara(c, p = S.perfil) {
  const no = (DIETAS[p.dieta]?.sin || '') + (p.evitar || []).join(''), propios = p.evitarMas || [];
  const l = RECETAS.filter((r) => (!c || r.c.includes(c)) && ![...r.x].some((q) => no.includes(q)) && !propios.some((t) => lleva(r, t)));
  return l;
}
export function menu(dia) {
  const o = objetivos();
  let m = S.comidas[dia];
  if (!m) {
    const rnd = azar(dia + (S.perfil.semilla || '')), usadas = new Set();
    for (let i = 1; i <= 2; i++) { const a = S.comidas[masDias(dia, -i)]; if (a) for (const c in a) usadas.add(a[c].r); }
    m = {};
    for (const [c, , f] of COMIDAS) {
      const todas = recetasPara(c); let l = todas.filter((r) => !usadas.has(r.id)); if (l.length < 2) l = todas; if (!l.length) continue;
      // entre varias al azar, la que mejor cubre la proteína
      const cand = Array.from({ length: Math.min(3, l.length) }, () => l[Math.floor(rnd() * l.length)]);
      const quiere = (o.p / o.k); cand.sort((a, b) => Math.abs(a.m.p / a.m.k - quiere) - Math.abs(b.m.p / b.m.k - quiere));
      m[c] = { r: cand[0].id, ok: 0 }; usadas.add(cand[0].id);
    }
    S.comidas[dia] = m; guardar();
  }
  const out = [];
  for (const [c, n, f] of COMIDAS) if (m[c] && REC[m[c].r]) { const r = REC[m[c].r], x = m[c].f ?? Math.min(2.4, Math.max(0.5, Math.round(((o.k * f) / r.m.k) * 20) / 20)); out.push({ c, n, r, f: x, ok: m[c].ok, m: macros(r.ing, x) }); }
  return out;
}
export function cambiarPlato(dia, c, id) {
  const l = recetasPara(c); if (!l.length) return;
  if (!id) { const i = l.findIndex((r) => r.id === S.comidas[dia][c].r); id = l[(i + 1) % l.length].id; }
  S.comidas[dia][c] = { r: id, ok: 0 }; guardar();
}
export function comerPlato(dia, c) { const m = menu(dia).find((x) => x.c === c), q = S.comidas[dia][c]; q.ok = q.ok ? 0 : 1; if (q.ok) q.f = m.f; else delete q.f; guardar(); }
export function consumido(dia) {
  const t = { k: 0, p: 0, h: 0, g: 0 };
  if (S.comidas[dia]) for (const x of menu(dia)) if (x.ok) for (const q in t) t[q] += x.m[q];
  for (const e of S.extra[dia] || []) for (const q in t) t[q] += e[q] || 0;
  return t;
}
export function listaCompra(desde, dias = 7) {
  const t = {}; for (let i = 0; i < dias; i++) for (const x of menu(masDias(desde, i))) for (const [k, g] of x.r.ing) t[k] = (t[k] || 0) + g * x.f;
  return t;
}

/* ---------- generador de entrenamientos ---------- */
export const TIPOS = { fuerza: 'Fuerza', cardio: 'Cardio', movilidad: 'Recuperación' };
const CAL = ['circulos_brazos', 'rotacion_torso', 'gato_vaca', 'talones_gluteo', 'rodillas_altas', 'saltos_tijera'];
const ENF = ['estir_isquios', 'estir_cuadriceps', 'estir_pecho', 'postura_nino', 'estir_triceps', 'mariposa', 'cobra', 'estir_flexor', 'perro_boca_abajo'];
const segSerie = (e, x) => (e.s ? x.v : x.v * 3.2) * (e.u && e.s ? 2 : e.u ? 1.8 : 1);
export const descansos = [15, 30, 45, 60, 75, 90, 120, 150, 180];
export function duracion(b) { return b.reduce((t, x) => t + x.series * (segSerie(POR_ID[x.id], x) + 8) + Math.max(0, x.series - 1) * x.desc + x.desc * 0.8, 0) / 60; }
export function kcalDe(b, kg = pesoActual()) { return Math.round(b.reduce((t, x) => { const e = POR_ID[x.id], act = (x.series * segSerie(e, x)) / 3600, des = (x.series * x.desc) / 3600; return t + kg * (e.met * act + 2.5 * des); }, 0)); }

export function musculosDe(b) {
  const t = {}; for (const x of b) for (const [m, v] of Object.entries(POR_ID[x.id].m)) t[m] = (t[m] || 0) + v * x.series;
  return Object.entries(t).sort((a, b2) => b2[1] - a[1]);
}

/** o: {tipo, equipo[], min, areas[], dif 0-2, desc|null, cal, enf, nombre, semilla, semana} */
export function generar(o) {
  const rnd = azar(o.semilla ?? Math.random()), dif = o.dif ?? 1, nivMax = Math.min(3, dif + 1 + (dif === 2 ? 0 : o.tipo === 'movilidad' ? 2 : 0));
  const objetivo = o.areas?.length && !o.areas.includes('completo') ? [...new Set(o.areas.flatMap((a) => AREAS[a].m))] : null;
  const fat = fatiga();
  let pool = EJ.filter((e) => posible(e, o.equipo) && e.niv <= nivMax);
  if (o.tipo === 'cardio') pool = pool.filter((e) => e.t === 'cardio');
  else if (o.tipo === 'movilidad') pool = pool.filter((e) => e.t === 'movilidad');
  else pool = pool.filter((e) => e.t === 'fuerza');
  // etapas: primero los que trabajan el área como músculo principal; si falta tiempo, los que la trabajan menos
  const todos = pool, etapas = objetivo ? [1, 0.6, 0.3].map((u) => todos.filter((e) => objetivo.some((m) => (e.m[m] || 0) >= u))) : [todos];
  while (etapas.length && !etapas[0].length) etapas.shift();
  if (!etapas.length) return null;
  if (objetivo) etapas.push(todos);
  pool = etapas.shift();
  const cubrir = objetivo || ['cuadriceps', 'pecho', 'dorsal', 'gluteos', 'delt_lat', 'abdomen', 'isquios', 'triceps', 'biceps', 'espalda_alta', 'lumbar', 'oblicuos', 'gemelos'];
  const cal = [], enf = [], nCE = o.min <= 7 ? 1 : o.min <= 15 ? 2 : o.min <= 20 ? 3 : 4;
  if (o.cal) { const l = CAL.filter((i) => POR_ID[i].niv <= nivMax); for (let i = 0; i < nCE; i++) cal.push({ id: l.splice(Math.floor(rnd() * l.length), 1)[0], series: 1, v: 30, desc: 5, fase: 'cal' }); }
  if (o.enf) { const l = [...ENF].sort((a, b) => punt(b) - punt(a) + (rnd() - 0.5) * 0.4); function punt(i) { return objetivo ? objetivo.reduce((t, m) => t + (POR_ID[i].m[m] || 0), 0) : 0; } for (const id of l.slice(0, nCE)) enf.push({ id, series: 1, v: 30, desc: 5, fase: 'enf' }); }
  const main = [], cuenta = {}, usados = new Set();
  const descBase = o.desc ?? (o.tipo === 'movilidad' ? 8 : o.tipo === 'cardio' ? [30, 20, 15][dif] : [75, 60, 60][dif]);
  const meta = Math.max(2.5, o.min - duracion([...cal, ...enf])), semana = ((o.semana || 1) - 1) % 4; // 4 semanas: 3 de subida y 1 de descarga
  const series = o.tipo === 'movilidad' ? 1 : o.tipo === 'cardio' ? (o.min <= 10 ? 2 : 3) : o.min <= 7 ? 2 : semana === 3 ? 2 : dif === 2 ? 4 : 3;
  while (main.length < 14) {
    let mejor = null, mp = -1e9;
    for (const e of pool) {
      if (usados.has(e.id)) continue;
      let p = rnd() * (o.tipo === 'cardio' ? 4 : 2.2) - (o.evitar?.includes(e.id) ? 1.8 : 0);
      for (const [m, v] of Object.entries(e.m)) { if (cubrir.includes(m)) p += v * (1.6 / (1 + (cuenta[m] || 0))) * (m === cubrir[main.length % cubrir.length] ? 1.5 : 1); if (!objetivo) p -= (fat[m] || 0) * v * 0.9; }
      if (objetivo && o.areas.length > 1 && AREAS[o.areas[main.length % o.areas.length]].m.some((m) => e.m[m] >= 1)) p += 4; // reparte entre las zonas elegidas
      p /= 1 + Object.keys(e.m).length * 0.06;
      if (e.eq.length && o.tipo === 'fuerza') p += 0.7;           // aprovecha el equipo disponible
      if (e.niv === nivMax) p += 0.25; if (dif === 2 && e.niv === 1) p -= 0.5;
      const ant = main.at(-1); if (ant && ant.id.split('_')[0] === e.id.split('_')[0]) p -= 1.2;
      if (main.filter((x) => x.id.split('_')[0] === e.id.split('_')[0]).length > 1) p -= 1.5;
      if (p > mp) { mp = p; mejor = e; }
    }
    if (!mejor) { if (etapas.length && duracion(main) < meta * 0.62) { pool = etapas.shift(); continue; } break; }
    usados.add(mejor.id); for (const [m, v] of Object.entries(mejor.m)) cuenta[m] = (cuenta[m] || 0) + v;
    let v = mejor.r[dif]; if (!mejor.s && semana && semana < 3) v += semana; if (mejor.s && o.tipo !== 'movilidad' && semana < 3) v += semana * 5;
    const b = { id: mejor.id, series, v, desc: descBase, fase: 'main' };
    if (main.length && duracion([...main, b]) > meta * 1.08) { // ajusta la última con menos series
      while (b.series > 1 && duracion([...main, b]) > meta * 1.08) b.series--;
      if (duracion([...main, b]) <= meta * 1.12) main.push(b); break;
    }
    main.push(b);
  }
  // lo pesado primero
  if (o.tipo === 'fuerza') main.sort((a, b) => peso(b.id) - peso(a.id));
  // si falta tiempo, suma series
  for (let i = 0, k = 0; duracion(main) < meta * 0.88 && k < 60; k++, i = (i + 1) % main.length) if (main[i].series < (o.tipo === 'cardio' ? 14 : 6)) main[i].series++;
  while (main.length === 1 && main[0].series > 1 && duracion(main) > meta * 1.3) main[0].series--;
  const b = [...cal, ...main, ...enf];
  return { n: o.nombre || TIPOS[o.tipo || 'fuerza'], tipo: o.tipo || 'fuerza', b, o: { ...o, semilla: undefined } };
}
const peso = (id) => { const e = POR_ID[id]; return Object.values(e.m).reduce((a, b) => a + b, 0) + (e.kg || 0) * 3 + (/^(press|flexiones|sentadilla|remo|peso_muerto|dominadas|jalon|zancada|bulgara|hip|fondos)/.test(id) ? 2 : 0) - (['abdomen', 'oblicuos'].some((m) => e.m[m] === 1) ? 3 : 0); };

/** alternativas del mismo músculo para sustituir un ejercicio */
export function alternativas(id, equipo) {
  const e = POR_ID[id], pr = Object.keys(e.m).filter((m) => e.m[m] === 1);
  return EJ.filter((x) => x.id !== id && x.t === e.t && posible(x, equipo)).map((x) => [x, pr.reduce((t, m) => t + (x.m[m] || 0), 0) - Math.abs(x.niv - e.niv) * 0.2]).filter((q) => q[1] > 0.5).sort((a, b) => b[1] - a[1]).slice(0, 8).map((q) => q[0]);
}

/* ---------- plan semanal ---------- */
const SUP = ['pecho', 'espalda', 'hombros', 'biceps', 'triceps'], INF = ['cuadriceps', 'gluteos', 'isquios', 'gemelos', 'abdomen'];
const PLANES = {
  2: [['Cuerpo completo A', ['completo']], ['Cuerpo completo B', ['completo']]],
  3: [['Cuerpo completo A', ['completo']], ['Cuerpo completo B', ['completo']], ['Cuerpo completo C', ['completo']]],
  4: [['Tren superior', SUP], ['Tren inferior', INF], ['Empuje y abdomen', ['pecho', 'hombros', 'triceps', 'abdomen']], ['Piernas y espalda', ['espalda', 'gluteos', 'cuadriceps', 'isquios']]],
  5: [['Empuje', ['pecho', 'hombros', 'triceps']], ['Tirón', ['espalda', 'biceps', 'lumbar']], ['Piernas', INF], ['Tren superior', SUP], ['Glúteos y abdomen', ['gluteos', 'abdomen', 'isquios']]],
  6: [['Empuje A', ['pecho', 'hombros', 'triceps']], ['Tirón A', ['espalda', 'biceps', 'lumbar']], ['Piernas A', INF], ['Empuje B', ['hombros', 'pecho', 'triceps']], ['Tirón B', ['espalda', 'biceps', 'hombros']], ['Piernas B', ['gluteos', 'isquios', 'cuadriceps', 'abdomen']]],
};
export const semanaPlan = (d = iso()) => Math.max(1, Math.floor(difDias(lunes(S.plan?.inicio || d), d) / 7) + 1);
export const hechosSemana = (d = iso()) => { const a = lunes(d), b = masDias(a, 7); return S.historial.filter((h) => h.f >= a && h.f < b && !h.breve); };
export function sesionPlan(i, sem = semanaPlan()) {
  const p = S.perfil, l = PLANES[p.dias], [n, areas] = l[i % l.length];
  const cardio = p.meta === 'perder' && i % 2 === 1, evitar = i ? sesionPlan(i - 1, sem).b.filter((x) => x.fase === 'main').map((x) => x.id) : [];
  const s = generar({ tipo: 'fuerza', equipo: p.equipo, min: Math.max(5, p.min - (cardio ? 6 : 0)), areas, dif: p.nivel, cal: p.min >= 15, enf: p.min >= 20, nombre: n, semilla: `${p.semilla}-${i}-${Math.floor((sem - 1) / 4)}`, semana: sem, evitar });
  if (cardio && s) { const c = generar({ tipo: 'cardio', equipo: p.equipo, min: 6, dif: p.nivel, semilla: `c${i}${sem}` }); if (c) { const k = s.b.findIndex((x) => x.fase === 'enf'); s.b.splice(k < 0 ? s.b.length : k, 0, ...c.b); } }
  if (s) s.plan = i;
  return s;
}
/** sesión que toca hoy; se conserva aunque se reabra la app */
export function sesionHoy() {
  const f = iso(), sem = semanaPlan(), n = hechosSemana().filter((h) => h.plan != null).length;
  if (n >= S.perfil.dias) return null;
  if (S.hoy?.f === f && S.hoy.n === n) return S.hoy.s;
  const s = sesionPlan(n, sem); S.hoy = { f, n, s }; guardar(); return s;
}

/* ---------- días y horario ---------- */
const REPARTO = { 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 5], 5: [1, 2, 3, 4, 5], 6: [1, 2, 3, 4, 5, 6] };
export const FRANJAS = { manana: ['Mañana', '07:00', '10:00'], mediodia: ['Mediodía', '12:00', '14:00'], tarde: ['Tarde', '16:00', '19:00'], noche: ['Noche', '19:00', '22:00'] };
export const HORA_BASE = '09:00'; // aviso cuando no hay franja
/** días de la semana elegidos (0 = domingo), de lunes a domingo */
export const diasDe = (p = S.perfil) => [...(p.diasSem || REPARTO[p.dias])].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7));
/** hasta qué fecha no hace falta avisar: ya se entrenó hoy o la semana está completa */
export const libreHasta = () => { const f = iso(), h = hechosSemana(); return h.filter((x) => x.plan != null).length >= S.perfil.dias ? masDias(lunes(), 6) : h.some((x) => x.f === f) ? f : ''; };
/** próximo día de entrenamiento, hoy incluido */
export const proximoDia = () => { const l = libreHasta(), d = diasDe(); for (let i = 0; i < 15; i++) { const f = masDias(iso(), i); if (f > l && d.includes(deIso(f).getDay())) return f; } };
export const planSemana = () => PLANES[S.perfil.dias].map(([n], i) => ({ n, i }));

/* ---------- progreso ---------- */
export const nivelXp = () => { const xp = S.historial.reduce((t, h) => t + Math.round(h.min * 4 + 20), 0); let n = 1, q = 150, r = xp; while (r >= q) { r -= q; n++; q = Math.round(q * 1.18); } return { n, r, q, xp }; };
export function fatiga(ahora = Date.now()) { // 0 = recuperado, 1 = agotado
  const t = {};
  for (const h of S.historial.slice(-40)) {
    const hs = (ahora - h.t) / 36e5; if (hs > 120) continue;
    for (const [m, v] of Object.entries(h.m || {})) t[m] = (t[m] || 0) + Math.min(1, v / 9) * Math.max(0, 1 - hs / (['cuadriceps', 'gluteos', 'isquios', 'lumbar', 'dorsal'].includes(m) ? 72 : 54));
  }
  for (const m in t) t[m] = Math.min(1, t[m]); return t;
}
export function volumenSemana(d = iso()) { const t = {}; for (const h of hechosSemana(d)) for (const [m, v] of Object.entries(h.m || {})) t[m] = (t[m] || 0) + v; return t; }
export function racha() { // semanas seguidas cumpliendo la meta (la actual suma si ya hay algún entrenamiento)
  let n = hechosSemana().length ? 1 : 0, d = masDias(lunes(), -7); const meta = Math.max(1, Math.min(2, S.perfil.dias - 1));
  while (hechosSemana(d).length >= meta && n < 520) { n++; d = masDias(d, -7); } return n;
}
export const rm = (kg, reps) => kg * (1 + Math.min(reps, 12) / 30);
export function sugerencia(id) {
  const e = POR_ID[id]; if (!e.kg) return null;
  const casera = e.eq.includes('mancuernas|botellas') && S.perfil && !S.perfil.equipo.includes('mancuernas') && S.perfil.equipo.includes('botellas') && S.cre?.lugar !== 'gim';
  const u = S.cargas[id]?.at(-1), paso = e.eq.some((q) => /barra|polea|prensa|extensora|femoral|contractora|smith|hack|_maq|abductora|landmine/.test(q)) ? 2.5 : 1;
  if (!u && casera) return { kg: 1.5, motivo: 'Una botella de 1,5 litros pesa 1,5 kg' };
  if (!u) { const f = [0.6, 0.85, 1.1][S.perfil?.nivel ?? 1] * (S.perfil?.sexo === 'f' ? 0.65 : 1); return { kg: Math.max(e.eq.some((q) => /^(barra|barra_hex)(\||$)/.test(q)) ? S.calc?.bar ?? 20 : 1, Math.round((e.kg * pesoActual() * f) / paso) * paso), motivo: 'Peso inicial orientativo' }; }
  if (u.ok) return { kg: Math.round((u.kg + paso) * 2) / 2, motivo: `La última vez completaste ${u.kg} kg: sube un poco` };
  return { kg: u.kg, motivo: `Repite ${u.kg} kg hasta completar todas las series` };
}
export function registrar(s, det, seg, sens) {
  const m = {}; let kg = 0;
  for (const d of det) { const e = POR_ID[d.id], n = d.sets.length; if (!n || d.fase === 'cal' || d.fase === 'enf') continue; for (const [q, v] of Object.entries(e.m)) if (e.t !== 'movilidad') m[q] = Math.round(((m[q] || 0) + v * n) * 10) / 10; for (const x of d.sets) if (x.kg) kg += x.kg * (x.r || 0) * (e.eq[0]?.startsWith('mancuernas') && !e.u && !['extension_triceps', 'pullover', 'sentadilla_goblet'].includes(e.id) ? 2 : 1); }
  const f = iso(), records = [];
  for (const d of det) {
    const ps = d.sets.filter((x) => x.kg); if (!ps.length) continue; const mj = ps.reduce((a, b) => (rm(b.kg, b.r) > rm(a.kg, a.r) ? b : a)), l = (S.cargas[d.id] ??= []);
    const ant = Math.max(0, ...l.map((x) => rm(x.kg, x.r))); if (ant && rm(mj.kg, mj.r) > ant + 0.01) records.push(d.id);
    l.push({ f, kg: mj.kg, r: mj.r, ok: ps.length >= d.series && ps.every((x) => x.r >= d.v) ? 1 : 0 }); if (l.length > 60) l.shift();
  }
  const kc = Math.round(det.reduce((t, d) => { const e = POR_ID[d.id]; return t + (d.sets.length * pesoActual() * (e.met * segSerie(e, d) + 2.5 * d.desc)) / 3600; }, 0));
  const h = { f, t: Date.now(), n: s.n, tipo: s.tipo, min: Math.max(1, Math.round(seg / 60)), kcal: kc, m, kg: Math.round(kg), ej: det.filter((d) => d.sets.length).map((d) => ({ id: d.id, s: d.sets.map((x) => [x.r || x.s || 0, x.kg || 0]) })), sens, s: { n: s.n, tipo: s.tipo, b: s.b } };
  if (s.plan != null) h.plan = s.plan; if (seg < 150) h.breve = 1; if (records.length) h.rec = records;
  S.historial.push(h); if (S.historial.length > 1500) S.historial.shift(); guardar(); return h;
}

/* ---------- desafíos ---------- */
export const DESAFIOS = {
  manana: { n: 'Rutina matutina', d: '7 días para despertar el cuerpo en 5 minutos', dias: 7, img: 'gato_vaca', col: 'azul', s: (d) => ({ n: 'Rutina matutina', tipo: 'movilidad', b: ['gato_vaca', 'cobra', 'postura_nino', 'rotacion_torso', 'circulos_brazos', 'estir_flexor', 'flexion_tronco', 'puente_gluteos'].map((id) => ({ id, series: 1, v: POR_ID[id].s ? 30 : 10 + d, desc: 5, fase: 'main' })) }), meta: () => '8 movimientos suaves' },
  flexiones: { n: '100 flexiones', d: 'De pocas a cien en 30 días', dias: 30, img: 'flexiones', col: 'rojo', s: (d) => rep('flexiones', 10 + d * 3.1, d), meta: (d) => `${Math.round(10 + d * 3.1)} flexiones en total` },
  sentadillas: { n: '200 sentadillas', d: 'Piernas y glúteos firmes en 30 días', dias: 30, img: 'sentadilla', col: 'naranja', s: (d) => rep('sentadilla', 25 + d * 6, d), meta: (d) => `${Math.round(25 + d * 6)} sentadillas en total` },
  plancha: { n: 'Plancha de 3 minutos', d: 'Una zona media de hierro en 30 días', dias: 30, img: 'plancha', col: 'violeta', s: (d) => ({ n: 'Plancha · día ' + (d + 1), tipo: 'fuerza', b: [{ id: 'plancha', series: 1, v: Math.round((20 + d * 5.55) / 5) * 5, desc: 30, fase: 'main' }, { id: 'bicho_muerto', series: 1, v: 8, desc: 20, fase: 'main' }] }), meta: (d) => `${Math.round((20 + d * 5.55) / 5) * 5} segundos de plancha` },
  abdomen: { n: 'Abdomen en 21 días', d: '6 minutos diarios, sin equipo', dias: 21, img: 'bicicleta', col: 'azul', s: (d) => ({ n: 'Abdomen · día ' + (d + 1), tipo: 'fuerza', b: ['abdominales', 'elevacion_piernas', 'bicicleta', 'plancha', 'giro_ruso'].map((id) => ({ id, series: d > 10 ? 2 : 1, v: POR_ID[id].r[Math.min(2, Math.floor(d / 7))], desc: 20, fase: 'main' })) }), meta: (d) => (d > 10 ? '5 ejercicios, 2 vueltas' : '5 ejercicios, 1 vuelta') },
  agua: { n: 'Hidratación total', d: 'Llega a tu meta de agua 14 días', dias: 14, img: null, col: 'agua', s: null, meta: () => `${objetivos().agua} vasos de agua` },
};
function rep(id, total, d) { const t = Math.round(total), n = t < 25 ? 3 : t < 70 ? 4 : 5, v = Math.ceil(t / n); return { n: `${POR_ID[id].n} · día ${d + 1}`, tipo: 'fuerza', b: [{ id, series: n, v, desc: 45, fase: 'main' }] }; }
export function avanzarDesafio(id) { const q = (S.desafios[id] ??= { ini: iso(), d: [] }), f = iso(); if (!q.d.includes(f) && q.d.length < DESAFIOS[id].dias) { q.d.push(f); guardar(); return true; } return false; }

export function logros() {
  const h = S.historial.filter((x) => !x.breve), min = h.reduce((t, x) => t + x.min, 0), kg = h.reduce((t, x) => t + (x.kg || 0), 0), rec = h.reduce((t, x) => t + (x.rec?.length || 0), 0), c = Object.values(S.comidas).filter((d) => { const v = Object.values(d); return v.length > 2 && v.every((x) => x.ok); }).length;
  const dist = new Set(h.flatMap((x) => x.ej.map((e) => e.id))).size, fin = Object.entries(S.desafios).filter(([k, v]) => DESAFIOS[k] && v.d.length >= DESAFIOS[k].dias).length, r = S.perfil ? racha() : 0;
  return [['Primer paso', 'Completa 1 entrenamiento', h.length, 1], ['Constancia', 'Completa 10 entrenamientos', h.length, 10], ['Imparable', 'Completa 50 entrenamientos', h.length, 50], ['Un mes en marcha', '4 semanas seguidas activo', r, 4], ['Tres meses', '12 semanas seguidas activo', r, 12], ['Diez horas', 'Entrena 600 minutos', min, 600], ['Una tonelada', 'Levanta 1.000 kg en total', kg, 1000], ['Camión completo', 'Levanta 20.000 kg en total', kg, 20000], ['Nuevo récord', 'Supera una marca de peso', rec, 1], ['Explorador', 'Prueba 30 ejercicios distintos', dist, 30], ['Plato limpio', 'Sigue el menú completo 7 días', c, 7], ['Retador', 'Termina un desafío', fin, 1]].map(([n, d, v, t]) => ({ n, d, v: Math.min(v, t), t, ok: v >= t }));
}
