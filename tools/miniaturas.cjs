// Genera www/img/*.webp (hombre) y www/img/f/*.webp (mujer) a partir de la figura 3D. Uso: node tools/miniaturas.cjs [m|f|mf] [ids]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..'), tipos = { '.js': 'text/javascript', '.html': 'text/html', '.json': 'application/json', '.png': 'image/png' };
(async () => {
  const sv = http.createServer((q, r) => { const f = path.join(raiz, decodeURI(q.url.split('?')[0])); if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { if (q.url === '/_') { r.setHeader('content-type', 'text/html'); return r.end('<body>'); } r.statusCode = 404; return r.end(); } r.setHeader('content-type', tipos[path.extname(f)] || 'application/octet-stream'); fs.createReadStream(f).pipe(r); }).listen(0);
  const url = `http://localhost:${sv.address().port}`, args = process.argv.slice(2), sexos = /^(m|f|mf)$/.test(args[0]) ? args.shift() : 'mf', solo = args;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ids = solo.length ? solo : null, N = 4;
  for (const sx of sexos) await Promise.all(Array.from({ length: N }, async (_, w) => {
    const p = await b.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message)); await p.goto(url + '/_');
    const out = await p.evaluate(async ([ids, w, N, sx]) => {
      const F = await import('/www/js/figura.js'), { POR_ID, AREAS, EQUIPO } = await import('/www/js/ejercicios.js');
      const v = new F.Visor(await F.cargarRecursos(sx), { preservar: true }); v.suelo.visible = false; const res = [];
      const l = (ids || [...Object.keys(POR_ID), ...Object.keys(AREAS).map((a) => 'area_' + a), 'portada', ...Object.keys(EQUIPO).map((k) => 'eq_' + k)]).filter((x) => sx === 'm' || !x.startsWith('eq_')).filter((_, i) => i % N === w);
      for (const id of l) {
        if (id === 'portada') { v.tam(640, 860, 1); v.estatico({}, { az: -20, elv: 0, pose: { ...F.POSE_MAPA, hr: [0, 0, 0], ch: [-6, 0, 0], a: { u: [1, 0.12, 0.15], v: [-0.42, 1, 0.1], pm: [-1, -0.35, 0], g: 1 }, nk: [4, 10, 0] } }); v.caja.min.y = 0.72; v.caja.getCenter(v.centro); v.zoom = 1; v.render(); }
        else if (id.startsWith('eq_')) { v.tam(260, 260, 1); v.objeto(id.slice(3)); }
        else if (id.startsWith('area_')) {
          const k = id.slice(5), m = AREAS[k].m, atras = ['espalda', 'triceps', 'lumbar', 'gluteos', 'isquios', 'gemelos'].includes(k), pier = ['gluteos', 'isquios', 'cuadriceps', 'aductores', 'gemelos'].includes(k);
          v.tam(300, 360, 1); const mp = {}; (m || Object.keys(F.MUSCULOS).filter((x) => x !== 'cuello')).forEach((x) => (mp[x] = 1)); v.estatico(mp, { az: atras ? 168 : 10, elv: 2 });
          const [a, b2] = k === 'gemelos' ? [0.0, 0.62] : k === 'gluteos' ? [0.55, 1.2] : pier ? [0.32, 1.06] : [0.9, 1.72]; v.caja.min.set(-0.3, a, -0.05); v.caja.max.set(0.3, b2, 0.1); v.caja.getCenter(v.centro); v.zoom = 1.12; v.render();
        } else {
          const e = POR_ID[id]; v.tam(360, 360, 1); v.ejercicio(e.an, e.m); const s = v.sec; v.cuadro(e.an.seq ? s.slice(0, id === 'burpees' ? 2 : id === 'sentadilla_salto' ? 3 : Math.floor(s.length / 2)).reduce((t, x) => t + x[1], 0) : s[0][1] + 0.01);
          if (id === 'saltar_cuerda') v.cuadro(0.2); const b3 = v.caja; if (['flexiones_pica', 'burpees'].includes(id)) b3.max.y = Math.min(b3.max.y, 1.25); v.caja.getCenter(v.centro); v.render();
        }
        res.push([id, v.can.toDataURL('image/webp', 0.8)]);
      }
      return res;
    }, [ids, w, N, sx]);
    for (const [id, d] of out) fs.writeFileSync(path.join(raiz, 'www/img', sx === 'f' ? 'f' : '', id + '.webp'), Buffer.from(d.split(',')[1], 'base64'));
  }));
  await b.close(); sv.close();
})();
