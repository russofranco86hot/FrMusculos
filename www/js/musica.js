// Música sin conexión ni publicidad: pistas propias de la app y las canciones que elija la persona.
import { $, ic, esc, VISTAS, ACC, pila, pintar, aviso, titulo, interruptor, confirmar } from './nucleo.js';
import { S, guardar } from './logica.js';

export const PISTAS = { voltaje: ['Voltaje', 'Techno', 134], hierro: ['Hierro', 'Phonk', 140], impulso: ['Impulso', 'Drum and bass', 174], ritmo: ['Paso firme', 'House', 124], neon: ['Neón', 'Synthwave', 108], calma: ['Calma', 'Para estirar', 66] };
/* canciones propias: quedan solo en el dispositivo */
const pide = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let bd; async function alm(m) { bd ??= (() => { const r = indexedDB.open('frm-musica', 1); r.onupgradeneeded = () => r.result.createObjectStore('c', { keyPath: 'id', autoIncrement: true }); return pide(r); })(); try { return (await bd).transaction('c', m).objectStore('c'); } catch (e) { bd = null; throw e; } }
export const borrarCanciones = async () => pide((await alm('readwrite')).clear());
const aj = () => (S.ajustes.mus ??= { on: false, vol: 0.5, no: ['calma'] });
export const conMusica = () => aj().on;

const el = new Audio(); el.preload = 'auto';
let M = null, turno = 0, url = null, bajo = 0; // M: { id, suave, sesion, cola }
const volumen = () => { el.volume = aj().vol * (performance.now() < bajo ? 0.25 : 1); };
async function lista(suave) {
  if (suave) return ['calma']; let p = []; try { p = (await pide((await alm('readonly')).getAllKeys())).map((k) => 'c' + k); } catch { /* sin almacén */ }
  const l = [...p, ...Object.keys(PISTAS)].filter((k) => !aj().no.includes(k)); return l.length ? l : ['voltaje'];
}
async function pon(id) {
  const t = ++turno; let b; el.pause();
  try { if (id[0] === 'c' && id !== 'calma') b = (await pide((await alm('readonly')).get(+id.slice(1))))?.b; else { const r = await fetch(`musica/${id}.ogg`); if (r.ok) b = new Blob([await r.arrayBuffer()], { type: 'audio/ogg' }); } } catch { /* sigue con otra */ }
  if (t !== turno || !M) return; if (!b) return falla();
  if (url) URL.revokeObjectURL(url); el.src = url = URL.createObjectURL(b); M.id = id; volumen(); marca();
  try { if (!document.hidden) await el.play(); M && (M.mal = 0); } catch (e) { if (t === turno && e.name === 'NotSupportedError') falla(); }
}
function falla() { if (!M) return; M.mal = (M.mal || 0) + 1; if (M.mal > 4) return paraMusica(); sigue(); }
async function sigue() { if (!M) return; const l = await lista(M.suave); if (!M) return; if (!M.cola?.length) { M.cola = l.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]); if (M.cola.length > 1 && M.cola[0] === M.id) M.cola.push(M.cola.shift()); } pon(M.cola.shift()); }
el.addEventListener('ended', () => sigue()); el.addEventListener('error', () => { if (M && el.src === url) falla(); });
/** durante la sesión; suave = estiramientos */
export function suena(suave) { if (!aj().on) return; if (M?.sesion && M.suave === !!suave) return; M = { sesion: 1, suave: !!suave, id: M?.id }; sigue(); }
export function paraMusica() { turno++; M = null; el.pause(); el.removeAttribute('src'); if (url) { URL.revokeObjectURL(url); url = null; } marca(); }
export function alternaMusica(suave) { aj().on = !aj().on; guardar(); if (aj().on) suena(suave); else paraMusica(); return aj().on; }
addEventListener('voz', (e) => { bajo = performance.now() + e.detail; volumen(); setTimeout(volumen, e.detail + 30); }); // baja mientras habla la guía
document.addEventListener('visibilitychange', () => { if (!M || !url) return; if (document.hidden) el.pause(); else el.play().catch(() => {}); });

function marca() { document.querySelectorAll('[data-a=muOir]').forEach((b) => { const s = M?.id === b.dataset.v; b.innerHTML = ic(s ? 'pausa' : 'play'); b.setAttribute('aria-label', (s ? 'Parar ' : 'Escuchar ') + b.dataset.n); }); }
const fila = (id, n, d, extra = '') => { const si = !aj().no.includes(id); return `<div class="f" style="min-height:66px"><button class="redondo" data-a="muOir" data-v="${id}" data-n="${esc(n)}" aria-label="Escuchar ${esc(n)}">${ic(M?.id === id ? 'pausa' : 'play')}</button><span class="x" style="overflow-wrap:anywhere"><b style="font-weight:600">${esc(n)}</b><br><small>${d}</small></span>${extra}${id === 'calma' ? '' : `<button class="chk ${si ? 'on' : ''}" role="checkbox" aria-checked="${si}" aria-label="Incluir ${esc(n)}" data-a="muSi" data-v="${id}">${ic('ok')}</button>`}</div>`; };
VISTAS.musica = () => ({ h: titulo('Música') + `<div class="t" style="padding:4px 16px">${interruptor('muOn', aj().on, 'Música al entrenar', 'Baja sola cuando habla la guía')}</div>
  <label class="c"><span>Volumen</span><input type="range" id="muV" min="5" max="100" value="${Math.round(aj().vol * 100)}"></label>
  <h2>Pistas de la app</h2><div class="t" style="padding:4px 16px">${Object.entries(PISTAS).map(([k, [n, e, b]]) => fila(k, n, k === 'calma' ? 'Suena en los estiramientos' : `${e}, ${b} pulsos por minuto`)).join('<div class="sep"></div>')}</div>
  <h2>Mis canciones</h2><div id="muM"></div><label class="b s" style="cursor:pointer;position:relative">${ic('mas')}Añadir del teléfono<input type="file" id="muI" accept="audio/*" multiple style="position:absolute;opacity:0;width:1px;height:1px"></label>
  <p class="sub" style="margin-top:14px">Todo suena sin conexión y sin publicidad. Tus canciones se copian solo en este dispositivo.</p>`,
  tras: () => {
    let vivo = true; const carga = async () => { let l; try { l = await pide((await alm('readonly')).getAll()); } catch { l = []; } if (!vivo) return; $('#muM').innerHTML = l.length ? `<div class="t" style="padding:4px 16px">${l.map((c) => fila('c' + c.id, c.n, `${(c.b.size / 1048576).toFixed(1).replace('.', ',')} MB`, `<button class="redondo" data-a="muQuitar" data-v="${c.id}" aria-label="Eliminar ${esc(c.n)}">${ic('basura')}</button>`)).join('<div class="sep"></div>')}</div>` : '<p class="sub" style="margin-bottom:12px">Puedes sumar tus propios archivos de audio.</p>'; };
    $('#muV').oninput = (e) => { aj().vol = +e.target.value / 100; volumen(); guardar(); };
    $('#muI').onchange = async (e) => {
      let n = 0, no = 0; for (const a of e.target.files) { if (a.size > 40 * 1048576 || (a.type && !a.type.startsWith('audio/'))) { no++; continue; } try { const b = new Blob([await a.arrayBuffer()], { type: a.type || 'audio/mpeg' }); await pide((await alm('readwrite')).add({ n: a.name.replace(/\.\w{2,4}$/, '').slice(0, 80), b })); n++; } catch { no++; } }
      aviso(no ? `${n} añadidas, ${no} no se pudieron usar (máximo 40 MB)` : n === 1 ? 'Canción añadida' : `${n} canciones añadidas`); if (vivo) { e.target.value = ''; carga(); }
    };
    carga(); return () => { vivo = false; if (pila.at(-1)?.v !== 'musica' && !M?.sesion) paraMusica(); };
  } });
Object.assign(ACC, {
  muOn: () => { aj().on = !aj().on; guardar(); pintar(); },
  muSi: (d) => { const a = aj(); a.no = a.no.includes(d.v) ? a.no.filter((x) => x !== d.v) : [...a.no, d.v]; guardar(); pintar(); },
  muOir: (d) => { if (M?.id === d.v) return paraMusica(); M = { suave: d.v === 'calma', id: d.v }; pon(d.v); },
  muQuitar: (d) => confirmar('¿Eliminar esta canción?', 'Se quita de la app; el archivo original no se toca.', 'Eliminar', async () => { if (M?.id === 'c' + d.v) paraMusica(); await pide((await alm('readwrite')).delete(+d.v)); aj().no = aj().no.filter((x) => x !== 'c' + d.v); guardar(); pintar(); }, 1),
});
