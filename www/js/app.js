// Pantallas de la aplicación.
import { $, ic, esc, nativo, mil, VISTAS, ACC, pila, pintar, ir, reemplazar as cambiarVista, tab, hoja, cerrarHoja, confirmar, aviso, titulo, chips, barra, interruptor, hablar } from './nucleo.js';
import * as L from './logica.js';
import { S, guardar, iso, masDias, deIso } from './logica.js';
import { EJ, POR_ID, EQUIPO, GIMNASIO, AREAS, posible, conviene } from './ejercicios.js';
import { ING, DIETAS, EVITAR, RECETAS, COMIDAS, lleva, cantidad, macros } from './comidas.js';
import { comenzar, continuar, enCurso } from './reproductor.js';
import { MUSCULOS, visor, ponerFigura } from './figura.js';
import { PROGRAMAS } from './programas.js';
import { borrarFotos } from './fotos.js';
import './extras.js';
import { conMusica, borrarCanciones } from './musica.js';
import { kitsUI, ponKit } from './inventario.js';

const DS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'], MES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
export const fecha = (f) => { const d = deIso(f); return `${DS[d.getDay()]} ${d.getDate()} de ${MES[d.getMonth()].toLowerCase()}${d.getFullYear() === new Date().getFullYear() ? '' : ' de ' + d.getFullYear()}`; };
export const img = (id, c = '') => `<img class="${c}" src="img/${S.ajustes.tema === 'f' && !/^(eq_|f\/|m\/)/.test(id) ? 'f/' : ''}${id.replace('m/', '')}.webp" alt="" loading="lazy">`;
const nomM = (m) => MUSCULOS[m].n;
const COL = { 1: '#eb2618', 0.6: '#f68012', 0.3: '#faba3c' };
const topM = (b, n = 4) => { const l = []; for (const [m] of L.musculosDe(b.filter((x) => x.fase !== 'cal' && x.fase !== 'enf'))) { const q = m.startsWith('delt') ? 'Hombros' : nomM(m); if (!l.includes(q)) l.push(q); } return l.slice(0, n).join(', '); };
const nMin = (b) => Math.max(1, Math.round(L.duracion(b)));
const META = { perder: ['Perder grasa', 'Déficit moderado y cardio', 'fuego'], tonificar: ['Tonificar', 'Definir manteniendo músculo', 'rayo'], ganar: ['Ganar músculo', 'Fuerza y superávit ligero', 'pesa'], salud: ['Estar en forma', 'Salud, energía y movilidad', 'corazon'] };
const NIV = [['0', 'Principiante', 'Menos de 6 meses entrenando'], ['1', 'Intermedio', 'Entreno con cierta regularidad'], ['2', 'Avanzado', 'Más de 2 años constante']];

/** equipamiento en cuadrícula, con la imagen de cada elemento */
const losetas = (tengo, a, pre = '') => { const g = {}; for (const [k, e] of Object.entries(EQUIPO)) (g[e.g] ??= []).push(k); return Object.entries(g).map(([n, l]) => `<h2>${n}</h2><div class="equipos">${l.map((k) => { const on = tengo.includes(k); return `<button class="area ${on ? 'on' : ''}" data-a="${a}" data-v="${pre}${k}" role="checkbox" aria-checked="${on}"><div>${img('eq_' + k)}<i>${ic('ok')}</i></div>${EQUIPO[k].n}</button>`; }).join('')}</div>`).join(''); };
/** tira con imagen y nombre del material que hace falta */
const tiraEq = (l) => `<div class="tira">${l.map((q) => { const o = q.split('|'); return `<span>${o.map((x) => img('eq_' + x)).join('')}<b>${o.map((x) => EQUIPO[x].n).join(' o ')}</b></span>`; }).join('')}</div>`;
/** alimentos a evitar: los habituales y los que escriba la persona */
let escribe = false;
const evitarUI = (p, a) => {
  const m = p.evitarMas || [], abre = escribe || m.length, sin = COMIDAS.filter(([c]) => !L.recetasPara(c, p).length).map(([, n]) => n.toLowerCase());
  return `<div class="chips">${chips(Object.entries(EVITAR).map(([k, v]) => ['evitar:' + k, v]), p.evitar.map((x) => 'evitar:' + x), a)}<button class="chip ${abre ? 'on' : ''}" data-a="evAbrir" aria-pressed="${!!abre}">${ic('lapiz')}Personalizado</button></div>
  ${abre ? `<div class="t" style="margin-top:12px"><label for="evT"><h3>Escribe los alimentos que no quieres</h3><small>Puedes poner varios separados por comas</small></label><div class="f" style="margin-top:10px"><input class="x" type="text" id="evT" maxlength="120" placeholder="Berenjena, atún, cebolla" autocomplete="off" enterkeyhint="done"><button class="b p" style="min-height:50px" data-a="evMas">Añadir</button></div>${m.map((t, i) => { const n = RECETAS.filter((r) => lleva(r, t)).length; return `<div class="f" style="margin-top:12px"><span class="x"><b>${esc(t)}</b><br><small>${n ? `${n} receta${n > 1 ? 's' : ''} descartada${n > 1 ? 's' : ''}` : 'No aparece en ninguna receta'}</small></span><button class="redondo" data-a="evQuitar" data-i="${i}" aria-label="Quitar ${esc(t)}">${ic('cerrar')}</button></div>`; }).join('')}</div>` : ''}
  ${sin.length ? `<div class="nota" style="margin-top:12px">${ic('alerta')}<span>Con estas restricciones no quedan recetas para: ${sin.join(', ')}. Quita alguna para completar el menú.</span></div>` : ''}`;
};

/* ================= días, horario y avisos ================= */
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const lista = (l) => l.length > 1 ? `${l.slice(0, -1).join(', ')} y ${l.at(-1)}` : l[0];
const plural = (d) => (d.endsWith('s') ? d : d + 's'), rango = (f) => `${f.de} a ${f.a}`;
/** sirve para la bienvenida (N) y para los ajustes (perfil) */
const horarioUI = (p, avisos) => {
  const d = L.diasDe(p), f = p.franja;
  return `<h2>Días</h2><div class="diasS">${[1, 2, 3, 4, 5, 6, 0].map((x) => `<button class="chip ${d.includes(x) ? 'on' : ''}" data-a="hoDia" data-v="${x}" aria-pressed="${d.includes(x)}" aria-label="${DIAS[x]}">${DIAS[x][0].toUpperCase() + DIAS[x].slice(1, 3)}</button>`).join('')}</div>
  <h2>Franja horaria (opcional)</h2><div class="franjas">${[['', 'Sin horario', 'Cualquier hora'], ...Object.entries(L.FRANJAS).map(([k, [n, a, b]]) => [k, n, `${a} a ${b}`]), ['propia', 'Otra', f?.id === 'propia' ? rango(f) : 'Elige las horas']].map(([k, n, t]) => `<button class="op ${(f?.id || '') === k ? 'on' : ''}" data-a="hoFr" data-v="${k}" aria-pressed="${(f?.id || '') === k}"><span class="x"><h3>${n}</h3><small>${t}</small></span></button>`).join('')}</div>
  ${f?.id === 'propia' ? `<div class="g2"><label class="c"><span>Desde</span><input type="time" id="hDe" value="${f.de}"></label><label class="c"><span>Hasta</span><input type="time" id="hA" value="${f.a}"></label></div>` : ''}
  <h2>Avisos</h2><div class="t" style="padding:4px 16px">${interruptor('hoAv', avisos, 'Avisarme cuando toca entrenar', avisos ? `Los ${lista(d.map((x) => plural(DIAS[x])))} a las ${f?.de || L.HORA_BASE}` : 'Desactivado')}</div>
  <p class="sub">${nativo?.avisos ? 'Si ese día ya entrenaste, no te avisamos. Para ahorrar batería, Android puede retrasar el aviso unos minutos.' : 'Los avisos llegan solo con la app instalada en Android.'}</p>`;
};
const hoGuarda = () => { if (!N) { S.hoy = null; guardar(); } pintar(); };
const horarioTras = () => {
  const p = N || S.perfil, a = $('#hDe'), b = $('#hA'); if (!a) return;
  a.onchange = () => { if (a.value) p.franja = { id: 'propia', de: a.value, a: p.franja.a > a.value ? p.franja.a : L.masHoras(a.value, 2) }; hoGuarda(); };
  b.onchange = () => { if (b.value > p.franja.de) p.franja = { ...p.franja, a: b.value }; else aviso('La hora final debe ser posterior a la inicial'); hoGuarda(); };
};
VISTAS.horario = () => ({ h: titulo('Días y horario') + horarioUI(S.perfil, S.ajustes.avisos), tras: horarioTras, pie: `<button class="b" data-a="atras">Listo</button>` });
Object.assign(ACC, {
  hoDia: (d) => { const p = N || S.perfil, v = +d.v, l = L.diasDe(p), q = l.includes(v) ? l.filter((x) => x !== v) : [...l, v]; if (q.length < 2) return aviso('Elige al menos 2 días'); if (q.length > 6) return aviso('Deja al menos un día de descanso'); p.diasSem = q; p.dias = q.length; if (!N) S.cre = null; hoGuarda(); },
  hoFr: (d) => { const p = N || S.perfil, f = L.FRANJAS[d.v]; p.franja = f ? { id: d.v, de: f[1], a: f[2] } : d.v ? { id: 'propia', de: p.franja?.de || '18:00', a: p.franja?.a || '20:00' } : null; hoGuarda(); },
  hoIni: () => { S.perfil.diasSem = L.diasDe(); S.ajustes.avisos = true; guardar(); ir('horario'); nativo?.permisoAvisos?.(); },
  hoAv: () => { const o = N || S.ajustes; o.avisos = !o.avisos; hoGuarda(); if (!N && o.avisos) nativo?.permisoAvisos?.(); },
});
/** pasa a Android los días, las horas y si ya se entrenó; solo cuando algo cambia */
let enviado = '';
const sincAvisos = () => {
  if (!nativo?.avisos) return;
  const p = S.perfil, f = p?.franja, v = p ? [!!S.ajustes.avisos, L.diasDe(p).join(''), f?.de || L.HORA_BASE, f?.a || '', L.libreHasta()] : [false, '', '', '', ''], t = v.join('|');
  if (t !== enviado) { enviado = t; nativo.avisos(...v); }
};
const cuando = (s) => { // qué día toca, para la pantalla de hoy
  const f = s && L.proximoDia(), q = S.perfil.franja, h = q ? `, de ${rango(q)}` : ''; if (!f) return '';
  return `<p class="sub f" style="margin:-6px 0 14px">${ic('campana')}<span>${f === iso() ? 'Hoy toca entrenar' : `${L.libreHasta() ? 'Te toca' : 'Hoy descansas. Te toca'} ${f === masDias(iso(), 1) ? 'mañana' : 'el ' + DIAS[deIso(f).getDay()]}`}${h}</span></p>`;
};

/* ================= bienvenida ================= */
let N = null;
/* ---------- tema: figura y colores ---------- */
const TEMAS = { m: ['Hombre', 'Azul', '#14161a'], f: ['Mujer', 'Rosa', '#240f1b'] };
function ponerTema() { const k = S.ajustes.tema === 'f' ? 'f' : 'm'; document.documentElement.dataset.tema = k; document.querySelector('meta[name=theme-color]').content = TEMAS[k][2]; ponerFigura(k); nativo?.tema?.(TEMAS[k][2]); }
const temasUI = () => `<div class="temas">${Object.entries(TEMAS).map(([k, [n, c]]) => { const on = (S.ajustes.tema === 'f' ? 'f' : 'm') === k; return `<button class="tema ${k} ${on ? 'on' : ''}" data-a="tema" data-v="${k}" aria-pressed="${on}">${img(k + '/portada')}${on ? ic('ok') : ''}<b>${n}<small>${c}</small></b></button>`; }).join('')}</div>`;
ACC.tema = (d) => { if (N) leerBv(); S.ajustes.tema = d.v; if (N) N.sexo = d.v; else guardar(); ponerTema(); pintar(); };
VISTAS.bienvenida = (p) => {
  N ??= { sexo: 'm', edad: 30, altura: 172, peso: 74, meta: 'tonificar', nivel: 0, dias: 3, diasSem: [1, 3, 5], franja: null, avisos: true, min: 30, equipo: [], dieta: 'todo', evitar: [], evitarMas: [], nombre: '' };
  const n = p.n || 0, cab = (t, d) => `<div class="barra"><button class="redondo" data-a="bvAtras" aria-label="Atrás">${ic('atras')}</button><div class="x" style="flex:1">${barra(n, 6)}</div></div><h1 style="margin:8px 0 6px">${t}</h1><p class="sub" style="margin-bottom:18px;font-size:16px">${d}</p>`;
  const op = (a, v, act, t, d, i) => `<button class="op ${act ? 'on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${!!act}">${i ? ic(i, 'gr') : ''}<span class="x"><h3>${t}</h3>${d ? `<small>${d}</small>` : ''}</span></button>`;
  const sig = `<button class="b" data-a="bvSig">Continuar</button>`;
  if (!n) return { h: `<div class="entrada"><div class="ft">${img('portada')}</div><h1 style="font-size:44px">FrMúsculos</h1><p style="font-size:18px;color:var(--t2);margin:8px 0 18px">Entrena viendo qué músculo trabaja en cada movimiento, con un plan de ejercicios y de comidas hecho para ti.</p><div class="chips" style="justify-content:center">${chips([['m', 'Hombre, azul'], ['f', 'Mujer, rosa']], S.ajustes.tema === 'f' ? 'f' : 'm', 'tema')}</div></div>`, pie: `<button class="b" data-a="bvSig">Empezar</button><button class="b s" style="margin-top:10px" data-a="importar">Tengo una copia guardada</button>` };
  if (n === 1) return { h: cab('¿Cuál es tu objetivo?', 'Ajusta los entrenamientos y las calorías.') + Object.entries(META).map(([k, [t, d, i]]) => op('bvPon', 'meta:' + k, N.meta === k, t, d, i)).join(''), pie: sig };
  if (n === 2) return { h: cab('Sobre ti', 'Sirve para calcular tus calorías y cargas. Se guarda solo en tu dispositivo.') + `<label class="c"><span>Nombre (opcional)</span><input type="text" id="q_nombre" maxlength="24" value="${esc(N.nombre)}" autocomplete="off"></label><label class="c"><span>Sexo biológico, para la fórmula de calorías</span></label><div class="chips" style="margin:-8px 0 16px">${chips([['sexo:m', 'Hombre'], ['sexo:f', 'Mujer']], 'sexo:' + N.sexo, 'bvPon')}</div><div class="g2"><label class="c"><span>Edad</span><input type="number" inputmode="numeric" id="q_edad" value="${N.edad}"></label><label class="c"><span>Altura (cm)</span><input type="number" inputmode="numeric" id="q_altura" value="${N.altura}"></label></div><label class="c"><span>Peso (kg)</span><input type="number" inputmode="decimal" step="0.1" id="q_peso" value="${N.peso}"></label>`, pie: sig };
  if (n === 3) return { h: cab('Tu nivel y tu tiempo', 'Puedes cambiarlo cuando quieras.') + NIV.map(([k, t, d]) => op('bvPon', 'nivel:' + k, N.nivel === +k, t, d)).join('') + `<h2>Minutos por sesión</h2><div class="chips">${chips([10, 15, 20, 30, 45, 60].map((x) => ['min:' + x, x]), 'min:' + N.min, 'bvPon')}</div>`, pie: sig };
  if (n === 4) return { h: cab('¿Cuándo vas a entrenar?', 'Elige de 2 a 6 días. El resto descansas.') + horarioUI(N, N.avisos), pie: sig, tras: horarioTras };
  if (n === 5) return { h: cab('¿Qué equipo tienes?', 'Si no tienes nada, sigue: hay más de 60 ejercicios sin equipo.') + `<button class="chip ${GIMNASIO.every((k) => N.equipo.includes(k)) ? 'on' : ''}" data-a="bvGim">${ic('edificio')}Voy al gimnasio: tengo todo</button>` + kitsUI(N.equipo, 'bvKit') + losetas(N.equipo, 'bvPon', 'equipo:'), pie: sig };
  return { h: cab('Tu alimentación', 'Las recetas respetan lo que elijas aquí.') + Object.entries(DIETAS).map(([k, d]) => op('bvPon', 'dieta:' + k, N.dieta === k, d.n)).join('') + `<h2>Evitar</h2>${evitarUI(N, 'bvPon')}<p class="sub" style="margin-top:22px">FrMúsculos ofrece orientación general y no sustituye a un profesional de la salud. Si tienes una lesión, una enfermedad, una alergia grave o estás embarazada, consulta antes de empezar.</p>`, pie: `<button class="b" data-a="bvFin">Crear mi plan</button>` };
};
const leerBv = () => { for (const k of ['nombre', 'edad', 'altura', 'peso']) { const e = $('#q_' + k); if (e) N[k] = k === 'nombre' ? e.value.trim() : parseFloat(e.value.replace(',', '.')); } };
const valido = (o) => (!(o.edad >= 13 && o.edad <= 95) ? 'Escribe una edad entre 13 y 95' : !(o.altura >= 120 && o.altura <= 230) ? 'Escribe una altura entre 120 y 230 cm' : !(o.peso >= 30 && o.peso <= 300) ? 'Escribe un peso entre 30 y 300 kg' : '');
Object.assign(ACC, {
  bvPon: (d) => { leerBv(); const [k, v] = d.v.split(':'); if (Array.isArray(N[k])) N[k] = N[k].includes(v) ? N[k].filter((x) => x !== v) : [...N[k], v]; else N[k] = ['nivel', 'min'].includes(k) ? +v : v; pintar(); },
  bvGim: () => { N.equipo = GIMNASIO.every((k) => N.equipo.includes(k)) ? [] : [...new Set([...N.equipo, ...GIMNASIO])]; pintar(); },
  bvSig: () => { leerBv(); const p = pila.at(-1).p; if (p.n === 2) { const e = valido(N); if (e) return aviso(e); } p.n = (p.n || 0) + 1; pintar(false); $('.vista').scrollTop = 0; },
  bvAtras: () => { leerBv(); pila.at(-1).p.n--; pintar(false); },
  bvFin: () => { const { avisos, ...per } = N; S.ajustes.avisos = avisos; S.perfil = { ...per, semilla: Math.random().toString(36).slice(2, 7) }; S.pesos = [{ f: iso(), kg: N.peso }]; S.plan = { inicio: iso() }; S.cre = null; N = null; guardar(); tab('hoy'); aviso('Tu plan está listo'); if (avisos) nativo?.permisoAvisos?.(); },
});

/* ================= hoy ================= */
const tarjetaS = (s) => { const c = s.b.find((x) => x.fase === 'main'); return `<div class="heroe"><div class="tx"><h2>${esc(s.n)}</h2><p>${topM(s.b)}</p><p style="margin-top:8px" class="f"><span class="et" style="color:#fff">${ic('reloj')}${nMin(s.b)} min</span><span class="et" style="color:#fff">${ic('fuego')}${L.kcalDe(s.b)} kcal</span></p><button class="b" data-a="verHoy">Ver sesión</button></div>${img(c.id)}</div>`; };
VISTAS.hoy = () => {
  if (!S.perfil) { queueMicrotask(() => { pila.length = 0; pila.push({ v: 'bienvenida', p: {} }); pintar(false); }); return ''; }
  const p = S.perfil, h = iso(), lu = L.lunes(), hechos = L.hechosSemana(), s = L.sesionHoy(), nut = L.objetivos(), c = L.consumido(h), hizoHoy = hechos.some((x) => x.f === h && x.plan != null);
  const des = Object.entries(S.desafios).filter(([k, v]) => L.DESAFIOS[k] && v.d.length < L.DESAFIOS[k].dias);
  const dias = Array.from({ length: 7 }, (_, i) => { const d = masDias(lu, i), si = hechos.some((x) => x.f === d), to = !si && d >= h && L.diasDe().includes(deIso(d).getDay()); return `<div class="${d === h ? 'hoy' : ''} ${si ? 'si' : to ? 'toca' : ''}">${DS[deIso(d).getDay()]}<b>${si ? ic('ok', 'ch') : deIso(d).getDate()}</b></div>`; }).join('');
  const ult = S.historial.filter((x) => x.sens).slice(-2), aj = ult.length === 2 && ult.every((x) => x.sens === ult[0].sens) && S.ajusteVisto !== ult[1].t ? (ult[0].sens === 'facil' && p.nivel < 2 ? 1 : ult[0].sens === 'duro' && p.nivel > 0 ? -1 : 0) : 0;
  const prox = L.menu(h).find((x) => !x.ok);
  return `<div class="barra"><div class="x" style="flex:1"><h1>Hola${p.nombre ? ', ' + esc(p.nombre) : ''}</h1><small>Semana ${L.semanaPlan()} de tu plan${(L.semanaPlan() - 1) % 4 === 3 ? ' · descarga' : ''}</small></div><button class="redondo" data-a="ir" data-v="mapa" aria-label="Recuperación muscular">${ic('cuerpo')}</button><button class="redondo" data-a="ir" data-v="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div>
  <div class="segs">${Array.from({ length: p.dias }, (_, i) => `<i class="${i < hechos.length ? 'si' : ''}"></i>`).join('')}</div><small>${Math.min(hechos.length, p.dias)} de ${p.dias} entrenamientos esta semana</small><div class="semana">${dias}</div>
  ${p.diasSem ? cuando(s) : `<button class="t f" data-a="hoIni" style="display:flex">${ic('campana', 'gr')}<span class="x"><h3>Elige tus días de entrenamiento</h3><small>Te avisaremos cuando toque</small></span>${ic('der')}</button>`}
  ${enCurso() ? `<button class="t f" data-a="continuar" style="background:var(--on);display:flex">${ic('play', 'gr')}<span class="x"><h3>Continuar sesión</h3><small style="color:var(--suave)">${esc(S.curso.s.n)} · serie ${S.curso.n + 1} de ${S.curso.pasos.length}</small></span>${ic('der')}</button>` : ''}
  ${aj ? `<div class="t"><h3>${aj > 0 ? 'Tus dos últimas sesiones fueron fáciles' : 'Tus dos últimas sesiones fueron muy duras'}</h3><p class="sub" style="margin:4px 0 12px">¿${aj > 0 ? 'Subimos' : 'Bajamos'} el nivel a ${NIV[p.nivel + aj][1].toLowerCase()}?</p><div class="g2"><button class="b s p" data-a="ajNo">Ahora no</button><button class="b p" data-a="ajSi" data-n="${aj}">${aj > 0 ? 'Subir' : 'Bajar'}</button></div></div>` : ''}
  ${s ? tarjetaS(s) : `<div class="t f">${ic('trofeo', 'gr')}<span class="x"><h3>Meta semanal cumplida</h3><small>Descansa, estira o crea un extra. El lunes sigue tu plan.</small></span></div>`}
  ${hizoHoy && s ? '<p class="sub" style="margin:-2px 4px 12px">Ya entrenaste hoy. Esta es la próxima sesión de tu plan.</p>' : ''}
  <button class="t f" data-a="tab" data-v="entrenar" style="display:flex">${ic('lapiz', 'gr')}<span class="x"><h3>Entrenamiento a medida</h3><small>Elige zona, tiempo y equipo</small></span>${ic('der')}</button>
  <h2>Tu comida de hoy</h2>
  <button class="t" data-a="tab" data-v="comida"><div class="f" style="margin-bottom:10px"><span class="x"><b class="num" style="font-size:26px">${mil(c.k)}</b> <span class="sub">de ${mil(nut.k)} kcal</span></span><span class="et" style="color:var(--agua)">${ic('agua')}${S.agua[h] || 0}/${nut.agua}</span></div>${barra(c.k, nut.k, 'var(--ver)')}${prox ? `<p style="margin-top:12px"><span class="sub">${prox.n}:</span> ${prox.r.n}</p>` : ''}</button>
  <h2>Desafíos</h2>${des.length ? des.map(([k]) => tarjDes(k)).join('') : tarjDes('manana')}`;
};
Object.assign(ACC, {
  continuar, verHoy: () => ir('sesion', { s: L.sesionHoy() }),
  ajNo: () => { S.ajusteVisto = S.historial.at(-1).t; guardar(); pintar(); }, ajSi: (d) => { S.perfil.nivel += +d.n; S.ajusteVisto = S.historial.at(-1).t; S.hoy = null; guardar(); pintar(); aviso('Nivel actualizado'); },
});

/* ================= entrenar ================= */
const cre = () => (S.cre ??= { lugar: S.perfil.equipo.length > 15 ? 'gim' : 'casa', tipo: 'fuerza', min: S.perfil.min, areas: ['completo'], dif: S.perfil.nivel, desc: null, cal: true, enf: true });
const eqDe = (o) => (o.lugar === 'gim' ? GIMNASIO : S.perfil.equipo);
VISTAS.entrenar = () => {
  const o = cre(), eq = eqDe(o), nd = ['Fácil', 'Media', 'Difícil'];
  return { h: `<div class="barra"><h1>Entrenar</h1></div>
  <button class="t f" data-a="ir" data-v="biblioteca" style="display:flex">${ic('buscar', 'gr')}<span class="x"><h3>Biblioteca de ejercicios</h3><small>${EJ.length} ejercicios con músculos y técnica</small></span>${ic('der')}</button>
  <button class="t f" data-a="ir" data-v="programas" style="display:flex">${ic('medalla', 'gr')}<span class="x"><h3>Programas</h3><small>${PROGRAMAS.length} planes listos, de principiante a avanzado</small></span>${ic('der')}</button>
  <div class="g2"><button class="t f" data-a="ir" data-v="calculadora">${ic('balanza')}<span class="x"><h3>Discos y máximos</h3></span></button><button class="t f" data-a="ir" data-v="intervalos">${ic('reloj')}<span class="x"><h3>Intervalos</h3></span></button></div>
  ${S.rutinas.length ? `<h2>Mis rutinas</h2>${S.rutinas.map((r, i) => `<div class="t f"><button class="x f" data-a="verRutina" data-i="${i}">${img(r.b.find((x) => x.fase === 'main')?.id || r.b[0].id, 'mini')}<span class="x"><h3>${esc(r.n)}</h3><small>${nMin(r.b)} min · ${topM(r.b, 3) || 'Movilidad'}</small></span></button><button class="redondo" data-a="borrarRutina" data-i="${i}" aria-label="Eliminar rutina">${ic('basura')}</button></div>`).join('')}` : ''}
  <h2>Crea tu entrenamiento</h2>
  <div class="chips">${chips([['lugar:casa', ic('casa') + 'Casa'], ['lugar:gim', ic('edificio') + 'Gimnasio']], 'lugar:' + o.lugar, 'crPon')}</div>
  <div class="fila" style="margin-top:12px">${chips(Object.entries(L.TIPOS).map(([k, n]) => ['tipo:' + k, n]), 'tipo:' + o.tipo, 'crPon')}</div>
  ${o.lugar === 'casa' ? `<button class="t f" data-a="ir" data-v="equipo" style="display:flex;margin-top:14px">${ic('pesa', 'gr')}<span class="x"><h3>Equipo</h3><small>${eq.length ? eq.map((k) => EQUIPO[k].n).join(', ') : 'Solo peso corporal'}</small></span>${ic('der')}</button>` : ''}
  <h2>Duración, minutos</h2><div class="fila">${[5, 10, 15, 20, 30, 40, 50, 60].map((m) => `<button class="dur ${o.min === m ? 'on' : ''}" data-a="crPon" data-v="min:${m}" aria-pressed="${o.min === m}">${m}</button>`).join('')}</div>
  ${o.tipo === 'fuerza' ? `<h2>Zonas</h2><div class="areas">${Object.entries(AREAS).map(([k, a]) => `<button class="area ${o.areas.includes(k) ? 'on' : ''}" data-a="crArea" data-v="${k}" aria-pressed="${o.areas.includes(k)}"><div>${img('area_' + k)}<i>${ic('ok')}</i></div>${a.n}</button>`).join('')}</div>` : ''}
  <h2>Dificultad</h2><div class="seg3">${nd.map((n, i) => `<button class="${o.dif === i ? 'on' : ''}" data-a="crPon" data-v="dif:${i}" aria-pressed="${o.dif === i}"><span class="niv">${[0, 1, 2].map((k) => `<i class="${k <= i ? 'si' : ''}"></i>`).join('')}</span>${n}</button>`).join('')}</div>
  <h2>Descanso entre series</h2><div class="paso"><button class="redondo" data-a="crDesc" data-n="-1" aria-label="Menos descanso">${ic('menos')}</button><div class="x"><h3>${o.desc ? o.desc + ' segundos' : 'Automático'}</h3><small>${o.desc ? 'Igual en todas las series' : 'Según el tipo y la dificultad'}</small></div><button class="redondo" data-a="crDesc" data-n="1" aria-label="Más descanso">${ic('mas')}</button></div>
  <div class="t" style="margin-top:14px;padding:6px 16px">${interruptor('crCal', o.cal, 'Calentamiento', 'Incluido en la duración')}<div class="sep"></div>${interruptor('crEnf', o.enf, 'Enfriamiento', 'Incluido en la duración')}</div>`, pie: `<button class="b" data-a="crear">Crear entrenamiento</button>` };
};
Object.assign(ACC, {
  crPon: (d) => { const o = cre(), [k, v] = d.v.split(':'); o[k] = ['min', 'dif'].includes(k) ? +v : v; guardar(); pintar(); },
  crArea: (d) => { const o = cre(); if (d.v === 'completo') o.areas = ['completo']; else { o.areas = o.areas.filter((x) => x !== 'completo'); o.areas = o.areas.includes(d.v) ? o.areas.filter((x) => x !== d.v) : [...o.areas, d.v]; if (!o.areas.length) o.areas = ['completo']; } guardar(); pintar(); },
  crDesc: (d) => { const o = cre(), l = [null, ...L.descansos], i = l.indexOf(o.desc); o.desc = l[Math.max(0, Math.min(l.length - 1, i + +d.n))]; guardar(); pintar(); },
  crCal: () => { cre().cal = !cre().cal; guardar(); pintar(); }, crEnf: () => { cre().enf = !cre().enf; guardar(); pintar(); },
  crear: () => {
    const o = cre(), n = o.tipo !== 'fuerza' ? L.TIPOS[o.tipo] : o.areas.includes('completo') ? 'Cuerpo completo' : o.areas.map((a) => AREAS[a].n).slice(0, 2).join(' y ') + (o.areas.length > 2 ? ' y más' : '');
    const s = L.generar({ tipo: o.tipo, equipo: eqDe(o), min: o.min, areas: o.tipo === 'fuerza' ? o.areas : null, dif: o.dif, desc: o.desc, cal: o.cal && o.tipo !== 'movilidad', enf: o.enf && o.tipo !== 'movilidad', nombre: n, semilla: Math.random() });
    if (!s) return aviso('No hay ejercicios para esa zona con tu equipo. Añade equipo o elige otra zona.');
    ir('sesion', { s, otra: 1 });
  },
  verRutina: (d) => ir('sesion', { s: structuredClone(S.rutinas[d.i]), guardada: 1 }),
  borrarRutina: (d) => confirmar('¿Eliminar esta rutina?', esc(S.rutinas[d.i].n), 'Eliminar', () => { S.rutinas.splice(d.i, 1); guardar(); pintar(); }, 1),
});

/* ---------- equipo ---------- */
VISTAS.equipo = () => {
  const p = S.perfil.equipo;
  return { h: titulo('Tu equipo') + `<p class="sub">Con lo que tienes puedes hacer ${EJ.filter((e) => posible(e, p)).length} de ${EJ.length} ejercicios.</p><button class="t f" data-a="ir" data-v="inventario" style="display:flex;margin-top:14px">${ic('marcador', 'gr')}<span class="x"><h3>Inventario</h3><small>Cantidad, peso, estado, lugar y qué te falta</small></span>${ic('der')}</button>${kitsUI(p, 'eqKit')}${losetas(p, 'eqPon')}`, pie: `<button class="b" data-a="atras">Listo</button>` };
};
ACC.eqKit = (d) => { const p = S.perfil; p.equipo = ponKit(p.equipo, d.v); S.hoy = null; guardar(); pintar(); }; ACC.bvKit = (d) => { N.equipo = ponKit(N.equipo, d.v); pintar(); };
ACC.eqPon = (d) => { const p = S.perfil; p.equipo = p.equipo.includes(d.v) ? p.equipo.filter((x) => x !== d.v) : [...p.equipo, d.v]; S.hoy = null; guardar(); pintar(); };

/* ---------- sesión ---------- */
VISTAS.sesion = (p) => {
  const s = p.s, ed = p.ed, F = { cal: 'Calentamiento', main: 'Entrenamiento', enf: 'Enfriamiento' }, eq = [...new Set(s.b.flatMap((x) => POR_ID[x.id].eq.map((q) => q.split('|').find((z) => S.perfil.equipo.includes(z)) || q.split('|')[0])))], mt = L.musculosDe(s.b.filter((x) => x.fase === 'main')), mx = mt[0]?.[1] || 1;
  const fila = (x, i) => { const e = POR_ID[x.id], d = `${x.series} × ${x.v} ${e.s ? 's' : 'rep'}${e.u ? ' por lado' : ''}`; return ed ? `<div class="t" style="padding:12px"><div class="f">${img(x.id, 'mini')}<h3 class="x">${e.n}</h3><button class="redondo" data-a="seMov" data-i="${i}" aria-label="Subir">${ic('arriba')}</button><button class="redondo" data-a="seQuitar" data-i="${i}" aria-label="Quitar">${ic('basura')}</button></div><div class="pesos"><div class="ajuste"><button data-a="seAj" data-i="${i}" data-k="series" data-n="-1" aria-label="Menos series">${ic('menos')}</button><div><b>${x.series}</b><br><small>series</small></div><button data-a="seAj" data-i="${i}" data-k="series" data-n="1" aria-label="Más series">${ic('mas')}</button></div><div class="ajuste"><button data-a="seAj" data-i="${i}" data-k="v" data-n="${e.s ? -5 : -1}" aria-label="Menos">${ic('menos')}</button><div><b>${x.v}</b><br><small>${e.s ? 'segundos' : 'repeticiones'}</small></div><button data-a="seAj" data-i="${i}" data-k="v" data-n="${e.s ? 5 : 1}" aria-label="Más">${ic('mas')}</button></div></div><button class="b s p" style="width:100%" data-a="seCambiar" data-i="${i}">${ic('cambiar')}Cambiar ejercicio</button>${s.b[i + 1] && s.b[i + 1].fase === x.fase && x.fase === 'main' ? interruptor(`seSup" data-i="${i}`, x.sup, 'Superserie', 'Alternar con el siguiente, sin descanso') : ''}</div>` : `<button class="lej" data-a="ir" data-v="ejercicio" data-p='{"id":"${x.id}"}'>${img(x.id, 'mini')}<span class="x"><h3>${e.n}</h3><small>${d}${x.sup && s.b[i + 1]?.fase === x.fase ? ' · superserie con el siguiente' : ''}</small></span>${ic('der')}</button>`; };
  const g = ['cal', 'main', 'enf'].map((f) => { const l = s.b.map((x, i) => [x, i]).filter(([x]) => (x.fase || 'main') === f); return l.length || (ed && f === 'main') ? `<h2>${F[f]}</h2>${ed ? l.map(([x, i]) => fila(x, i)).join('') : `<div class="t" style="padding:6px 14px">${l.map(([x, i]) => fila(x, i)).join('')}</div>`}` : ''; }).join('');
  return { h: titulo(esc(s.n), `<button class="redondo" data-a="seEd" aria-label="${ed ? 'Terminar edición' : 'Editar'}">${ic(ed ? 'ok' : 'lapiz')}</button>`) + (ed ? '' : `<div class="g2" style="grid-template-columns:repeat(3,1fr);text-align:center;margin-bottom:14px">${[[nMin(s.b), 'minutos'], [L.kcalDe(s.b), 'kcal aprox.'], [s.b.length, 'ejercicios']].map(([a, b]) => `<div class="t"><b class="num" style="font-size:28px">${a}</b><br><small>${b}</small></div>`).join('')}</div>
  ${mt.length ? `<div class="t"><h3 style="margin-bottom:12px">Qué vas a trabajar</h3>${mt.slice(0, 6).map(([m, v]) => `<div class="mac"><div class="f"><span>${nomM(m)}</span></div>${barra(v, mx, v / mx > 0.7 ? 'var(--rojo)' : v / mx > 0.35 ? 'var(--nar)' : '#d9b04a')}</div>`).join('')}</div>` : ''}
  ${eq.length ? `<div class="t"><h3 style="margin-bottom:4px">Equipo</h3>${tiraEq(eq)}</div>` : ''}`) + g + (ed ? `<button class="b s" data-a="seAnadir">${ic('mas')}Añadir ejercicio</button>` : `<div class="g2" style="margin-top:6px">${p.otra ? `<button class="b s p" data-a="seOtra" style="width:100%">${ic('cambiar')}Otra opción</button>` : ''}<button class="b s p" data-a="seGuardar" style="width:100%">${ic('marcador')}Guardar rutina</button></div>`),
  pie: ed ? `<button class="b" data-a="seEd">Listo</button>` : `<button class="b" data-a="seIniciar">${ic('play')}Comenzar</button>` };
};
const ses = () => pila.at(-1).p; const tocar = () => { const p = ses(); if (p.s.plan != null && S.hoy) S.hoy.s = p.s; guardar(); pintar(); };
Object.assign(ACC, {
  seEd: () => { const p = ses(); if (p.ed && !p.s.b.length) return aviso('Añade al menos un ejercicio'); p.ed = !p.ed; pintar(false); },
  seAj: (d) => { const x = ses().s.b[d.i]; x[d.k] = Math.max(d.k === 'v' && POR_ID[x.id].s ? 5 : 1, Math.min(d.k === 'series' ? 10 : 300, x[d.k] + +d.n)); tocar(); },
  seSup: (d) => { const x = ses().s.b[d.i]; if (x.sup) delete x.sup; else x.sup = 1; tocar(); },
  seQuitar: (d) => { ses().s.b.splice(d.i, 1); tocar(); }, seMov: (d) => { const b = ses().s.b, i = +d.i; if (i && b[i - 1].fase === b[i].fase) [b[i - 1], b[i]] = [b[i], b[i - 1]]; tocar(); },
  seCambiar: (d) => { const x = ses().s.b[d.i], l = L.alternativas(x.id, eqTot()); hoja(`<h2>Cambiar ${POR_ID[x.id].n.toLowerCase()}</h2>${l.length ? l.map((e) => `<button class="lej" data-a="sePoner" data-i="${d.i}" data-v="${e.id}">${img(e.id, 'mini')}<span class="x"><h3>${e.n}</h3><small>${Object.keys(e.m).slice(0, 3).map(nomM).join(', ')}</small></span></button>`).join('') : '<p class="sub">No hay alternativas con tu equipo.</p>'}`); },
  sePoner: (d) => { const x = ses().s.b[d.i], e = POR_ID[d.v]; x.id = d.v; x.v = e.r[S.perfil.nivel]; cerrarHoja(); tocar(); },
  seAnadir: () => ir('biblioteca', { elegir: 1 }), seOtra: () => { pila.pop(); ACC.crear(); },
  seGuardar: () => { const s = ses().s; hoja(`<h2>Guardar rutina</h2><label class="c"><span>Nombre</span><input type="text" id="nomR" maxlength="40" value="${esc(s.n)}"></label><button class="b" data-a="seGuardar2">Guardar</button>`); },
  seGuardar2: () => { const n = $('#nomR').value.trim() || 'Mi rutina', s = structuredClone(ses().s); delete s.plan; s.n = n; const i = S.rutinas.findIndex((r) => r.n === n); if (i >= 0) S.rutinas[i] = s; else S.rutinas.unshift(s); guardar(); cerrarHoja(); aviso('Rutina guardada en Entrenar'); },
  seIniciar: () => { const p = ses(); if (enCurso()) return confirmar('Hay una sesión sin terminar', 'Si empiezas esta, se descarta la anterior.', 'Empezar esta', () => { delete S.curso; comenzar(p.s, { desafio: p.desafio }); }); comenzar(p.s, { desafio: p.desafio }); },
});
const eqTot = () => (cre().lugar === 'gim' ? GIMNASIO : S.perfil.equipo);

/* ---------- biblioteca ---------- */
const FB = { q: '', a: '', eq: '' };
const sinT = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
function listaB(elegir) {
  const q = sinT(FB.q), l = EJ.filter((e) => (!q || sinT(e.n + ' ' + Object.keys(e.m).map(nomM).join(' ')).includes(q)) && (!FB.a || (FB.a === 'fav' ? S.favoritos.includes(e.id) : FB.a[0] === '_' ? e.t === FB.a.slice(1) : FB.a.startsWith('m:') ? e.m[FB.a.slice(2)] >= 0.6 : AREAS[FB.a].m.some((m) => e.m[m] >= 0.6))) && (!FB.eq || (FB.eq === 'nada' ? !e.eq.length : posible(e, S.perfil.equipo))));
  return l.length ? l.map((e) => `<button class="lej" data-a="${elegir ? 'seElegir' : 'ir'}" data-v="${elegir ? e.id : 'ejercicio'}" data-p='{"id":"${e.id}"}'>${img(e.id, 'mini')}<span class="x"><h3>${e.n}</h3><small>${Object.entries(e.m).filter((x) => x[1] === 1).map((x) => nomM(x[0])).join(', ')}</small></span>${ic(elegir ? 'mas' : 'der')}</button>`).join('') : `<p class="sub" style="padding:30px 0;text-align:center">Ningún ejercicio coincide. Prueba a quitar un filtro.</p>`;
}
VISTAS.biblioteca = (p) => ({ h: titulo(p.elegir ? 'Añadir ejercicio' : 'Ejercicios') + `<input type="search" id="busca" placeholder="Buscar por nombre o músculo" value="${esc(FB.q)}" aria-label="Buscar ejercicio"><div class="fila" style="margin-top:12px">${chips([['', 'Todos'], ['fav', 'Favoritos'], ...(FB.a.startsWith('m:') ? [[FB.a, nomM(FB.a.slice(2))]] : []), ...Object.entries(AREAS).filter(([k]) => k !== 'completo').map(([k, a]) => [k, a.n]), ['_cardio', 'Cardio'], ['_movilidad', 'Estiramientos']].map(([v, n]) => [v || 'todos', n]), FB.a || 'todos', 'bfA')}</div><div class="fila" style="margin:10px -16px 10px">${chips([['x', 'Cualquier equipo'], ['nada', 'Sin equipo'], ['mio', 'Con mi equipo']], FB.eq || 'x', 'bfE')}</div><div id="resB">${listaB(p.elegir)}</div>`, tras: () => { $('#busca').oninput = (e) => { FB.q = e.target.value; $('#resB').innerHTML = listaB(p.elegir); }; } });
Object.assign(ACC, { bfA: (d) => { FB.a = d.v === 'todos' ? '' : d.v; pintar(); }, bfE: (d) => { FB.eq = d.v === 'x' ? '' : d.v; pintar(); },
  seElegir: (d) => { pila.pop(); const e = POR_ID[d.v], b = ses().s.b, n = { id: e.id, series: e.t === 'movilidad' ? 1 : 3, v: e.r[S.perfil.nivel], desc: e.t === 'fuerza' ? 60 : 20, fase: 'main' }, k = b.findIndex((x) => x.fase === 'enf'); b.splice(k < 0 ? b.length : k, 0, n); tocar(); aviso(e.n + ' añadido'); } });

/* ---------- ejercicio ---------- */
VISTAS.ejercicio = ({ id }) => {
  const e = POR_ID[id], fav = S.favoritos.includes(id), mu = Object.entries(e.m), g = S.cargas[id] || [];
  const gr = (v, t) => { const l = mu.filter((x) => x[1] === v); return l.length ? `<div style="margin-bottom:10px"><small>${t}</small><div class="mus" style="margin-top:4px">${l.map(([m]) => `<span><i class="pt" style="background:${COL[v]}"></i>${nomM(m)}</span>`).join('')}</div></div>` : ''; };
  return { h: `<div class="escena" id="e3"><button class="redondo a1" data-a="atras" aria-label="Volver">${ic('atras')}</button><button class="redondo a2" data-a="fav" data-v="${id}" aria-label="Favorito" aria-pressed="${fav}" style="${fav ? 'color:var(--nar)' : ''}">${ic('estrella')}</button><button class="redondo a4" data-a="vel3d" aria-label="Velocidad">${ic('velocidad')}</button><button class="redondo a3" data-a="giro3d" aria-label="Ver por el otro lado">${ic('girar')}</button><span class="pista">${ic('girar', 'ch')}Desliza para girar</span></div>
  <h1 style="margin:16px 0 6px">${e.n}</h1><div class="f" style="flex-wrap:wrap;gap:6px 16px;margin-bottom:16px"><span class="et">${ic(e.t === 'cardio' ? 'viento' : e.t === 'movilidad' ? 'hoja' : 'pesa')}${L.TIPOS[e.t]}</span><span class="et">${ic('velocidad')}${['Fácil', 'Media', 'Difícil'][e.niv - 1]}</span><span class="et">${ic('info')}${e.eq.length ? e.eq.map((q) => q.split('|').map((x) => EQUIPO[x].n).join(' o ')).join(' y ') : 'Sin equipo'}</span></div>
  <div class="t"><h3 style="margin-bottom:12px">${e.t === 'movilidad' ? 'Zonas que estira y moviliza' : 'Músculos que trabaja'}</h3>${gr(1, 'Principales')}${gr(0.6, 'Secundarios')}${gr(0.3, 'Estabilizadores')}</div>
  ${e.eq.length ? `<div class="t"><h3>Qué necesitas</h3>${tiraEq(e.eq)}</div>` : ''}${conviene(e).length ? `<div class="t"><h3>Mejor con</h3><small>No es imprescindible: amortigua y protege el suelo</small>${tiraEq(conviene(e))}</div>` : ''}
  <h2>Cómo se hace</h2><ol class="pasos">${e.pasos.map((x) => `<li><span>${x}</span></li>`).join('')}</ol>
  <h2>Errores comunes</h2><ul class="lista">${e.err.map((x) => `<li style="--c:1"><span style="color:var(--rojo)">${ic('cerrar')}</span>${x}</li>`).join('')}</ul>
  <div class="t" style="margin-top:18px"><div class="f" style="align-items:flex-start">${ic('viento')}<p class="x"><b>Respiración</b><br>${e.resp}</p></div><div class="sep" style="margin:12px 0"></div><div class="f" style="align-items:flex-start">${ic('bombilla')}<p class="x"><b>Consejo</b><br>${e.tip}</p></div></div>
  <h2>Cuánto hacer</h2><div class="g2" style="grid-template-columns:repeat(3,1fr);text-align:center">${['Fácil', 'Media', 'Difícil'].map((n, i) => `<div class="t"><b class="num" style="font-size:26px">${e.t === 'movilidad' ? 1 : i === 2 ? 4 : 3} × ${e.r[i]}</b><br><small>${n}${e.s ? ', segundos' : ''}</small></div>`).join('')}</div>${e.u ? '<p class="sub" style="margin-top:8px">Repeticiones o segundos por cada lado.</p>' : ''}
  ${g.length ? `<h2>Tu progreso</h2><div class="t"><p>Mejor serie: <b>${(() => { const m = g.reduce((a, b) => (L.rm(b.kg, b.r) > L.rm(a.kg, a.r) ? b : a)); return `${m.kg} kg × ${m.r}`; })()}</b></p>${g.length > 1 ? linea(g.map((x) => x.kg), g.map((x) => x.f), 'kg') : ''}</div>` : ''}`,
  tras: () => { let v, vivo = true; visor().then((x) => { if (!vivo) return; v = x; v.pausa = false; v.vel = 1; v.autogiro = 0; v.alTocar = null; v.ejercicio(e.an, e.m); v.montar($('#e3')); }); return () => { vivo = false; v?.desmontar(); }; } };
};
Object.assign(ACC, { fav: (d, b) => { S.favoritos = S.favoritos.includes(d.v) ? S.favoritos.filter((x) => x !== d.v) : [...S.favoritos, d.v]; guardar(); const on = S.favoritos.includes(d.v); b.style.color = on ? 'var(--nar)' : ''; b.setAttribute('aria-pressed', on); aviso(on ? 'Añadido a favoritos' : 'Quitado de favoritos'); },
  giro3d: async () => { const v = await visor(), d = v.az + 180, t0 = performance.now(), a = v.az; (function g(t) { const q = Math.max(0, Math.min(1, (t - t0) / 500)); v.az = a + (d - a) * q * q * (3 - 2 * q); if (q < 1) requestAnimationFrame(g); })(t0); }, vel3d: async () => { const v = await visor(); v.vel = v.vel === 1 ? 0.4 : 1; aviso(v.vel === 1 ? 'Velocidad normal' : 'Cámara lenta'); } });

/** gráfico de línea con primer y último valor */
export function linea(vs, fs, u) {
  const W = 480, H = 150, a = Math.min(...vs), b = Math.max(...vs), r = b - a || 1, X = (i) => 14 + (i * (W - 28)) / (vs.length - 1), Y = (v) => 34 + (1 - (v - a) / r) * 78, d = vs.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join('');
  const f = (s) => { const q = deIso(s); return `${q.getDate()} ${MES[q.getMonth()].slice(0, 3).toLowerCase()}`; };
  return `<svg class="svgp" viewBox="0 0 ${W} ${H}" role="img" aria-label="De ${vs[0]} a ${vs.at(-1)} ${u}"><path d="${d}" fill="none" stroke="var(--az2)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${X(vs.length - 1)}" cy="${Y(vs.at(-1))}" r="6" fill="var(--az2)"/><g fill="#a9b1bf" font-size="17" font-family="Barlow,sans-serif"><text x="14" y="${H - 6}">${f(fs[0])}</text><text x="${W - 14}" y="${H - 6}" text-anchor="end">${f(fs.at(-1))}</text></g><g fill="#fff" font-size="19" font-weight="600" font-family="Barlow,sans-serif"><text x="14" y="${Y(vs[0]) - 13}">${vs[0]} ${u}</text><text x="${W - 14}" y="${Y(vs.at(-1)) - 13}" text-anchor="end">${vs.at(-1)} ${u}</text></g></svg>`;
}

/* ================= comida ================= */
const plato = (m, i) => { const a = (m.p * 4) / m.k, b = (m.h * 4) / m.k; return `<span class="plato" style="background:conic-gradient(var(--rojo) 0 ${a * 100}%,var(--nar) 0 ${(a + b) * 100}%,var(--vio) 0)">${ic(i)}</span>`; };
const ICC = { d: 'sol', a: 'plato', m: 'manzana', n: 'luna' };
VISTAS.comida = (p) => {
  p.d ??= iso(); const o = L.objetivos(), c = L.consumido(p.d), m = L.menu(p.d), R = 57, C = 2 * Math.PI * R, q = Math.min(1, c.k / o.k), h = iso(), ag = S.agua[p.d] || 0;
  const mac = (n, v, t, col) => `<div class="mac"><div class="f"><span>${n}</span><span class="sub">${Math.round(v)} / ${t} g</span></div>${barra(v, t, col)}</div>`;
  return { h: `<div class="barra"><h1>Comida</h1><button class="redondo" data-a="ir" data-v="compra" aria-label="Lista de compras">${ic('carrito')}</button><button class="redondo" data-a="ir" data-v="dieta" aria-label="Preferencias de alimentación">${ic('ajustes')}</button></div>
  <div class="fila" style="margin-bottom:14px">${Array.from({ length: 8 }, (_, i) => masDias(h, i - 1)).map((d) => `<button class="chip ${d === p.d ? 'on' : ''}" data-a="cDia" data-v="${d}">${d === h ? 'Hoy' : `${DS[deIso(d).getDay()]} ${deIso(d).getDate()}`}</button>`).join('')}</div>
  <div class="t f" style="gap:18px"><div class="anillo"><svg viewBox="0 0 128 128"><circle cx="64" cy="64" r="${R}" stroke="var(--s3)"/><circle cx="64" cy="64" r="${R}" stroke="var(--ver)" stroke-linecap="round" stroke-dasharray="${q * C} ${C}" ${q ? '' : 'opacity="0"'}/></svg><div><span class="num">${mil(Math.abs(o.k - c.k))}</span><small>kcal ${c.k > o.k ? 'de más' : 'restantes'}</small></div></div><div class="x">${mac('Proteína', c.p, o.p, 'var(--rojo)')}${mac('Carbohidratos', c.h, o.h, 'var(--nar)')}${mac('Grasas', c.g, o.g, 'var(--vio)')}</div></div>
  ${o.nota ? `<div class="nota">${ic('alerta')}<span>${o.nota}</span></div>` : ''}
  <h2>Menú ${p.d === h ? 'de hoy' : 'del ' + fecha(p.d)}</h2>
  ${m.map((x) => `<div class="t f"><button class="x f" data-a="ir" data-v="receta" data-p='${JSON.stringify({ d: p.d, c: x.c })}'>${plato(x.m, ICC[x.c])}<span class="x"><small>${x.n}</small><h3>${x.r.n}</h3><small>${Math.round(x.m.k)} kcal · ${Math.round(x.m.p)} g proteína</small></span></button><button class="chk ${x.ok ? 'on' : ''}" data-a="cOk" data-c="${x.c}" role="checkbox" aria-checked="${!!x.ok}" aria-label="Marcar ${x.n.toLowerCase()} como comida">${ic('ok')}</button></div>`).join('') || '<p class="sub">No hay recetas con esas restricciones. Ajusta tus preferencias.</p>'}
  ${(S.extra[p.d] || []).map((x, i) => `<div class="t f"><span class="x"><h3>${esc(x.n)}</h3><small>${Math.round(x.k)} kcal${x.p ? ` · ${Math.round(x.p)} g proteína` : ''}</small></span><button class="redondo" data-a="cQuitar" data-i="${i}" aria-label="Quitar">${ic('basura')}</button></div>`).join('')}
  <button class="b s" data-a="cMas">${ic('mas')}Añadir otro alimento</button>
  <h2>Agua</h2><div class="t"><div class="f"><h3 class="x">${ag} de ${o.agua} vasos</h3><small>${mil(ag * 250)} ml</small></div><div class="vasos">${Array.from({ length: Math.max(o.agua, ag) }, (_, i) => `<button class="${i < ag ? 'on' : ''}" data-a="cAgua" data-n="${i + 1}" aria-label="${i + 1} vasos">${ic('agua')}</button>`).join('')}</div></div>
  <button class="t f" data-a="ir" data-v="compra" style="display:flex">${ic('carrito', 'gr')}<span class="x"><h3>Lista de compras</h3><small>Todo lo que necesitas para 7 días</small></span>${ic('der')}</button>` };
};
let extraSel = null;
Object.assign(ACC, {
  cDia: (d) => { pila.at(-1).p.d = d.v; pintar(); }, cOk: (d) => { L.comerPlato(pila.at(-1).p.d, d.c); pintar(); },
  cAgua: (d) => { const f = pila.at(-1).p.d, n = +d.n; S.agua[f] = S.agua[f] === n ? n - 1 : n; if (f === iso() && S.agua[f] >= L.objetivos().agua && S.desafios.agua && L.avanzarDesafio('agua')) aviso('Desafío de agua: día completado'); guardar(); pintar(); },
  cQuitar: (d) => { S.extra[pila.at(-1).p.d].splice(d.i, 1); guardar(); pintar(); },
  cMas: () => { extraSel = null; hoja(`<h2>Añadir alimento</h2><input type="search" id="bA" placeholder="Buscar: banana, arroz, pollo…" aria-label="Buscar alimento"><div id="rA"></div><div id="fA"></div><h3 style="margin:18px 0 8px">O escribe las calorías</h3><div class="f" style="align-items:flex-end"><label class="x"><small>Qué comiste</small><input type="text" id="mN" maxlength="40"></label><label style="width:110px"><small>kcal</small><input type="number" inputmode="numeric" id="mK"></label></div><button class="b" style="margin-top:14px" data-a="cManual">Añadir</button>`, (h) => { const b = $('#bA', h); b.oninput = () => { const q = sinT(b.value); $('#fA').innerHTML = ''; $('#rA').innerHTML = q.length < 2 ? '' : Object.entries(ING).filter(([, i]) => sinT(i.n).includes(q)).sort((a, b) => !sinT(a[1].n).startsWith(q) - !sinT(b[1].n).startsWith(q)).slice(0, 5).map(([k, i]) => `<button class="lej" data-a="cSel" data-v="${k}"><span class="x">${i.n}</span><small>${i.k} kcal / 100 g</small></button>`).join('') || '<p class="sub" style="padding:10px 0">Sin resultados. Escríbelo abajo.</p>'; }; }); },
  cSel: (d) => { extraSel = d.v; const i = ING[d.v], g = i.u ? i.u[0] : 100; $('#rA').innerHTML = ''; $('#fA').innerHTML = `<div class="f" style="margin-top:12px;align-items:flex-end"><label class="x"><small>${i.n}, gramos</small><input type="number" inputmode="numeric" id="gA" value="${g}"></label><button class="b p" style="min-height:50px" data-a="cPoner">Añadir</button></div>`; },
  cPoner: () => { const g = +$('#gA').value; if (!(g > 0 && g < 3000)) return aviso('Escribe los gramos'); ponerExtra({ n: `${ING[extraSel].n}, ${g} g`, ...macros([[extraSel, g]]) }); },
  cManual: () => { const k = +$('#mK').value; if (!(k > 0 && k < 6000)) return aviso('Escribe las calorías'); ponerExtra({ n: $('#mN').value.trim() || 'Alimento', k }); },
});
function ponerExtra(x) { const d = pila.at(-1).p.d; (S.extra[d] ??= []).push(x); guardar(); cerrarHoja(); pintar(); }
VISTAS.receta = (p) => {
  const x = L.menu(p.d).find((q) => q.c === p.c); if (!x) return titulo('Receta'); const alt = L.recetasPara(p.c).filter((r) => r.id !== x.r.id);
  return { h: titulo(x.n) + `<div class="f" style="margin-bottom:16px;gap:16px">${plato(x.m, ICC[x.c])}<div class="x"><h1 style="font-size:28px">${x.r.n}</h1><span class="et" style="margin-top:4px">${ic('reloj')}${x.r.min} min · 1 porción</span></div></div>
  <div class="g2" style="grid-template-columns:repeat(4,1fr);gap:8px;text-align:center">${[[x.m.k, 'kcal'], [x.m.p, 'g prot.', 'var(--rojo)'], [x.m.h, 'g carb.', 'var(--nar)'], [x.m.g, 'g grasa', 'var(--vio)']].map(([v, n, c]) => `<div class="t" style="padding:12px 4px"><b class="num" style="font-size:25px">${Math.round(v)}</b><br><small>${c ? `<i class="pt" style="background:${c};width:8px;height:8px;margin-right:4px"></i>` : ''}${n}</small></div>`).join('')}</div>
  <h2>Ingredientes</h2><div class="t" style="padding:6px 16px">${x.r.ing.map(([k, g], i) => `${i ? '<div class="sep"></div>' : ''}<div class="f" style="padding:9px 0;justify-content:space-between"><span>${ING[k].n}</span><b style="font-weight:600;text-align:right">${cantidad(k, g * x.f)}</b></div>`).join('')}</div><p class="sub">Pesos en crudo, ajustados a tus calorías.</p>
  <h2>Preparación</h2><ol class="pasos">${x.r.pasos.map((t) => `<li><span>${t}</span></li>`).join('')}</ol>
  ${alt.length ? `<h2>Cambiar por</h2><div class="t" style="padding:4px 16px">${alt.map((r) => `<button class="lej" data-a="cCambiar" data-v="${r.id}"><span class="x"><h3>${r.n}</h3><small>${r.min} min</small></span>${ic('cambiar')}</button>`).join('')}</div>` : ''}`, pie: `<button class="b ${x.ok ? 's' : ''}" data-a="cOk2">${ic('ok')}${x.ok ? 'Comido. Desmarcar' : 'Marcar como comido'}</button>` };
};
Object.assign(ACC, { cCambiar: (d) => { const p = pila.at(-1).p; L.cambiarPlato(p.d, p.c, d.v); pintar(false); $('.vista').scrollTop = 0; aviso('Plato cambiado'); }, cOk2: () => { const p = pila.at(-1).p; L.comerPlato(p.d, p.c); if (S.comidas[p.d][p.c].ok) ACC.atras(); else pintar(); } });
VISTAS.compra = () => {
  const l = L.listaCompra(iso()), g = {}; for (const [k, v] of Object.entries(l)) (g[ING[k].c] ??= []).push([k, v]); const f = L.lunes(); if (S.compra.s !== f) S.compra = { s: f, k: [] };
  const fmt = (k, v) => (ING[k].u ? cantidad(k, Math.ceil(v / ING[k].u[0]) * ING[k].u[0]) : v >= 1000 ? (Math.ceil(v / 50) / 20).toLocaleString('es') + (/leche|bebida/.test(k) ? ' l' : ' kg') : cantidad(k, v).replace(/^1 cuchara\w+ \((.*)\)$/, '$1'));
  return { h: titulo('Lista de compras') + `<p class="sub">Del ${fecha(iso())} al ${fecha(masDias(iso(), 6))}, para una persona.</p>` + ['Carnes y pescados', 'Huevos y lácteos', 'Verduras', 'Frutas', 'Cereales y legumbres', 'Despensa'].filter((c) => g[c]).map((c) => `<h2>${c}</h2><div class="t" style="padding:4px 16px">${g[c].sort((a, b) => b[1] - a[1]).map(([k, v]) => { const on = S.compra.k.includes(k); return `<button class="lej" data-a="cComp" data-v="${k}" role="checkbox" aria-checked="${on}" style="${on ? 'opacity:.5' : ''}"><span class="chk ${on ? 'on' : ''}" style="width:30px;height:30px;border-radius:9px">${ic('ok', 'ch')}</span><span class="x" style="${on ? 'text-decoration:line-through' : ''}">${ING[k].n}</span><b style="font-weight:600">${fmt(k, v)}</b></button>`; }).join('')}</div>`).join('') };
};
ACC.cComp = (d) => { const k = S.compra.k; S.compra.k = k.includes(d.v) ? k.filter((x) => x !== d.v) : [...k, d.v]; guardar(); pintar(); };
VISTAS.dieta = () => { const p = S.perfil, o = L.objetivos(); return titulo('Alimentación') + `<h2 style="margin-top:4px">Tipo de dieta</h2><div class="chips">${chips(Object.entries(DIETAS).map(([k, d]) => ['dieta:' + k, d.n]), 'dieta:' + p.dieta, 'diPon')}</div><h2>Evitar</h2>${evitarUI(p, 'diPon')}
  <h2>Tu objetivo diario</h2><div class="t"><p style="margin-bottom:6px">Gastas unas <b>${mil(o.gasto)} kcal</b> al día y tu meta es <b>${mil(o.k)} kcal</b> para ${META[p.meta][0].toLowerCase()}.</p><p class="sub">Calculado con la fórmula de Mifflin‑St Jeor según tu peso, altura, edad, sexo y días de entrenamiento. Es una estimación: revisa tu peso cada dos semanas y ajusta.</p>${o.nota ? `<p style="margin-top:8px;color:var(--nar)">${o.nota}</p>` : ''}</div><p class="sub">Los filtros ayudan a elegir, pero revisa siempre las etiquetas si tienes una alergia o celiaquía.</p>`; };
ACC.diPon = (d) => { const p = S.perfil, [k, v] = d.v.split(':'); if (k === 'dieta') p.dieta = v; else p.evitar = p.evitar.includes(v) ? p.evitar.filter((x) => x !== v) : [...p.evitar, v]; rehacerMenus(); };
function rehacerMenus() { const h = iso(); for (const f in S.comidas) if (f >= h) { const c = S.comidas[f], ok = {}; for (const q in c) if (c[q].ok) ok[q] = c[q]; delete S.comidas[f]; if (Object.keys(ok).length) S.comidas[f] = { ...L.menu(f).reduce((a, x) => ({ ...a, [x.c]: { r: x.r.id, ok: 0 } }), {}), ...ok }; } guardar(); pintar(); }
const conEvitar = () => N || S.perfil, trasEvitar = () => { if (N) pintar(); else rehacerMenus(); };
Object.assign(ACC, {
  evAbrir: () => { if (N) leerBv(); escribe = !escribe; pintar(); if (escribe) $('#evT')?.focus(); },
  evMas: () => { const p = conEvitar(), l = $('#evT').value.split(/[,;\n]/).map((x) => x.trim().slice(0, 40)).filter((x) => x.length > 1); if (!l.length) return aviso('Escribe al menos un alimento'); p.evitarMas ??= []; for (const x of l) if (p.evitarMas.length < 30 && !p.evitarMas.some((y) => sinT(y) === sinT(x))) p.evitarMas.push(x[0].toUpperCase() + x.slice(1)); escribe = true; trasEvitar(); },
  evQuitar: (d) => { conEvitar().evitarMas.splice(d.i, 1); trasEvitar(); },
});
document.addEventListener('keydown', (e) => { if (e.key === 'Enter' && e.target.id === 'evT') { e.preventDefault(); ACC.evMas(); } });

/* ================= desafíos ================= */
function tarjDes(k) { const d = L.DESAFIOS[k], q = S.desafios[k], n = q?.d.length || 0, hoy = q?.d.includes(iso()); return `<button class="des ${d.col}" data-a="ir" data-v="desafio" data-p='{"id":"${k}"}'><div class="x"><h3>${d.n}</h3><p>${q ? (n >= d.dias ? 'Completado' : hoy ? 'Hecho por hoy' : `Día ${n + 1}: ${d.meta(n)}`) : d.d}</p><p style="margin:12px 0 6px;font-weight:600">${n} de ${d.dias} días</p><div class="prog" style="background:#0004"><i style="width:${(100 * n) / d.dias}%;background:#fff"></i></div></div>${d.img ? img(d.img) : ic('agua', 'gota')}</button>`; }
VISTAS.desafios = () => { const l = L.logros(); return `<div class="barra"><h1>Desafíos</h1></div>${Object.keys(L.DESAFIOS).map(tarjDes).join('')}<h2>Logros, ${l.filter((x) => x.ok).length} de ${l.length}</h2><div class="logros">${l.map((x) => `<div class="t logro ${x.ok ? 'si' : ''}"><div class="m">${ic(x.ok ? 'medalla' : 'candado', 'gr')}</div><h3>${x.n}</h3><small>${x.d}</small>${x.ok ? '' : `<small style="color:var(--t);margin-top:6px">${mil(x.v)} / ${mil(x.t)}</small>`}</div>`).join('')}</div>`; };
VISTAS.desafio = ({ id }) => {
  const d = L.DESAFIOS[id], q = S.desafios[id], n = q?.d.length || 0, hoy = q?.d.includes(iso()), fin = n >= d.dias;
  return { h: titulo(d.n) + `<p style="margin-bottom:16px">${d.d}. Un paso al día; si fallas uno, continúas donde lo dejaste.</p><div class="t"><small>${fin ? 'Resultado' : hoy ? 'Mañana' : 'Hoy, día ' + (n + 1)}</small><h3 style="font-size:22px">${fin ? 'Desafío completado' : d.meta(Math.min(n, d.dias - 1))}</h3></div><div class="dias">${Array.from({ length: d.dias }, (_, i) => `<span class="${i < n ? 'si' : i === n && !hoy ? 'ya' : ''}">${i < n ? ic('ok') : i + 1}</span>`).join('')}</div>`,
    pie: fin ? `<button class="b s" data-a="deRe" data-v="${id}">Empezar de nuevo</button>` : hoy ? `<button class="b" disabled>Hecho por hoy, vuelve mañana</button>` : `<button class="b" data-a="deIr" data-v="${id}">${id === 'agua' ? (q ? 'Registrar agua' : 'Aceptar desafío') : n ? 'Comenzar día ' + (n + 1) : 'Aceptar y comenzar'}</button>` };
};
Object.assign(ACC, { deRe: (d) => { delete S.desafios[d.v]; guardar(); pintar(); }, deIr: (d) => { const id = d.v, q = (S.desafios[id] ??= { ini: iso(), d: [] }); guardar(); if (id === 'agua') return tab('comida'); ir('sesion', { s: L.DESAFIOS[id].s(q.d.length), desafio: id }); } });

/* ================= perfil ================= */
VISTAS.perfil = (p) => {
  const h = iso(); p.m ??= h.slice(0, 7); const [a, m] = p.m.split('-').map(Number), n = new Date(a, m, 0).getDate(), ini = (new Date(a, m - 1, 1).getDay() + 6) % 7, H = S.historial.filter((x) => x.f.startsWith(p.m)), dias = new Set(H.map((x) => x.f)), nv = L.nivelXp(), ra = L.racha(), kg = S.pesos;
  const min = H.reduce((t, x) => t + x.min, 0), kc = H.reduce((t, x) => t + x.kcal, 0), lv = H.reduce((t, x) => t + (x.kg || 0), 0);
  return `<div class="barra"><div style="flex:1"><h1>${esc(S.perfil.nombre) || 'Tu perfil'}</h1></div><button class="redondo" data-a="ir" data-v="ajustes" aria-label="Ajustes">${ic('ajustes')}</button></div>
  <div class="t"><div class="f" style="margin-bottom:10px"><h3 class="x">Nivel ${nv.n}</h3><small>${nv.r} / ${nv.q} puntos</small></div>${barra(nv.r, nv.q)}<div class="f" style="margin-top:14px;color:var(--nar)">${ic('fuego')}<b style="font-weight:600">${ra ? `Racha de ${ra} semana${ra > 1 ? 's' : ''}` : 'Entrena esta semana para iniciar tu racha'}</b></div></div>
  <button class="t f" data-a="ir" data-v="mapa" style="display:flex">${ic('cuerpo', 'gr')}<span class="x"><h3>Mapa de recuperación</h3><small>Qué músculos están listos para entrenar</small></span>${ic('der')}</button>
  <button class="t f" data-a="ir" data-v="semana" style="display:flex">${ic('perfil', 'gr')}<span class="x"><h3>Resumen semanal</h3><small>Volumen por músculo y comparación</small></span>${ic('der')}</button>
  <button class="t f" data-a="ir" data-v="records" style="display:flex">${ic('trofeo', 'gr')}<span class="x"><h3>Récords</h3><small>Tu mejor marca en cada ejercicio</small></span>${ic('der')}</button>
  <button class="t f" data-a="ir" data-v="medidas" style="display:flex">${ic('balanza', 'gr')}<span class="x"><h3>Medidas</h3><small>Cintura, brazos, piernas y más</small></span>${ic('der')}</button>
  <button class="t f" data-a="ir" data-v="fotos" style="display:flex">${ic('cuerpo', 'gr')}<span class="x"><h3>Fotos de progreso</h3><small>Compara antes y ahora, en privado</small></span>${ic('der')}</button>
  <div class="f" style="margin:26px 0 12px"><h2 class="x" style="margin:0">${MES[m - 1]} ${a}</h2><button class="redondo" data-a="peMes" data-n="-1" aria-label="Mes anterior">${ic('izq')}</button><button class="redondo" data-a="peMes" data-n="1" aria-label="Mes siguiente" ${p.m >= h.slice(0, 7) ? 'disabled style="opacity:.35"' : ''}>${ic('der')}</button></div>
  <div class="g2" style="margin-bottom:12px">${[[H.length, 'entrenamientos', 'pesa'], [mil(min), 'minutos', 'reloj'], [mil(kc), 'kcal', 'fuego'], [mil(lv), 'kg levantados', 'balanza']].map(([v, t, i]) => `<div class="t cifra f"><div class="x"><span class="num">${v}</span><br><small>${t}</small></div>${ic(i)}</div>`).join('')}</div>
  <div class="t"><div class="cal">${['L', 'M', 'X', 'J', 'V', 'S', 'D'].map((x) => `<small>${x}</small>`).join('')}${'<span></span>'.repeat(ini)}${Array.from({ length: n }, (_, i) => { const f = `${p.m}-${String(i + 1).padStart(2, '0')}`; return dias.has(f) ? `<button class="si" data-a="peDia" data-v="${f}" aria-label="Ver entrenamientos del ${i + 1}">${i + 1}</button>` : `<span class="${f === h ? 'h' : ''} ${f > h ? 'fut' : ''}">${i + 1}</span>`; }).join('')}</div></div>
  <h2>Peso corporal</h2><div class="t"><div class="f"><span class="x"><b class="num" style="font-size:32px">${L.pesoActual()}</b> kg</span><button class="b p" data-a="pePeso">${ic('mas')}Registrar</button></div>${kg.length > 1 ? linea(kg.slice(-40).map((x) => x.kg), kg.slice(-40).map((x) => x.f), 'kg') : '<p class="sub" style="margin-top:8px">Registra tu peso una vez por semana para ver la evolución.</p>'}</div>
  <h2>Entrenamientos</h2>${H.length ? `<div class="t" style="padding:4px 16px">${[...H].reverse().map(filaH).join('<div class="sep"></div>')}</div>` : `<p class="sub">Aún no hay sesiones en ${MES[m - 1].toLowerCase()}.</p>`}`;
};
const filaH = (x) => `<button class="lej" data-a="ir" data-v="resumen" data-p='{"i":${S.historial.indexOf(x)}}'>${img(x.ej.find((e) => POR_ID[e.id])?.id || 'plancha', 'mini')}<span class="x"><h3>${esc(x.n)}</h3><small>${fecha(x.f)} · ${x.min} min · ${x.kcal} kcal</small></span>${ic('der')}</button>`;
Object.assign(ACC, {
  peMes: (d) => { const p = pila.at(-1).p, [a, m] = p.m.split('-').map(Number), q = new Date(a, m - 1 + +d.n, 1), s = iso(q).slice(0, 7); if (s <= iso().slice(0, 7)) { p.m = s; pintar(); } },
  peDia: (d) => { const l = S.historial.filter((x) => x.f === d.v); if (l.length === 1) return ir('resumen', { i: S.historial.indexOf(l[0]) }); hoja(`<h2>${fecha(d.v)}</h2>${l.map(filaH).join('')}`, (h) => h.addEventListener('click', (e) => e.target.closest('.lej') && cerrarHoja(), { once: true })); },
  pePeso: () => hoja(`<h2>Registrar peso</h2><label class="c"><span>Peso de hoy (kg)</span><input type="number" inputmode="decimal" step="0.1" id="nP" value="${L.pesoActual()}"></label><button class="b" data-a="pePeso2">Guardar</button>`),
  pePeso2: () => { const k = parseFloat($('#nP').value.replace(',', '.')); if (!(k >= 30 && k <= 300)) return aviso('Escribe un peso entre 30 y 300 kg'); const f = iso(), u = S.pesos.at(-1); if (u?.f === f) u.kg = k; else S.pesos.push({ f, kg: k }); S.perfil.peso = k; guardar(); cerrarHoja(); pintar(); },
});
/* ---------- resumen de una sesión ---------- */
function fig(el, mapa, o = {}) { let v, vivo = true; visor().then((x) => { if (!vivo || !$(el)) return; v = x; v.pausa = true; v.montar($(el)); v.estatico(mapa, o); v.autogiro = o.giro ?? 0; v.alTocar = o.tocar || null; }); return () => { vivo = false; if (v) { v.autogiro = 0; v.alTocar = null; v.pausa = false; v.desmontar(); } }; }
VISTAS.resumen = (p) => {
  const x = S.historial[p.i]; if (!x) return titulo('Sesión'); const mt = Object.entries(x.m || {}).sort((a, b) => b[1] - a[1]), mx = mt[0]?.[1] || 1;
  if (p.nueva && p.desafio && !p.contado) { p.contado = 1; p.dia = L.avanzarDesafio(p.desafio); }
  return { h: (p.nueva ? `<h1 style="font-size:38px;margin:6px 0 2px">Sesión completada</h1><p class="sub" style="margin-bottom:14px">${esc(x.n)}</p>` : titulo(esc(x.n)) + `<p class="sub" style="margin:-6px 0 14px">${fecha(x.f)}</p>`) +
    `<div class="escena" id="r3" style="height:330px;margin-top:0"><span class="pista">${ic('girar', 'ch')}Músculos trabajados</span></div>
    <div class="g2" style="margin:14px 0">${[[x.min, 'minutos'], [x.kcal, 'kcal aprox.'], [x.ej.reduce((t, e) => t + e.s.length, 0), 'series'], [x.kg ? mil(x.kg) : x.ej.length, x.kg ? 'kg levantados' : 'ejercicios']].map(([a, b]) => `<div class="t cifra"><span class="num">${a}</span><br><small>${b}</small></div>`).join('')}</div>
    ${x.rec ? `<div class="t f" style="color:var(--nar)">${ic('medalla', 'gr')}<span class="x"><h3>Nuevo récord</h3><span class="sub">${x.rec.map((i) => POR_ID[i]?.n).join(', ')}</span></span></div>` : ''}${p.dia ? `<div class="t f">${ic('trofeo', 'gr')}<h3 class="x">${L.DESAFIOS[p.desafio].n}: día ${S.desafios[p.desafio].d.length} completado</h3></div>` : ''}
    ${p.nueva ? `<h2>¿Cómo te resultó?</h2><div class="seg3">${[['facil', 'Fácil'], ['bien', 'Justo'], ['duro', 'Muy duro']].map(([k, n]) => `<button class="${x.sens === k ? 'on' : ''}" data-a="reSens" data-v="${k}" data-i="${p.i}" style="text-align:center;min-height:52px">${n}</button>`).join('')}</div>` : ''}
    <h2>Ejercicios</h2><div class="t" style="padding:4px 16px">${x.ej.filter((e) => POR_ID[e.id]).map((e) => `<button class="lej" data-a="ir" data-v="ejercicio" data-p='{"id":"${e.id}"}'>${img(e.id, 'mini')}<span class="x"><h3>${POR_ID[e.id].n}</h3><small>${e.s.map(([r, k]) => (k ? `${k} kg × ${r}` : r + (POR_ID[e.id].s ? ' s' : ''))).join(' · ')}</small></span></button>`).join('')}</div>`,
    pie: p.nueva ? `<button class="b" data-a="reFin">Terminar</button>` : `<button class="b" data-a="reRep" data-i="${p.i}">${ic('cambiar')}Repetir esta sesión</button>`,
    tras: () => fig('#r3', Object.fromEntries(mt.map(([m, v]) => [m, v / mx > 0.66 ? 1 : v / mx > 0.33 ? 0.6 : 0.3])), { az: 0, giro: 28 }) };
};
Object.assign(ACC, { reSens: (d, b) => { S.historial[d.i].sens = d.v; guardar(); b.parentNode.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); }, reFin: () => tab('hoy'), reRep: (d) => { const s = structuredClone(S.historial[d.i].s); if (!s?.b?.length) return aviso('Esta sesión no se puede repetir'); s.b = s.b.filter((x) => POR_ID[x.id]); ir('sesion', { s }); } });
/* ---------- mapa de recuperación ---------- */
const colR = (f) => (f > 0.66 ? [226, 44, 28, 245] : f > 0.33 ? [246, 138, 26, 235] : f > 0.08 ? [240, 200, 60, 225] : [46, 178, 112, 215]);
VISTAS.mapa = () => {
  const f = L.fatiga(), l = Object.keys(MUSCULOS).filter((m) => m !== 'cuello' && m !== 'tibial'), pct = (m) => Math.round(100 - (f[m] || 0) * 100), can = l.filter((m) => pct(m) < 92).sort((a, b) => pct(a) - pct(b));
  return { h: `<div class="escena" id="m3" style="height:min(58vh,500px)"><button class="redondo a1" data-a="atras" aria-label="Volver">${ic('atras')}</button><button class="redondo a3" data-a="giro3d" aria-label="Ver por detrás">${ic('girar')}</button><span class="pista">Toca un músculo</span></div><h1 style="margin:14px 0 6px">Mapa de recuperación</h1><div class="mus" style="margin-bottom:16px;font-size:14px">${[['#2eb270', 'Listo'], ['#f0c83c', 'Casi listo'], ['#f68a1a', 'Recuperando'], ['#e22c1c', 'Cansado']].map(([c, n]) => `<span><i class="pt" style="background:${c}"></i>${n}</span>`).join('')}</div>
  ${can.length ? `<div class="t">${can.map((m) => `<div class="mac"><div class="f"><span>${nomM(m)}</span><span class="sub">${pct(m)} %</span></div>${barra(pct(m), 100, `rgb(${colR(f[m]).slice(0, 3)})`)}</div>`).join('')}</div>` : '<div class="t"><h3>Todo listo para entrenar</h3><p class="sub">Después de cada sesión verás aquí qué músculos necesitan descanso.</p></div>'}<p class="sub">Estimación según tus series de los últimos días. Tus planes evitan los músculos más cansados.</p>`,
    tras: () => fig('#m3', Object.fromEntries(l.map((m) => [m, colR(f[m] || 0)])), { az: 12, tocar: (m) => { if (m) hoja(`<h2>${nomM(m)}</h2><p class="sub" style="margin-bottom:16px">${m === 'cuello' ? 'Trabaja como estabilizador.' : `${pct(m)} % recuperado. Esta semana: ${Math.round(L.volumenSemana()[m] || 0)} series.`}</p>${m === 'cuello' ? '' : `<button class="b" data-a="verM" data-v="${m}">Ver ejercicios</button>`}`); } }) };
};
ACC.verM = (d) => { cerrarHoja(); FB.a = 'm:' + d.v; FB.q = ''; ir('biblioteca'); };
/* ---------- resumen semanal ---------- */
VISTAS.semana = () => {
  const h = iso(), a = L.hechosSemana(), b = L.hechosSemana(masDias(h, -7)), s = (l, k) => l.reduce((t, x) => t + (x[k] || 0), 0), v = Object.entries(L.volumenSemana()).sort((x, y) => y[1] - x[1]), mx = Math.max(10, v[0]?.[1] || 1);
  const dif = (x, y, u) => { const d = Math.round(x - y); return d === 0 ? 'igual que la anterior' : `${d > 0 ? '+' : '−'}${mil(Math.abs(d))} ${u} que la anterior`; };
  const falta = ['pecho', 'dorsal', 'cuadriceps', 'isquios', 'gluteos', 'delt_lat', 'abdomen'].filter((m) => (L.volumenSemana()[m] || 0) < 3);
  let k = 0, p = 0, n = 0; for (let i = 0; i < 7; i++) { const c = L.consumido(masDias(h, -i)); if (c.k) { k += c.k; p += c.p; n++; } }
  return titulo('Tu semana') + `<div class="t cifra"><span class="num">${a.length} de ${S.perfil.dias}</span><br><small>entrenamientos, ${dif(a.length, b.length, '')}</small></div><div class="g2"><div class="t cifra"><span class="num">${s(a, 'min')}</span> min<br><small>${dif(s(a, 'min'), s(b, 'min'), 'min')}</small></div><div class="t cifra"><span class="num">${mil(s(a, 'kcal'))}</span> kcal<br><small>${dif(s(a, 'kcal'), s(b, 'kcal'), 'kcal')}</small></div></div>
  <h2>Series por músculo</h2>${v.length ? `<div class="t">${v.map(([m, q]) => `<div class="mac"><div class="f"><span>${nomM(m)}</span><span class="sub">${q.toLocaleString('es')}</span></div>${barra(q, mx, 'var(--rojo)')}</div>`).join('')}</div>${falta.length ? `<p class="sub">Con poco trabajo esta semana: ${falta.map((m) => nomM(m).toLowerCase()).join(', ')}.</p>` : ''}` : '<p class="sub">Completa un entrenamiento para ver el reparto.</p>'}
  <h2>Alimentación, 7 días</h2><div class="t">${n ? `<p>Media de <b>${mil(k / n)} kcal</b> y <b>${Math.round(p / n)} g de proteína</b> en ${n} día${n > 1 ? 's' : ''} con registro.</p>` : '<p class="sub">Marca tus comidas para ver el promedio.</p>'}</div>`;
};

/* ================= ajustes ================= */
const ALIAS = 'russofranco86.mp';
VISTAS.ajustes = () => {
  const p = S.perfil, a = S.ajustes, fil = (k, n, v, i) => `<button class="lej" data-a="ajEd" data-v="${k}">${ic(i)}<span class="x"><h3>${n}</h3></span><span class="sub" style="text-align:right">${v}</span>${ic('der', 'ch')}</button>`;
  return titulo('Ajustes') + `<h2 style="margin-top:0">Tema</h2>${temasUI()}<h2>Tu plan</h2><div class="t" style="padding:4px 16px">${fil('meta', 'Objetivo', META[p.meta][0], 'trofeo')}${fil('nivel', 'Nivel', NIV[p.nivel][1], 'velocidad')}<button class="lej" data-a="ir" data-v="horario">${ic('campana')}<span class="x"><h3>Días, horario y avisos</h3><small>${L.diasDe().map((x) => DIAS[x].slice(0, 3)).join(', ')}${p.franja ? ' · ' + rango(p.franja) : ''}</small></span>${ic('der', 'ch')}</button>${fil('min', 'Minutos por sesión', p.min, 'reloj')}${fil('datos', 'Datos personales', `${p.edad} años, ${p.altura} cm`, 'perfil')}<button class="lej" data-a="ir" data-v="equipo">${ic('pesa')}<span class="x"><h3>Equipo</h3></span><span class="sub">${p.equipo.length || 'Ninguno'}</span>${ic('der', 'ch')}</button><button class="lej" data-a="ir" data-v="dieta">${ic('comida')}<span class="x"><h3>Alimentación</h3></span><span class="sub">${DIETAS[p.dieta].n}</span>${ic('der', 'ch')}</button></div>
  <h2>Durante la sesión</h2><div class="t" style="padding:4px 16px">${interruptor('ajVoz', a.voz, 'Guía por voz', 'Anuncia ejercicios, descansos y cambios')}<div class="sep"></div>${interruptor('ajSon', a.sonido, 'Pitidos', 'Cuenta atrás y avisos')}<div class="sep"></div>${interruptor('ajVib', a.vibrar, 'Vibración')}<div class="sep"></div><button class="lej" data-a="ir" data-v="musica"><span class="x"><b style="font-weight:600">Música</b><br><small>Pistas sin publicidad y tus canciones</small></span><span class="sub">${conMusica() ? 'Activada' : 'Apagada'}</span>${ic('der', 'ch')}</button></div>
  <h2>Tus datos</h2><div class="t" style="padding:4px 16px"><button class="lej" data-a="exportar">${ic('bajar')}<span class="x"><h3>Guardar copia</h3><small>Para cambiar de móvil o reinstalar</small></span></button><button class="lej" data-a="importar">${ic('subir')}<span class="x"><h3>Restaurar copia</h3></span></button><button class="lej" data-a="borrar" style="color:#ff8b7a">${ic('basura')}<span class="x"><h3>Borrar todo</h3></span></button></div>
  <h2>Acerca de</h2><div class="t">${nativo?.version ? `<p style="margin-bottom:10px">Versión ${esc(nativo.version())}</p>` : ''}<p class="sub">Todo se guarda en tu dispositivo: sin cuentas, sin anuncios y sin conexión.</p><p class="sub" style="margin-top:10px">Orientación general para adultos sanos. Detente si sientes dolor, mareo o presión en el pecho, y consulta a un profesional si tienes dudas.</p><p class="sub" style="margin-top:10px">Figura 3D: MakeHuman (CC0). Motor 3D: three.js (MIT). Iconos: Lucide (ISC). Tipografía: Barlow (OFL). Música original de la app.</p></div>
  <div class="t"><h3 style="display:flex;align-items:center;gap:10px">${ic('cafe')}Dona un café</h3><p class="sub" style="margin-top:6px">Si la app te sirve, puedes invitarme un café por Mercado Pago con este alias:</p><p style="margin:12px 0;font-size:20px;font-weight:600;user-select:text;-webkit-user-select:text;overflow-wrap:anywhere">${ALIAS}</p><button class="b" data-a="copiarAlias">${ic('copiar')}Copiar alias</button></div>`;
};
const opc = { meta: ['Objetivo', Object.entries(META).map(([k, v]) => [k, v[0]])], nivel: ['Nivel', NIV.map((x) => [x[0], x[1]])], min: ['Minutos por sesión', [10, 15, 20, 30, 45, 60].map((x) => [x, x])] };
Object.assign(ACC, {
  ajEd: (d) => { const p = S.perfil; if (d.v === 'datos') return hoja(`<h2>Datos personales</h2><label class="c"><span>Nombre</span><input type="text" id="a_n" maxlength="24" value="${esc(p.nombre)}"></label><div class="g2"><label class="c"><span>Edad</span><input type="number" id="a_e" value="${p.edad}"></label><label class="c"><span>Altura (cm)</span><input type="number" id="a_a" value="${p.altura}"></label></div><label class="c"><span>Sexo biológico</span><select id="a_s"><option value="m" ${p.sexo === 'm' ? 'selected' : ''}>Hombre</option><option value="f" ${p.sexo === 'f' ? 'selected' : ''}>Mujer</option></select></label><button class="b" data-a="ajDatos">Guardar</button>`); const [t, l] = opc[d.v]; hoja(`<h2>${t}</h2>${l.map(([k, n]) => `<button class="op ${String(p[d.v]) === String(k) ? 'on' : ''}" style="background:var(--s2)" data-a="ajPon" data-k="${d.v}" data-v="${k}"><h3>${n}</h3></button>`).join('')}`); },
  ajPon: (d) => { S.perfil[d.k] = d.k === 'meta' ? d.v : +d.v; S.hoy = null; S.cre = null; guardar(); cerrarHoja(); pintar(); aviso('Plan actualizado'); },
  ajDatos: () => { const p = S.perfil, q = { edad: +$('#a_e').value, altura: +$('#a_a').value, peso: L.pesoActual() }, e = valido(q); if (e) return aviso(e); Object.assign(p, { nombre: $('#a_n').value.trim(), edad: q.edad, altura: q.altura, sexo: $('#a_s').value }); guardar(); cerrarHoja(); pintar(); },
  ajVoz: () => { S.ajustes.voz = !S.ajustes.voz; guardar(); pintar(); if (S.ajustes.voz) hablar('Guía por voz activada'); }, ajSon: () => { S.ajustes.sonido = !S.ajustes.sonido; guardar(); pintar(); }, ajVib: () => { S.ajustes.vibrar = !S.ajustes.vibrar; guardar(); pintar(); },
  copiarAlias: async () => {
    let ok = true;
    if (nativo?.copiar) nativo.copiar(ALIAS); else try { await navigator.clipboard.writeText(ALIAS); } catch { ok = false; }
    aviso(ok ? 'Alias copiado' : 'No se pudo copiar. Mantén pulsado el alias para copiarlo');
  },
  exportar: () => { const t = JSON.stringify(S), n = `frmusculos-${iso()}.json`; if (nativo?.exportar) return nativo.exportar(n, t); hoja(`<h2>Guardar copia</h2><p class="sub" style="margin-bottom:14px">Copia este texto y guárdalo en un lugar seguro. Para restaurarlo, pégalo en Restaurar copia.</p><button class="b" id="cp">Copiar</button>`, (h) => ($('#cp', h).onclick = async () => { try { await navigator.clipboard.writeText(t); aviso('Copia en el portapapeles'); cerrarHoja(); } catch { aviso('No se pudo copiar en este navegador'); } })); },
  importar: () => hoja(`<h2>Restaurar copia</h2><p class="sub" style="margin-bottom:14px">Reemplaza todo lo que hay ahora en la aplicación.</p><label class="b" style="cursor:pointer">Elegir archivo<input type="file" id="fI" accept=".json,application/json,text/plain" style="position:absolute;opacity:0;width:1px;height:1px"></label><label class="c" style="margin-top:16px"><span>O pega el texto de la copia</span><input type="text" id="tI"></label><button class="b s" data-a="impTxt">Restaurar texto</button>`, (h) => ($('#fI', h).onchange = async (e) => { const f = e.target.files[0]; if (f) importa(await f.text()); })),
  impTxt: () => importa($('#tI').value), borrar: () => confirmar('¿Borrar todos tus datos?', 'Se eliminan historial, rutinas, medidas, fotos, canciones y perfil de este dispositivo. No se puede deshacer.', 'Borrar todo', () => { L.borrarTodo(); borrarFotos().catch(() => {}); borrarCanciones().catch(() => {}); tab('hoy'); }, 1),
});
function importa(t) { let d; try { d = JSON.parse(t); L.reemplazar(d); } catch (e) { return aviso(e instanceof SyntaxError ? 'El archivo no es una copia válida' : e.message); } N = null; cerrarHoja(); tab('hoy'); aviso('Copia restaurada'); }

L.cargar(); L.alGuardar(() => { sincAvisos(); ponerTema(); }); sincAvisos(); ponerTema(); if (S.curso && !S.curso.pasos?.length) delete S.curso;
pintar(false);
