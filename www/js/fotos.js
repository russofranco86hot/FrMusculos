// Fotos de progreso: solo en este dispositivo (IndexedDB), fuera de la copia de seguridad.
const pide = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
let bd;
async function alm(modo) { bd ??= (() => { const r = indexedDB.open('frm-fotos', 1); r.onupgradeneeded = () => r.result.createObjectStore('f', { keyPath: 'id', autoIncrement: true }); return pide(r); })(); try { return (await bd).transaction('f', modo).objectStore('f'); } catch (e) { bd = null; throw e; } }
export const fotos = async () => (await pide((await alm('readonly')).getAll())).sort((a, b) => a.f.localeCompare(b.f) || a.id - b.id);
export const quitarFoto = async (id) => pide((await alm('readwrite')).delete(id));
export const borrarFotos = async () => pide((await alm('readwrite')).clear());
/** reduce la imagen antes de guardarla */
export async function ponerFoto(archivo, f) {
  const u = URL.createObjectURL(archivo), im = new Image();
  try { im.src = u; await im.decode(); const k = Math.min(1, 1280 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(im.naturalWidth * k); c.height = Math.round(im.naturalHeight * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); const d = c.toDataURL('image/jpeg', 0.84); await pide((await alm('readwrite')).add({ f, d })); } finally { URL.revokeObjectURL(u); }
}
