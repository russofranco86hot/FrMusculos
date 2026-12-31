// Sesión guiada: demostración 3D, series, descansos, cargas y voz.
import { VISTAS, ACC, $, ic, ir, pila, pintar, hablar, callar, pitido, vibrar, despierta, reemplazar, hoja, cerrarHoja } from './nucleo.js';
import { S, guardar, sugerencia, registrar } from './logica.js';
import { POR_ID } from './ejercicios.js';
import { visor } from './figura.js';
import { conMusica, suena, paraMusica, alternaMusica } from './musica.js';
import { barraDe, hojaDiscos } from './extras.js';

let J = null, reloj = 0;
const FASE = { cal: 'Calentamiento', main: 'Entrenamiento', enf: 'Enfriamiento' };
export const enCurso = () => !!S.curso;

export function comenzar(s, extra = {}) {
  const pasos = [];
  for (let i = 0; i < s.b.length; i++) { // las superseries alternan sus ejercicios en cada vuelta
    const g = [i]; while (s.b[i].sup && s.b[i + 1]?.fase === s.b[i].fase) g.push(++i);
    for (let k = 0; k < Math.max(...g.map((j) => s.b[j].series)); k++) for (const j of g) if (k < s.b[j].series) pasos.push({ i: j, k });
  }
  if (!pasos.length) return;
  S.curso = { s, extra, pasos, n: 0, seg: 0, det: s.b.map((b) => ({ ...b, sets: [] })), t: Date.now() }; guardar(); ir('reproductor', { alSalir });
}
export const continuar = () => ir('reproductor', { alSalir });
function alSalir() {
  if (!J || !S.curso) return true;
  const est = J.pausa; J.pausa = true; dibujar();
  hoja(`<h2>¿Terminar la sesión?</h2><p class="sub" style="margin-bottom:18px">Puedes seguir más tarde desde Hoy, o guardar lo que llevas hecho.</p><button class="b" data-a="rSeguir">Seguir entrenando</button><div class="g2" style="margin-top:10px"><button class="b s" data-a="rDespues">Dejar para luego</button><button class="b s" data-a="rGuardar">Terminar y guardar</button></div><button class="b s" style="margin-top:10px" data-a="rBorrar">Descartar sesión</button>`);
  J.estaba ??= est; return false;
}
const salir = () => { parar(); pila.pop(); if (!pila.length) pila.push({ v: 'hoy', p: {} }); pintar(false); };
function parar() { clearInterval(reloj); reloj = 0; callar(); paraMusica(); despierta(false); J = null; }

VISTAS.reproductor = () => ({
  crudo: 1, h: `<div class="rep"><div class="escena" id="esc3d"><div class="av"><i id="avz"></i></div><button class="redondo a1" data-a="atras" aria-label="Salir" style="top:18px">${ic('cerrar')}</button><button class="redondo a2" data-a="rVoz" aria-label="Voz" id="bvoz" style="top:18px">${ic(S.ajustes.voz ? 'voz' : 'mudo')}</button><button class="redondo" data-a="rMus" id="bmus" aria-label="Música" aria-pressed="${conMusica()}" style="top:18px;right:70px">${ic('musica')}</button><button class="redondo a3" data-a="rInfo" aria-label="Cómo se hace">${ic('info')}</button><div id="desc"></div></div><div class="bajo" id="bajo"></div></div>`,
  tras: () => {
    const c = S.curso; if (!c) { setTimeout(salir); return; }
    J = { c, resta: 0, modo: 'prep', pausa: false, kg: null, r: null }; despierta(true);
    entrar(c.n, true); clearInterval(reloj); reloj = setInterval(tic, 100); J.u = performance.now();
    return () => { const v = J?.v; if (J) parar(); v?.desmontar(); };
  },
});

const suaveAhora = () => blq().fase === 'enf' || POR_ID[blq().id].t === 'movilidad' && blq().fase !== 'cal';
const paso = () => J.c.pasos[J.c.n], blq = () => J.c.s.b[paso().i];
const dosLados = (e) => e.s && (e.u || (e.t === 'movilidad' && e.an.alt));
const total = (b, e) => (e.s ? b.v * (e.u ? 2 : 1) : 0);
async function mostrar(id) { const v = await visor(); if (!J) return; J.v = v; const e = POR_ID[id]; if (J.id3 !== id) { J.id3 = id; v.ejercicio(e.an, e.m); v.vel = 1; } const el = $('#esc3d'); if (el) v.montar(el); v.pausa = false; }

function entrar(n, prep) {
  J.c.n = n; guardar(); const b = blq(), e = POR_ID[b.id], s = sugerencia(b.id), ult = J.c.det[paso().i].sets.at(-1);
  J.r = b.v; J.kg = e.kg ? ult?.kg ?? s.kg : null; J.sug = s; J.tot = total(b, e); J.resta = J.tot; J.mitad = false;
  J.modo = prep ? 'prep' : 'hacer'; if (prep) { J.prep = S.ajustes.cuenta; J.ini = false; }
  mostrar(b.id); dibujar(); suena(suaveAhora());
  const q = e.s ? `${b.v} segundos${e.u ? ' por lado' : ''}` : `${b.v} repeticiones${e.u ? ' por lado' : ''}`;
  hablar(paso().k ? `Serie ${paso().k + 1}. ${q}.` : `${e.n}. ${q}.`);
}
function tic() {
  if (!J) return; const a = performance.now(), dt = Math.min(J.modo === 'desc' ? 600 : 1.5, (a - J.u) / 1000); J.u = a; if (J.pausa) return;
  const antes = J.modo === 'prep' ? J.prep : J.resta; J.c.seg += dt;
  if (J.modo === 'prep') { J.prep -= dt; cuenta(antes, J.prep); if (J.prep <= 0) { J.modo = 'hacer'; pitido(1175, 0.35); vibrar(120); dibujar(); } else num(J.prep); return; }
  if (J.modo === 'desc') { J.resta -= dt; cuenta(antes, J.resta); if (Math.ceil(antes) === 11 && Math.ceil(J.resta) === 10 && J.dt > 20) hablar(`Prepárate: ${POR_ID[blq().id].n}`); if (J.resta <= 0) finDescanso(); else num(J.resta); return; }
  if (J.modo === 'hacer' && J.tot) {
    J.resta -= dt; const e = POR_ID[blq().id];
    if (dosLados(e) && !J.mitad && J.resta <= J.tot / 2) { J.mitad = true; hablar('Cambia de lado'); pitido(700, 0.3); vibrar([60, 60, 60]); }
    cuenta(antes, J.resta); if (J.resta <= 0) hecho(); else num(J.resta);
  }
}
function cuenta(a, b) { const x = Math.ceil(b); if (x !== Math.ceil(a) && x <= 3 && x > 0) { pitido(760); vibrar(35); } }
const num = (s) => { const e = $('#num'); const t = String(Math.max(0, Math.ceil(s))); if (e && e.textContent !== t) e.textContent = t; };
function hecho() {
  const p = paso(), b = blq(), e = POR_ID[b.id]; J.c.det[p.i].sets.push(e.s ? { s: b.v, ...(J.kg ? { kg: J.kg, r: b.v } : {}) } : { r: J.r, ...(J.kg ? { kg: J.kg } : {}) });
  const q = J.c.pasos[J.c.n + 1]; vibrar(90); avanzar(q && q.i !== p.i && q.k === p.k && b.sup ? 5 : b.desc);
}
function avanzar(desc) {
  if (J.c.n + 1 >= J.c.pasos.length) return terminar();
  J.c.n++; guardar(); J.modo = 'desc'; J.dt = J.resta = Math.max(3, desc); J.pausa = false; const b = blq(), e = POR_ID[b.id]; pitido(520, 0.3);
  mostrar(b.id); dibujar(); hablar(desc >= 15 ? `Descansa ${desc} segundos` : `Sigue: ${e.n}`);
}
function finDescanso() { pitido(1175, 0.35); vibrar(150); entrar(J.c.n, false); }
function terminar() {
  const c = J.c, h = c.det.some((d) => d.sets.length) ? registrar(c.s, c.det, c.seg) : null; delete S.curso; S.hoy = null; guardar(); parar();
  if (!h) { pila.pop(); pintar(false); return; }
  pitido(1320, 0.5); hablar('¡Buen trabajo! Sesión terminada.'); reemplazar('resumen', { i: S.historial.length - 1, nueva: 1, desafio: c.det.reduce((t, d) => t + d.sets.length, 0) >= c.pasos.length * 0.6 ? c.extra.desafio : null });
}
function dibujar() {
  const el = $('#bajo'); if (!el || !J) return; const b = blq(), e = POR_ID[b.id], p = paso();
  $('#avz').style.width = (100 * J.c.n) / J.c.pasos.length + '%';
  const d = $('#desc');
  if (J.modo === 'desc') {
    d.innerHTML = `<div class="descanso"><b style="font-size:20px">Descanso</b><div class="grande" id="num">${Math.ceil(J.resta)}</div><div class="f"><button class="b s p" data-a="rMas" data-n="-10">−10 s</button><button class="b s p" data-a="rMas" data-n="20">+20 s</button></div></div>`;
    el.innerHTML = `<small>A continuación${p.k ? '' : ' · ' + FASE[b.fase]}${b.sup || J.c.s.b[p.i - 1]?.sup ? ' · Superserie' : ''}</small><h1 style="margin:2px 0 4px">${e.n}</h1><p class="sub" style="margin-bottom:14px">Serie ${p.k + 1} de ${b.series} · ${b.v} ${e.s ? 'segundos' : 'repeticiones'}${e.u ? ' por lado' : ''}</p><div class="ctr"><button class="b" data-a="rSaltarDesc">Saltar descanso</button></div>`; return;
  }
  d.innerHTML = J.modo === 'prep' ? `<div class="descanso"><b style="font-size:20px">Prepárate</b><div class="grande" id="num">${Math.ceil(J.prep)}</div></div>` : '';
  const kgs = J.kg != null && !e.s ? `<div class="pesos"><div class="ajuste"><button data-a="rKg" data-n="-1" aria-label="Menos peso">${ic('menos')}</button><div><b>${J.kg}</b><br><small>kg${e.eq[0].startsWith('mancuernas') && !['extension_triceps', 'pullover', 'sentadilla_goblet', 'remo_mancuerna'].includes(e.id) ? ' cada una' : ''}</small></div><button data-a="rKg" data-n="1" aria-label="Más peso">${ic('mas')}</button></div><div class="ajuste"><button data-a="rRep" data-n="-1" aria-label="Menos repeticiones">${ic('menos')}</button><div><b>${J.r}</b><br><small>hechas</small></div><button data-a="rRep" data-n="1" aria-label="Más repeticiones">${ic('mas')}</button></div></div>${p.k ? '' : `<p class="sub" style="margin-bottom:10px">${J.sug.motivo}.</p>`}${barraDe(e) ? `<button class="b s p" style="width:100%;margin-bottom:10px" data-a="rDiscos">${ic('pesa')}Discos y calentamiento</button>` : ''}` : '';
  el.innerHTML = `<small>${FASE[b.fase]} · Serie ${p.k + 1} de ${b.series}</small><div class="f" style="justify-content:space-between;margin:2px 0 ${kgs ? 0 : 14}px;gap:12px"><h1 style="flex:1;min-width:0">${e.n}</h1><div class="grande" style="flex:none;white-space:nowrap;font-size:${kgs ? 52 : 68}px">${e.s ? `<span ${J.modo === 'prep' ? '' : 'id="num"'}>${Math.ceil(J.resta)}</span><small>s</small>` : `<span>${b.v}</span><small>${e.u ? '/lado' : 'rep'}</small>`}</div></div>${kgs}
  <div class="ctr"><button class="redondo" data-a="rAnt" aria-label="Anterior">${ic('ant')}</button>${e.s || J.pausa ? `<button class="b" data-a="rPausa">${ic(J.pausa ? 'play' : 'pausa')}${J.pausa ? 'Seguir' : 'Pausa'}</button>` : `<button class="b" data-a="rHecho">${ic('ok')}Hecho</button>`}<button class="redondo" data-a="rSig" aria-label="Saltar">${ic('sig')}</button></div>`;
  if (J.v) J.v.pausa = J.pausa;
}
Object.assign(ACC, {
  rHecho: () => { if (J.modo === 'prep') J.modo = 'hacer'; hecho(); }, rSig: () => avanzar(5), rAnt: () => { if (!J.c.n) return entrar(0, true); const a = J.c.pasos[J.c.n - 1]; J.c.det[a.i].sets.splice(a.k); entrar(J.c.n - 1, true); },
  rPausa: () => { J.pausa = !J.pausa; J.u = performance.now(); dibujar(); }, rSaltarDesc: () => finDescanso(), rMas: (d) => { J.resta = Math.max(1, J.resta + +d.n); num(J.resta); },
  rKg: (d) => { const p = J.kg >= 20 ? 2.5 : J.kg >= 10 ? 1 : 0.5; J.kg = Math.max(0.5, Math.round((J.kg + +d.n * p) * 2) / 2); dibujar(); }, rRep: (d) => { J.r = Math.max(0, J.r + +d.n); dibujar(); },
  rVoz: () => { S.ajustes.voz = !S.ajustes.voz; guardar(); $('#bvoz').innerHTML = ic(S.ajustes.voz ? 'voz' : 'mudo'); if (!S.ajustes.voz) callar(); },
  rMus: () => $('#bmus').setAttribute('aria-pressed', alternaMusica(suaveAhora())),
  rInfo: () => { const e = POR_ID[blq().id], est = J.pausa; J.pausa = true; dibujar(); hoja(`<h2>${e.n}</h2><ol class="pasos">${e.pasos.map((x) => `<li><span>${x}</span></li>`).join('')}</ol><h3 style="margin:14px 0 4px">Evita</h3><ul class="lista">${e.err.map((x) => `<li>${ic('cerrar')}${x}</li>`).join('')}</ul><p style="margin:12px 0 18px"><b>Respiración:</b> ${e.resp}</p><button class="b" data-a="rCerrarInfo">Seguir</button>`); J.estaba = est; },
  rDiscos: () => { const est = J.pausa; J.pausa = true; dibujar(); hoja(`${hojaDiscos(J.kg, barraDe(POR_ID[blq().id]))}<button class="b" style="margin-top:16px" data-a="rCerrarInfo">Seguir</button>`); J.estaba = est; },
  rCerrarInfo: () => cerrarHoja(), rSeguir: () => cerrarHoja(),
  rDespues: () => { cerrarHoja(); guardar(); salir(); }, rGuardar: () => { cerrarHoja(); terminar(); }, rBorrar: () => { cerrarHoja(); delete S.curso; guardar(); salir(); },
});
addEventListener('hojacerrada', () => { if (J && J.estaba !== undefined) { J.pausa = J.estaba; delete J.estaba; J.u = performance.now(); if (J.modo !== 'desc') dibujar(); else if (J.v) J.v.pausa = false; } });
document.addEventListener('visibilitychange', () => { if (J && document.hidden) { guardar(); J.u = performance.now(); } });
