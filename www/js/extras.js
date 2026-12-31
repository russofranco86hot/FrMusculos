// Programas, calculadoras, intervalos, medidas, fotos y récords.
import { $, ic, VISTAS, ACC, pila, pintar, ir, hoja, cerrarHoja, confirmar, aviso, titulo, chips, pitido, vibrar, hablar, despierta } from './nucleo.js';
import * as L from './logica.js';
import { S, guardar, iso } from './logica.js';
import { POR_ID } from './ejercicios.js';
import { PROGRAMAS, sesionDe, todoPosible } from './programas.js';
import { fotos, ponerFoto, quitarFoto } from './fotos.js';
import { img, linea, fecha } from './app.js';

const NIVEL = ['Principiante', 'Intermedio', 'Avanzado'];
const es = (n, d = 1) => String(Math.round(n * 10 ** d) / 10 ** d).replace('.', ',');
const lee = (s) => parseFloat(String(s).replace(',', '.'));
const par = () => pila.at(-1).p;

/* ---------- programas ---------- */
VISTAS.programas = (p) => {
  p.f ??= 'todos'; const eq = S.perfil.equipo, l = PROGRAMAS.filter((x) => p.f === 'todos' || (p.f === 'mio' ? todoPosible(x, eq) : x.niv === +p.f));
  return titulo('Programas') + `<div class="fila" style="margin-bottom:14px">${chips([['todos', 'Todos'], ['mio', 'Con mi equipo'], ...NIVEL.map((n, i) => [String(i), n])], p.f, 'prFil')}</div>` + (l.length ? l.map((x) => `<button class="t f" data-a="ir" data-v="programa" data-p='{"id":"${x.id}"}' style="display:flex">${img(x.img, 'mini')}<span class="x"><h3>${x.n}</h3><small>${x.d}</small><br><small>${x.dias.length} días · ${NIVEL[x.niv]}</small></span>${ic('der')}</button>`).join('') : '<p class="sub">Ningún programa coincide. Prueba con otro filtro.</p>');
};
VISTAS.programa = ({ id }) => {
  const p = PROGRAMAS.find((x) => x.id === id), hechos = (i) => S.historial.filter((h) => h.n === sesionDe(p, i).n).length, n = p.dias.map((_, i) => hechos(i)), sig = n.indexOf(Math.min(...n));
  return { h: titulo(p.n) + `<p style="margin-bottom:6px">${p.d}.</p><p class="sub" style="margin-bottom:16px">${NIVEL[p.niv]} · ${p.dias.length} días por semana, con al menos uno de descanso entre medias si puedes.${todoPosible(p, S.perfil.equipo) ? '' : ' Pide equipo que no tienes marcado: puedes cambiar cualquier ejercicio al abrir el día.'}</p>` + p.dias.map((d, i) => { const s = sesionDe(p, i); return `<button class="t" data-a="prDia" data-v="${id}" data-i="${i}"><div class="f"><span class="x"><h3>${d.n}</h3><small>${Math.round(L.duracion(s.b))} min · ${d.l.length} ejercicios${n[i] ? ` · hecho ${n[i]} ${n[i] > 1 ? 'veces' : 'vez'}` : ''}</small></span>${ic('der')}</div><p class="sub" style="margin-top:8px">${d.l.map((x) => POR_ID[x.id].n).join(', ')}</p></button>`; }).join('') + `<button class="b s" data-a="prGuardar" data-v="${id}">${ic('marcador')}Guardar todos en mis rutinas</button>`,
    pie: `<button class="b" data-a="prDia" data-v="${id}" data-i="${sig}">Abrir ${p.dias[sig].n}</button>` };
};
Object.assign(ACC, {
  prFil: (d) => { par().f = d.v; pintar(); },
  prDia: (d) => ir('sesion', { s: sesionDe(PROGRAMAS.find((x) => x.id === d.v), +d.i) }),
  prGuardar: (d) => { const p = PROGRAMAS.find((x) => x.id === d.v); let n = 0; p.dias.map((_, i) => sesionDe(p, i)).reverse().forEach((s) => { if (!S.rutinas.some((r) => r.n === s.n)) { S.rutinas.unshift(s); n++; } }); guardar(); aviso(n ? 'Rutinas guardadas en Entrenar' : 'Ya estaban guardadas'); },
});

/* ---------- discos, calentamiento y repetición máxima ---------- */
const DISCOS = [25, 20, 15, 10, 5, 2.5, 1.25], CD = { 25: '#d8382a', 20: '#2f5bff', 15: '#e0a92a', 10: '#2f9d63', 5: '#e8eaee', 2.5: '#8d96a5', 1.25: '#626b7a' };
const misDiscos = () => S.ajustes.discos || DISCOS;
/** discos por lado para llegar al peso; sobra lo que no se puede montar */
export function reparte(kg, bar, l = misDiscos()) { let r = (kg - bar) / 2; const d = []; for (const x of [...l].sort((a, b) => b - a)) while (r >= x - 1e-6 && d.length < 12) { d.push(x); r -= x; } return { d, sobra: Math.max(0, r * 2) }; }
export function dibujaDiscos(kg, bar) {
  if (kg < bar) return `<p class="sub">La barra sola ya pesa ${es(bar)} kg.</p>`; const { d, sobra } = reparte(kg, bar);
  let x = 92; const g = d.map((v) => { const h = 44 + Math.min(1, v / 20) * 82, w = v >= 10 ? 21 : 15, s = `<rect x="${x}" y="${75 - h / 2}" width="${w}" height="${h}" rx="4" fill="${CD[v]}"/>`; x += w + 3; return s; }).join('');
  return `<svg class="svgp" viewBox="0 0 ${Math.max(360, x + 60)} 150" role="img" aria-label="Discos por lado: ${d.length ? d.map((v) => es(v, 2)).join(', ') : 'ninguno'}"><rect x="0" y="70" width="80" height="10" rx="3" fill="#aeb6c3"/><rect x="78" y="60" width="11" height="30" rx="3" fill="#c9d0da"/><rect x="88" y="67" width="${Math.max(130, x - 60)}" height="16" rx="4" fill="#8d96a5"/>${g}</svg><p style="text-align:center"><b>${d.length ? 'Por lado: ' + d.map((v) => es(v, 2)).join(' + ') + ' kg' : 'Solo la barra'}</b>${sobra > 0.01 ? `<br><small>Quedan ${es(sobra, 2)} kg que no se pueden montar con tus discos</small>` : ''}</p>`;
}
export const calienta = (kg, bar = 0) => [[0.4, 8], [0.6, 5], [0.8, 3]].map(([f, r]) => [Math.max(bar, Math.round((kg * f) / 2.5) * 2.5), r]).filter(([k], i, l) => k > 0 && k < kg && (!i || k > l[i - 1][0]));
const tablaCal = (kg, bar) => { const l = calienta(kg, bar); return l.length ? l.map(([k, r], i) => `<div class="f" style="min-height:44px"><span class="x">Serie ${i + 1}</span><b>${es(k)} kg × ${r}</b></div>`).join('<div class="sep"></div>') : '<p class="sub">Con este peso no hace falta calentar por series.</p>'; };
export const barraDe = (e) => (e.eq.some((q) => q.split('|')[0] === 'barra' || q.split('|')[0] === 'barra_hex') ? S.calc?.bar ?? 20 : 0);
export const hojaDiscos = (kg, bar) => `<h2>Montar ${es(kg)} kg</h2>${dibujaDiscos(kg, bar)}<h3 style="margin:18px 0 4px">Series de calentamiento</h3>${tablaCal(kg, bar)}`;

const calc = () => (S.calc ??= { kg: 60, r: 8, bar: 20 });
VISTAS.calculadora = () => {
  const c = calc();
  return { h: titulo('Calculadora de peso') + `<div class="g2"><label class="c"><span>Peso total (kg)</span><input type="number" inputmode="decimal" step="0.5" id="cKg" value="${c.kg}"></label><label class="c"><span>Repeticiones</span><input type="number" inputmode="numeric" id="cR" value="${c.r}"></label></div>
  <h3 style="margin-bottom:8px">Mi barra</h3><div class="fila">${chips([['20', '20 kg'], ['15', '15 kg'], ['10', '10 kg'], ['7', '7 kg']], String(c.bar), 'caBar')}</div><div id="cRes"></div>
  <h2>Mis discos</h2><div class="chips">${chips(DISCOS.map((d) => [String(d), es(d, 2)]), misDiscos().map(String), 'caDisco')}</div>`, tras: () => {
    const f = () => { const kg = lee($('#cKg').value), r = parseInt($('#cR').value, 10), el = $('#cRes'); if (!(kg > 0 && kg <= 600 && r >= 1 && r <= 30)) { el.innerHTML = '<p class="sub" style="margin-top:16px">Escribe un peso de hasta 600 kg y entre 1 y 30 repeticiones.</p>'; return; } c.kg = kg; c.r = r; guardar(); const m = r === 1 ? kg : L.rm(kg, r);
      el.innerHTML = `<h2>Discos</h2><div class="t">${dibujaDiscos(kg, c.bar)}</div><h2>Calentamiento</h2><div class="t">${tablaCal(kg, c.bar)}</div><h2>Tu máximo estimado</h2><div class="t"><b class="num" style="font-size:38px">${es(m)}</b> kg a una repetición${r > 12 ? '<p class="sub">Con más de 12 repeticiones la estimación es poco fiable.</p>' : ''}<div class="sep" style="margin:12px 0"></div>${[[95, 2], [90, 4], [85, 6], [80, 8], [75, 10], [70, 12], [60, 20]].map(([q, n]) => `<div class="f" style="min-height:36px"><span class="x">${q} %</span><span class="x"><b>${es((m * q) / 100)} kg</b></span><small>${n} rep aprox.</small></div>`).join('')}</div>`; };
    $('#cKg').oninput = $('#cR').oninput = f; f(); } };
};
Object.assign(ACC, {
  caBar: (d) => { calc().bar = +d.v; guardar(); pintar(); },
  caDisco: (d) => { const v = +d.v, l = misDiscos(), n = l.includes(v) ? l.filter((x) => x !== v) : [...l, v]; if (!n.length) return aviso('Deja al menos un disco'); S.ajustes.discos = n; guardar(); pintar(); },
});

/* ---------- temporizador de intervalos ---------- */
const PRE = { tabata: ['Tabata', 20, 10, 8], hiit: ['HIIT', 40, 20, 10], emom: ['Cada minuto', 45, 15, 12], boxeo: ['Asaltos', 180, 60, 5] };
const mm = (s) => `${Math.floor(s / 60)}:${String(Math.ceil(s) % 60).padStart(2, '0')}`; let T = null;
const inter = () => (S.inter ??= { t: 20, d: 10, n: 8 });
VISTAS.intervalos = () => {
  const i = inter(), fila = (k, n, v, p) => `<div class="paso" style="margin-bottom:10px"><button class="redondo" data-a="inAj" data-k="${k}" data-n="${-p}" aria-label="Menos ${n.toLowerCase()}">${ic('menos')}</button><div class="x"><h3>${v}</h3><small>${n}</small></div><button class="redondo" data-a="inAj" data-k="${k}" data-n="${p}" aria-label="Más ${n.toLowerCase()}">${ic('mas')}</button></div>`;
  return { h: titulo('Intervalos') + (T ? '<div class="reloj" id="inR"></div>' : `<div class="fila" style="margin-bottom:16px">${Object.entries(PRE).map(([k, [n, t, d, r]]) => `<button class="chip ${i.t === t && i.d === d && i.n === r ? 'on' : ''}" data-a="inPre" data-v="${k}">${n}</button>`).join('')}</div>${fila('t', 'Trabajo', mm(i.t), 5)}${fila('d', 'Descanso', mm(i.d), 5)}${fila('n', 'Rondas', i.n, 1)}<p class="sub" style="text-align:center">Total ${mm(i.n * i.t + (i.n - 1) * i.d)}</p>`),
    pie: T ? `<div class="g2"><button class="b s" data-a="inFin">Terminar</button><button class="b" data-a="inPausa" id="inP">${T.pausa ? 'Seguir' : 'Pausa'}</button></div>` : `<button class="b" data-a="inYa">${ic('play')}Empezar</button>`,
    tras: () => { if (T) pintaT(); return () => { if (pila.at(-1)?.v !== 'intervalos') paraT(); }; } };
};
function paraT() { if (!T) return; clearInterval(T.id); T = null; despierta(false); }
function pintaT() { const e = $('#inR'); if (!e || !T) return; const h = `<small>${T.f === 'prep' ? 'Prepárate' : `Ronda ${T.r} de ${T.c.n}`}</small><b style="color:${T.f === 't' ? 'var(--nar)' : T.f === 'd' ? 'var(--ver)' : 'inherit'}">${T.f === 'prep' ? Math.ceil(T.q) : mm(Math.ceil(T.q))}</b><h2>${{ prep: 'Empieza enseguida', t: 'Trabajo', d: 'Descanso' }[T.f]}</h2>`; if (h !== T.h || !e.innerHTML) e.innerHTML = T.h = h; }
function ticT() {
  if (!T || T.pausa) return; const a = performance.now(); let dt = (a - T.u) / 1000; T.u = a; const antes = Math.ceil(T.q); T.q -= dt; const x = Math.ceil(T.q); if (x !== antes && x > 0 && x <= 3) { pitido(760); vibrar(35); }
  while (T && T.q <= 0) { if (T.f === 't' && T.r >= T.c.n) { paraT(); pitido(1320, 0.5); vibrar([80, 60, 80]); hablar('Terminaste'); aviso('Intervalos completados'); pintar(false); return; } if (T.f === 't' && T.c.d) { T.f = 'd'; T.q += T.c.d; pitido(520, 0.3); hablar('Descansa'); } else { if (T.f !== 'prep') T.r++; T.f = 't'; T.q += T.c.t; pitido(1175, 0.35); vibrar(120); hablar('Trabajo'); } }
  pintaT();
}
Object.assign(ACC, {
  inPre: (d) => { const [, t, r, n] = PRE[d.v]; S.inter = { t, d: r, n }; guardar(); pintar(); },
  inAj: (d) => { const i = inter(), [a, b] = { t: [5, 900], d: [0, 600], n: [1, 60] }[d.k]; i[d.k] = Math.max(a, Math.min(b, i[d.k] + +d.n)); guardar(); pintar(); },
  inYa: () => { T = { c: { ...inter() }, f: 'prep', q: 5, r: 1, u: performance.now(), pausa: false }; T.id = setInterval(ticT, 100); despierta(true); pintar(false); },
  inPausa: () => { T.pausa = !T.pausa; T.u = performance.now(); $('#inP').textContent = T.pausa ? 'Seguir' : 'Pausa'; }, inFin: () => { paraT(); pintar(false); },
});

/* ---------- medidas ---------- */
const MED = { cintura: 'Cintura', cadera: 'Cadera', pecho: 'Pecho', hombros: 'Hombros', brazo: 'Brazo', antebrazo: 'Antebrazo', muslo: 'Muslo', gemelo: 'Gemelo', cuello: 'Cuello', grasa: 'Grasa corporal' };
const un = (k) => (k === 'grasa' ? '%' : 'cm');
VISTAS.medidas = () => {
  const m = S.medidas, con = Object.keys(MED).filter((k) => m.some((x) => x[k]));
  return { h: titulo('Medidas') + (con.length ? con.map((k) => { const l = m.filter((x) => x[k]), d = Math.round((l.at(-1)[k] - l[0][k]) * 10) / 10; return `<div class="t"><div class="f"><h3 class="x">${MED[k]}</h3><b class="num" style="font-size:26px">${es(l.at(-1)[k])}</b><small>${un(k)}</small></div>${l.length > 1 ? `<small>${d ? `${d > 0 ? '+' : '−'}${es(Math.abs(d))} ${un(k)} desde el ${fecha(l[0].f)}` : 'Sin cambios desde el inicio'}</small>${linea(l.slice(-40).map((x) => x[k]), l.slice(-40).map((x) => x.f), un(k))}` : `<small>${fecha(l[0].f)}</small>`}</div>`; }).join('') : '<p class="sub">Mídete cada dos o cuatro semanas, a la misma hora y sin apretar la cinta. Con dos registros verás la evolución.</p>') + (m.length ? `<h2>Registros</h2><div class="t" style="padding:4px 16px">${m.map((x, i) => `<div class="f" style="min-height:58px"><span class="x">${fecha(x.f)}<br><small>${Object.keys(x).length - 1} medidas</small></span><button class="redondo" data-a="meQuitar" data-i="${i}" aria-label="Eliminar registro">${ic('basura')}</button></div>`).reverse().join('<div class="sep"></div>')}</div>` : ''), pie: `<button class="b" data-a="meNueva">${ic('mas')}Registrar medidas</button>` };
};
Object.assign(ACC, {
  meNueva: () => { const u = S.medidas.at(-1) || {}; hoja(`<h2>Medidas de hoy</h2><p class="sub" style="margin-bottom:14px">Rellena solo las que quieras.</p><div class="g2" style="gap:0 12px">${Object.entries(MED).map(([k, n]) => `<label class="c"><span>${n} (${un(k)})</span><input type="number" inputmode="decimal" step="0.1" data-m="${k}" placeholder="${u[k] ?? ''}"></label>`).join('')}</div><button class="b" data-a="meGuardar">Guardar</button>`); },
  meGuardar: () => {
    const x = {}; for (const e of document.querySelectorAll('[data-m]')) { if (!e.value) continue; const v = lee(e.value), k = e.dataset.m, [a, b] = k === 'grasa' ? [2, 70] : [10, 250]; if (!(v >= a && v <= b)) return aviso(`${MED[k]}: escribe un valor entre ${a} y ${b}`); x[k] = Math.round(v * 10) / 10; }
    if (!Object.keys(x).length) return aviso('Escribe al menos una medida'); const f = iso(), u = S.medidas.at(-1); if (u?.f === f) Object.assign(u, x); else S.medidas.push({ f, ...x }); guardar(); cerrarHoja(); pintar();
  },
  meQuitar: (d) => confirmar('¿Eliminar este registro?', fecha(S.medidas[d.i].f), 'Eliminar', () => { S.medidas.splice(d.i, 1); guardar(); pintar(); }, 1),
});

/* ---------- fotos ---------- */
VISTAS.fotos = () => ({ h: titulo('Fotos de progreso') + `<p class="sub" style="margin-bottom:14px">Se guardan solo en este dispositivo. No se suben a ningún sitio ni entran en la copia de seguridad.</p><div id="fo"></div>`, pie: `<label class="b" style="cursor:pointer;position:relative">${ic('mas')}Añadir foto<input type="file" id="foI" accept="image/*" style="position:absolute;opacity:0;width:1px;height:1px"></label>`,
  tras: () => {
    let vivo = true; const el = $('#fo'), carga = async () => {
      let l; try { l = await fotos(); } catch { if (vivo) el.innerHTML = '<p class="sub">Este navegador no permite guardar fotos.</p>'; return; } if (!vivo) return;
      const fg = (x, t) => `<figure class="foto"><img src="${x.d}" alt="Foto del ${fecha(x.f)}"><figcaption>${t}<small>${fecha(x.f)}</small></figcaption></figure>`;
      el.innerHTML = l.length ? (l.length > 1 ? `<h2 style="margin-top:0">Antes y ahora</h2><div class="g2">${fg(l[0], 'Primera')}${fg(l.at(-1), 'Última')}</div><h2>Todas</h2>` : '') + `<div class="fotos">${[...l].reverse().map((x) => `<button data-f="${x.id}" aria-label="Ver foto del ${fecha(x.f)}"><img src="${x.d}" alt=""><small>${fecha(x.f)}</small></button>`).join('')}</div>` : '<p>Usa siempre la misma luz, distancia y postura. Una foto al mes basta.</p>';
      el.querySelectorAll('[data-f]').forEach((b) => (b.onclick = () => { const x = l.find((y) => y.id === +b.dataset.f); hoja(`<img src="${x.d}" alt="Foto del ${fecha(x.f)}" style="width:100%;max-height:62vh;object-fit:contain;border-radius:14px"><p style="margin:10px 0 14px">${fecha(x.f)}</p><div class="g2"><button class="b s" data-a="cerrarHoja">Cerrar</button><button class="b r" id="foB">Eliminar</button></div>`, (h) => ($('#foB', h).onclick = async () => { await quitarFoto(x.id); cerrarHoja(); carga(); })); }));
    };
    $('#foI').onchange = async (e) => { const a = e.target.files[0]; if (!a) return; try { await ponerFoto(a, iso()); aviso('Foto guardada'); } catch { aviso('No se pudo abrir esa imagen'); } if (vivo) { e.target.value = ''; carga(); } };
    carga(); return () => { vivo = false; };
  } });

/* ---------- récords ---------- */
VISTAS.records = () => {
  const l = Object.entries(S.cargas).filter(([id, c]) => POR_ID[id] && c.length).map(([id, c]) => { const m = c.reduce((a, b) => (L.rm(b.kg, b.r) > L.rm(a.kg, a.r) ? b : a)); return { id, m, v: m.r === 1 ? m.kg : L.rm(m.kg, m.r) }; }).sort((a, b) => b.v - a.v);
  return titulo('Récords') + (l.length ? `<p class="sub" style="margin-bottom:12px">Tu mejor serie en cada ejercicio y el máximo estimado a una repetición.</p><div class="t" style="padding:4px 16px">${l.map((x) => `<button class="lej" data-a="ir" data-v="ejercicio" data-p='{"id":"${x.id}"}'>${img(x.id, 'mini')}<span class="x"><h3>${POR_ID[x.id].n}</h3><small>${es(x.m.kg)} kg × ${x.m.r} · ${fecha(x.m.f)}</small></span><span style="text-align:right"><b class="num" style="font-size:24px">${es(x.v)}</b><br><small>kg máx.</small></span></button>`).join('<div class="sep"></div>')}</div>` : '<p class="sub">Aquí aparecerán tus mejores series cuando entrenes con peso.</p>');
};
