// Inventario del equipo de casa: qué hay, en qué estado, dónde está y qué conviene sumar.
import { $, ic, esc, VISTAS, ACC, pila, pintar, ir, hoja, cerrarHoja, titulo, chips, aviso } from './nucleo.js';
import { S, guardar } from './logica.js';
import { EJ, EQUIPO, posible, conviene } from './ejercicios.js';
import { img } from './app.js';

export const KITS = { basico: ['Básico', ['colchoneta', 'mancuernas', 'banda', 'minibanda', 'cuerda']], funcional: ['Funcional', ['soportes', 'rueda', 'cuerda', 'banda', 'handgrip']], barra: ['Barra y discos', ['barra', 'disco', 'mancuernas', 'banda', 'colchoneta']], suspension: ['Suspensión', ['trx', 'colchoneta', 'minibanda']] };
export const kitsUI = (tengo, a) => `<h2>Kits para casa</h2><div class="fila">${Object.entries(KITS).map(([k, [n, l]]) => { const on = l.every((x) => tengo.includes(x)); return `<button class="chip ${on ? 'on' : ''}" data-a="${a}" data-v="${k}" aria-pressed="${on}">${n}</button>`; }).join('')}</div>`;
export const ponKit = (tengo, k) => { const l = KITS[k][1]; return l.every((x) => tengo.includes(x)) ? tengo.filter((x) => !l.includes(x)) : [...new Set([...tengo, ...l])]; };

const EST = { nuevo: 'Nuevo', bueno: 'En buen estado', revisar: 'Para revisar', cambiar: 'Para cambiar' };
const inv = () => (S.inventario ??= {});
const CASA = ['colchoneta', 'mancuernas', 'banda', 'minibanda', 'banda_tela', 'pesa_rusa', 'cuerda', 'trx', 'rueda', 'soportes', 'tabla_flex', 'step', 'banco_incl', 'barra_fija', 'tobilleras', 'handgrip', 'barra', 'piso_goma', 'fitball', 'rodillo', 'anillas'];
/** lo que más ejercicios suma según el objetivo, sin repetir lo que ya hay */
export function sugeridos() {
  const p = S.perfil, t = p.equipo, base = EJ.filter((e) => posible(e, t)).length, tipo = { perder: 'cardio', ganar: 'fuerza', tonificar: 'fuerza', salud: 'movilidad' }[p.meta];
  return CASA.filter((k) => !t.includes(k)).map((k) => { const n = EJ.filter((e) => posible(e, [...t, k]) && !posible(e, t)), c = EJ.filter((e) => posible(e, t) && conviene(e).includes(k)).length; return { k, n: n.length, c, v: n.length + n.filter((e) => e.t === tipo).length * 0.7 + (k === 'colchoneta' ? 12 : c * 0.05) }; }).filter((x) => x.n || x.c).sort((a, b) => b.v - a.v).slice(0, 4);
}
VISTAS.inventario = () => {
  const l = Object.keys(EQUIPO).filter((k) => S.perfil.equipo.includes(k)), i = inv(), mal = l.filter((k) => ['revisar', 'cambiar'].includes(i[k]?.e)), sg = sugeridos();
  const g = {}; for (const k of l) (g[i[k]?.l || ''] ??= []).push(k); const lug = Object.keys(g).sort((a, b) => (a === '') - (b === '') || a.localeCompare(b, 'es'));
  return { h: titulo('Inventario') + `<p class="sub" style="margin-bottom:14px">${l.length ? `${l.length} ${l.length > 1 ? 'elementos' : 'elemento'} en casa. Toca uno para anotar cantidad, peso, estado y lugar.` : 'Marca primero el equipo que tienes.'}</p>${mal.length ? `<div class="nota">${ic('alerta')}<p>Revisa antes de usar: ${mal.map((k) => EQUIPO[k].n.toLowerCase()).join(', ')}.</p></div>` : ''}` + lug.map((q) => `${lug.length > 1 || q ? `<h2>${q ? esc(q) : 'Sin lugar anotado'}</h2>` : ''}<div class="t" style="padding:4px 14px">${g[q].map((k) => { const x = i[k] || {}, d = [x.p && esc(x.p), x.e && EST[x.e]].filter(Boolean).join(' · '); return `<button class="lej" data-a="ivEd" data-v="${k}">${img('eq_' + k, 'mini')}<span class="x"><h3>${EQUIPO[k].n}${x.q > 1 ? ` × ${x.q}` : ''}</h3><small>${d || 'Sin datos'}</small></span>${ic('lapiz', 'ch')}</button>`; }).join('<div class="sep"></div>')}</div>`).join('')
    + (sg.length ? `<h2>Qué te conviene sumar</h2><p class="sub" style="margin:-6px 0 12px">Según tu objetivo y lo que ya tienes, para no comprar repetido.</p><div class="t" style="padding:4px 14px">${sg.map((x) => `<div class="lej">${img('eq_' + x.k, 'mini')}<span class="x"><h3>${EQUIPO[x.k].n}</h3><small>${x.n ? `Suma ${x.n} ejercicio${x.n > 1 ? 's' : ''}` : `Más cómodo en ${x.c} ejercicios`}</small></span><button class="b s p" data-a="ivTengo" data-v="${x.k}">Ya lo tengo</button></div>`).join('<div class="sep"></div>')}</div><p class="sub">Antes de comprar, mira la carga máxima: un banco o soporte que se mueve con tu peso más el de la barra es peligroso, por barato que sea.</p>` : ''),
    pie: `<button class="b" data-a="ir" data-v="equipo">Marcar equipo</button>` };
};
Object.assign(ACC, {
  ivEd: (d) => { const x = inv()[d.v] || {}, lg = [...new Set(Object.values(inv()).map((y) => y.l).filter(Boolean))]; hoja(`<h2>${EQUIPO[d.v].n}</h2><div class="g2" style="gap:0 12px"><label class="c"><span>Cantidad</span><input type="number" inputmode="numeric" id="ivQ" min="1" max="99" value="${x.q || 1}"></label><label class="c"><span>Peso o resistencia</span><input type="text" id="ivP" maxlength="40" placeholder="2 × 5 kg" value="${esc(x.p || '')}"></label></div><label class="c"><span>Estado</span><select id="ivE">${Object.entries({ '': 'Sin anotar', ...EST }).map(([k, n]) => `<option value="${k}" ${k === (x.e || '') ? 'selected' : ''}>${n}</option>`).join('')}</select></label><label class="c"><span>Dónde está</span><input type="text" id="ivL" maxlength="40" list="ivLl" placeholder="Dormitorio, garaje" value="${esc(x.l || '')}"></label><datalist id="ivLl">${lg.map((y) => `<option value="${esc(y)}">`).join('')}</datalist><button class="b" data-a="ivOk" data-v="${d.v}">Guardar</button>`); },
  ivOk: (d) => { const q = parseInt($('#ivQ').value, 10); if (!(q >= 1 && q <= 99)) return aviso('Escribe una cantidad entre 1 y 99'); const x = { q, p: $('#ivP').value.trim(), e: $('#ivE').value, l: $('#ivL').value.trim() }; for (const k in x) if (!x[k]) delete x[k]; inv()[d.v] = x; guardar(); cerrarHoja(); pintar(); },
  ivTengo: (d) => { S.perfil.equipo = [...S.perfil.equipo, d.v]; S.hoy = null; guardar(); pintar(); aviso(`${EQUIPO[d.v].n}: añadido`); },
});
