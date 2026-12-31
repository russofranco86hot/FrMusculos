// Navegación, utilidades de interfaz, voz y puente con Android.
import { ic } from './iconos.js';
import { S } from './logica.js';
export { ic };
export const $ = (q, e = document) => e.querySelector(q);
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
export const nativo = window.Nativo || null;
export const mil = (n) => Math.round(n).toLocaleString('es').replace(/^(\d)(\d{3})$/, '$1.$2');
export const VISTAS = {}, ACC = {};
export const pila = [{ v: 'hoy', p: {} }];
const TABS = [['hoy', 'Hoy', 'hoy'], ['entrenar', 'Entrenar', 'pesa'], ['comida', 'Comida', 'comida'], ['desafios', 'Desafíos', 'trofeo'], ['perfil', 'Perfil', 'perfil']];

let limpiar = null;
export function pintar(conservar = true) {
  const c = pila.at(-1), app = $('#app'), sc = $('.vista', app)?.scrollTop || 0, filas = [...app.querySelectorAll('.fila,.areas')].map((e) => e.scrollLeft);
  const misma = conservar && app.dataset.v === c.v;
  limpiar?.(); limpiar = null;
  const r = VISTAS[c.v](c.p), h = typeof r === 'string' ? { h: r } : r, tab = pila.length === 1 && TABS.some((t) => t[0] === c.v);
  app.innerHTML = (h.crudo ? h.h : `<main class="vista">${h.h}</main>`) + (h.pie ? `<div class="pie">${h.pie}</div>` : '') +
    (tab ? `<nav>${TABS.map(([v, n, i]) => `<button data-a="tab" data-v="${v}" ${c.v === v ? 'aria-current="page"' : ''}>${ic(i)}${n}</button>`).join('')}</nav>` : '');
  app.dataset.v = c.v;
  const m = $('.vista', app); if (m) m.scrollTop = misma ? sc : c.y || 0;
  if (misma) app.querySelectorAll('.fila,.areas').forEach((e, i) => (e.scrollLeft = filas[i] || 0));
  limpiar = h.tras?.(app) || null;
}
const anota = () => { const m = $('#app .vista'); if (m) pila.at(-1).y = m.scrollTop; };
export function ir(v, p = {}) { anota(); pila.push({ v, p }); pintar(false); }
export function reemplazar(v, p = {}) { pila[pila.length - 1] = { v, p }; pintar(false); }
export function tab(v) { pila.length = 0; pila.push({ v, p: {} }); pintar(false); }
/** devuelve false si no queda nada que cerrar (Android sale de la app) */
export function atras() {
  if ($('#hoja').classList.contains('on')) { cerrarHoja(); return true; }
  const c = pila.at(-1); if (c.p.alSalir && c.p.alSalir() === false) return true;
  if (pila.length > 1) { pila.pop(); pintar(false); return true; }
  if (c.v !== 'hoy' && S.perfil) { tab('hoy'); return true; }
  return false;
}
window.frmAtras = () => atras();

export function hoja(html, tras) { const h = $('#hoja'); h.innerHTML = `<div role="dialog" aria-modal="true">${html}</div>`; h.classList.add('on'); tras?.(h); }
export function cerrarHoja() { const h = $('#hoja'); h.classList.remove('on'); h.innerHTML = ''; dispatchEvent(new Event('hojacerrada')); }
export function confirmar(t, d, si, f, peligro) { hoja(`<h2>${t}</h2><p class="sub" style="margin-bottom:18px">${d}</p><div class="g2"><button class="b s" data-a="cerrarHoja">Cancelar</button><button class="b ${peligro ? 'r' : ''}" id="siConf">${si}</button></div>`, (h) => ($('#siConf', h).onclick = () => { cerrarHoja(); f(); })); }
let ta; export function aviso(t) { const e = $('#aviso'); e.textContent = t; e.classList.add('on'); clearTimeout(ta); ta = setTimeout(() => e.classList.remove('on'), 2600); }

document.addEventListener('click', (e) => {
  if (e.target.id === 'hoja') return cerrarHoja();
  const b = e.target.closest('[data-a]'); if (!b) return;
  const f = ACC[b.dataset.a]; if (f) f(b.dataset, b, e);
});
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') atras(); });
Object.assign(ACC, { tab: (d) => tab(d.v), atras: () => atras(), ir: (d) => ir(d.v, d.p ? JSON.parse(d.p) : {}), cerrarHoja });

export const titulo = (t, der = '') => `<div class="barra"><button class="redondo" data-a="atras" aria-label="Volver">${ic('atras')}</button><h1>${t}</h1>${der}</div>`;
export const chips = (l, act, a) => l.map(([v, n]) => `<button class="chip ${act.includes?.(v) || act === v ? 'on' : ''}" data-a="${a}" data-v="${v}" aria-pressed="${!!(act.includes?.(v) || act === v)}">${n}</button>`).join('');
export const barra = (v, t, c = 'var(--az)') => `<div class="prog"><i style="width:${Math.min(100, (100 * v) / (t || 1))}%;background:${c}"></i></div>`;
export const interruptor = (a, on, n, d) => `<button class="sw" role="switch" aria-checked="${!!on}" data-a="${a}"><span class="x"><b style="font-weight:600">${n}</b>${d ? `<br><small>${d}</small>` : ''}</span><i></i></button>`;
export const cruz = (a, l) => `<button class="redondo" data-a="${a}" aria-label="${l}">${ic('cerrar')}</button>`;

/* ---------- voz, sonido y vibración ---------- */
let voces = null;
export function hablar(t) {
  if (!S.ajustes.voz) return;
  dispatchEvent(new CustomEvent('voz', { detail: 700 + t.length * 75 }));
  if (nativo?.hablar) return nativo.hablar(t);
  try { const y = window.speechSynthesis; if (!y) return; y.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'es-ES'; voces = voces?.length ? voces : y.getVoices(); const v = voces.find((x) => /^es/i.test(x.lang)); if (v) { u.voice = v; u.lang = v.lang; } u.rate = 1.05; y.speak(u); } catch { /* sin voz */ }
}
export function callar() { try { nativo?.callar ? nativo.callar() : window.speechSynthesis?.cancel(); } catch { /* */ } }
let ctx;
export function pitido(f = 880, d = 0.14) {
  if (S.ajustes.sonido) try { ctx ??= new (window.AudioContext || window.webkitAudioContext)(); ctx.resume?.(); const o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f; g.gain.setValueAtTime(0.0001, ctx.currentTime); g.gain.exponentialRampToValueAtTime(0.28, ctx.currentTime + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + d); o.connect(g).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + d + 0.02); } catch { /* */ }
}
export const vibrar = (p = 60) => { if (S.ajustes.vibrar) try { navigator.vibrate?.(p); } catch { /* */ } };
let wl; export async function despierta(si) { if (nativo?.despierta) return nativo.despierta(!!si); try { if (si) wl = await navigator.wakeLock?.request('screen'); else { await wl?.release(); wl = null; } } catch { /* */ } }
