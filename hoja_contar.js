// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  📱 CONTAR LA HOJA DE TRABAJO · Stock (16-dic-2026, pedido de JP) · etapa digital de hoja.js
//  Varias personas cuentan la misma hoja a la vez, cada una con su celular. Se carga de tres formas: tocando la fila,
//  escribiendo el SKU o escaneando la etiqueta; siempre pregunta cuántas contó. Cada carga SE SUMA a las anteriores (la
//  mercadería viene en tandas) y nunca pisa la de otra persona; para corregir se anula la carga.
//  Cada 4 segundos se fija si hay cargas nuevas de los demás (solo con la pantalla a la vista).
//  Base: stock_hoja_avance, stock_hoja_contar, stock_hoja_conteo_anular. Usa hoja.js y abrirScanner(alLeer) de index.html.
//  (22-dic-2026) En la lectora C72 se suma «Leer RFID»: está al final de este archivo.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const HC = { id: null, filas: [], porSku: new Map(), conteos: [], v: null, filtro: 'faltan', busca: '', timer: null, sinRed: false, dlg: null, descFuera: {} };
const hcAviso = m => (typeof avisoError === 'function' ? avisoError : toast)(m);
const hcNom = n => String(n || '').toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase());
const hcUid = () => crypto.randomUUID ? crypto.randomUUID() : '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, c => (+c ^ crypto.getRandomValues(new Uint8Array(1))[0] & 15 >> +c / 4).toString(16));
// (18-dic-2026, JP) desde qué equipo se hizo cada carga: el nombre que tiene en el Hub (Permisos → Computadoras) o, si no
// tiene, el tipo de equipo y un código propio de ese equipo que distingue dos celulares iguales
function hcEquipo() {
  const ua = navigator.userAgent || '';
  const tipo = /iPhone|iPod/.test(ua) ? 'iPhone' : (/iPad/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1)) ? 'iPad'
    : /Android/.test(ua) ? (/Mobile/.test(ua) ? 'Celular Android' : 'Tablet Android') : 'Computadora';
  let e = null; try { e = JSON.parse(localStorage.getItem('adorno-equipo') || 'null'); } catch (_) {}
  const nom = e && String(e.nombre || '').trim();
  if (nom) return (nom + ' · ' + tipo).slice(0, 60);
  let cod = ''; try { cod = localStorage.getItem('stock_hoja_equipo') || ''; } catch (_) {}
  if (!/^[A-Z0-9]{3}$/.test(cod)) {
    const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    cod = [...crypto.getRandomValues(new Uint8Array(3))].map(n => abc[n % abc.length]).join('');
    try { localStorage.setItem('stock_hoja_equipo', cod); } catch (_) {}
  }
  return tipo + ' ' + cod;
}
const HC_MODO = { tabla: 'tocando la fila', mano: 'escribiendo el SKU', camara: 'con la cámara', rfid: 'con RFID' };
const HC_QR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M8 8h3v3H8zM13 13h3v3h-3zM14 8h2v2M8 14h2v2"/></svg>';

// con Wi-Fi flojo un pedido puede quedar colgado: a los 12 segundos se da por cortado
const hcRpc = (f, a) => Promise.race([sb.rpc(f, a), new Promise(ok => setTimeout(() => ok({ error: { message: 'Failed to fetch' } }), 12000))]);

(function () {
  const st = document.createElement('style');
  st.textContent = `
.hc-top{position:sticky;top:54px;z-index:30;background:var(--bg);margin:0 -16px;padding:8px 16px 10px}
.hc-num{display:flex;justify-content:space-between;gap:10px;font-size:15px;font-weight:700;color:var(--text)}
.hc-barra{height:12px;border-radius:999px;background:#d5dedd;overflow:hidden;margin:7px 0 10px}.hc-barra i{display:block;height:100%;background:#15803d;border-radius:999px;transition:width .3s}
.hc-bus{display:flex;gap:8px}.hc-bus input{flex:1;min-width:0;border:2px solid var(--primary);border-radius:999px;padding:11px 16px;font:inherit;font-size:16px;outline:none;background:white;color:var(--text)}
.hc-esc{display:inline-flex;align-items:center;gap:7px}.hc-esc svg{width:22px;height:22px}
.hc-chips{display:flex;gap:4px;overflow-x:auto;padding:10px 0 0;scrollbar-width:none}.hc-chips::-webkit-scrollbar{display:none}.hc-chips button{flex:none;border:1.5px solid var(--primary);border-radius:999px;background:white;color:var(--primary-dark);font:inherit;font-size:12.5px;font-weight:700;padding:7px 9px;cursor:pointer}.hc-chips button.on{background:var(--primary);color:white}
.hc-red{background:#b91c1c;color:white;border-radius:999px;padding:6px 14px;font-size:13px;font-weight:700;margin-bottom:8px}
.hc-l{font-size:20px;font-weight:700;color:var(--primary-dark);padding:14px 4px 5px}
.hc-g{background:white;border-radius:16px;box-shadow:var(--shadow);overflow:hidden}
.hc-f{display:grid;grid-template-columns:46px 1fr auto;gap:11px;align-items:center;width:100%;border:none;border-top:1px solid var(--border);background:white;padding:9px 13px;text-align:left;font:inherit;color:var(--text);cursor:pointer}
.hc-f:first-child{border-top:none}.hc-f:nth-child(even){background:#eef3f2}.hc-f.ok{background:#d3f2dd}.hc-f.mas{background:#fde2c4}.hc-f.parte{background:#fff3bf}
.hc-ft{display:block;width:46px;height:46px;border-radius:12px;background:#e2e8e7;overflow:hidden}.hc-ft img{width:100%;height:100%;object-fit:cover;display:block}
.hc-f b{font-size:16px}.hc-f small{display:block;font-size:13px;color:#1f2937;line-height:1.25;margin-top:1px}.hc-f small b{font-size:13px}
.hc-d{display:inline-block;background:#111;color:white;border-radius:999px;font-size:11px;font-weight:700;font-style:normal;padding:2px 8px;margin-left:6px;vertical-align:2px}
.hc-q{text-align:right;white-space:nowrap}.hc-q strong{display:block;font-size:19px}.hc-q span{font-size:12.5px;font-weight:700;color:#1f2937}
.hc-bg{position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:300;display:flex;align-items:flex-end;justify-content:center}
body:has(.hc-bg) .asist-fab,body:has(.hc-bg) .asist-pesta{visibility:hidden!important}   /* Clodi tapaba el cuadro */
.hc-dlg{background:white;width:100%;max-width:480px;max-height:92vh;overflow:auto;border-radius:24px 24px 0 0;padding:18px 18px calc(18px + env(safe-area-inset-bottom))}
@media(min-width:560px){.hc-bg{align-items:center}.hc-dlg{border-radius:24px}}
.hc-cab{display:flex;gap:13px;align-items:center}.hc-cab .hc-ft{width:84px;height:84px;flex:none}.hc-cab h3{margin:0;font-size:21px}.hc-cab p{margin:3px 0 0;font-size:14px;color:#1f2937}
.hc-tres{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin:14px 0}.hc-tres div{background:var(--primary-claro);border-radius:14px;text-align:center;padding:8px 4px;font-size:13px;color:var(--primary-dark);font-weight:700}.hc-tres strong{display:block;font-size:23px;color:var(--text)}
.hc-dlg label{display:block;font-weight:700;font-size:16px;text-align:center;margin-bottom:6px}
.hc-cant{display:flex;gap:10px;justify-content:center;align-items:center}.hc-cant input{width:150px;text-align:center;font:inherit;font-size:32px;font-weight:700;border:2px solid var(--primary);border-radius:999px;padding:8px;outline:none;color:var(--text);background:white}
.hc-cant button{width:52px;height:52px;border-radius:50%;border:1.5px solid var(--primary);background:white;color:var(--primary-dark);font-size:26px;font-weight:700;cursor:pointer}
.hc-acc{display:grid;gap:9px;margin-top:15px}.hc-acc .hj-b{padding:13px;font-size:16px}
.hc-msg{background:#fde2c4;border-radius:14px;padding:10px 14px;font-size:14px;margin-top:12px;color:#5b2c00;font-weight:700}
.hc-his{margin-top:15px;font-size:14px}.hc-his>b{display:block;margin-bottom:4px}.hc-his div{display:flex;justify-content:space-between;align-items:center;gap:8px;border-top:1px solid var(--border);padding:7px 0}
.hc-his small{display:block;color:#1f2937;font-size:12.5px;margin-top:1px}
.hc-eq{background:var(--primary-claro);border-radius:14px;padding:10px 14px;margin:12px 0 4px;font-size:14px;color:var(--text)}.hc-eq b{color:var(--primary-dark)}.hc-eq div{display:flex;justify-content:space-between;gap:10px;padding:3px 0}
.hc-his button{border:none;background:none;color:#b91c1c;font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:5px}`;
  document.head.appendChild(st);
})();

// ── Abrir la hoja para contar ──
async function hcAbrir(id) {
  const ped = ++HOJA.pedido;
  const [h, a] = await Promise.all([sb.rpc('stock_hoja_abrir', { p_id: id }), sb.rpc('stock_hoja_avance', { p_id: id, p_v: null })]);
  if (ped !== HOJA.pedido) return;
  if (h.error || a.error) { hcAviso(errTxt(h.error || a.error)); return; }
  const filas = new Map();
  const suma = (sku, desc, cant, extra) => { const f = filas.get(sku); if (f) f.esp += Number(cant); else filas.set(sku, { sku, desc: desc || '', esp: Number(cant), ...extra }); };
  (h.data.items || []).forEach(i => {
    suma(i.sku, i.descripcion, i.cantidad, { desglose: !!(i.piezas || []).length });
    (i.piezas || []).forEach(p => suma(p.sku, p.descripcion, p.cantidad, { de: i.sku }));
  });
  HOJA.items = h.data.items; HOJA.elegidos = h.data.elegidos;
  Object.assign(HC, { id, v: null, filas: [...filas.values()], filtro: 'faltan', busca: '', sinRed: false });
  hcTomar(a.data);
  hojaCont().innerHTML = `<div class="hj-cab"><h2>Contar · remito${HOJA.elegidos.length === 1 ? '' : 's'} ${escHtml(HOJA.elegidos.map(r => hojaNum(r.remito)).join(', '))}</h2><button class="hj-b" onclick="hcSalir()">← Volver</button><button class="hj-b" onclick="hcHistorial()">Historial</button></div>
    <div class="hc-top"><div id="hc-red"></div><div id="hc-res"></div>
      <div class="hc-bus"><input id="hc-sku" type="search" autocomplete="off" autocapitalize="characters" spellcheck="false" enterkeyhint="go" placeholder="Escribí el SKU" oninput="HC.busca=this.value;hcLista()" onkeydown="if(event.key==='Enter'){event.preventDefault();hcEscrito()}">${hcHayRfid() ? `<button class="hj-b pri hc-esc" onclick="hcRfid()">${HC_RFID}Leer RFID</button>` : `<button class="hj-b pri hc-esc" onclick="hcEscanear()">${HC_QR}Escanear</button>`}</div>
      <div class="hc-chips" id="hc-chips"></div></div>
    <div id="hc-lista"></div>`;
  hcPintar(); scrollTo(0, 0);
  clearInterval(HC.timer); HC.timer = setInterval(hcMirar, 4000);
  if (typeof precargarLector === 'function') precargarLector();   // en iPhone el lector se baja antes, no al tocar Escanear
  if (typeof espCargarFotos === 'function') espCargarFotos(HC.filas.map(f => f.sku)).then(() => { if (HC.id === id) hcLista(); });
}
function hcParar() { clearInterval(HC.timer); HC.timer = null; HC.id = null; hcCerrar(); if (typeof hrCerrar === 'function') hrCerrar(); }
function hcSalir() { hcParar(); hojaCargar(); scrollTo(0, 0); }

// ── Lo que cargan los demás ──
async function hcMirar() {
  if (!HC.id || document.hidden || HC.mirando) return;
  if (!document.getElementById('hc-lista') || hojaCont().style.display === 'none') return;
  const id = HC.id; HC.mirando = true;
  try {
    const { data, error } = await hcRpc('stock_hoja_avance', { p_id: id, p_v: HC.v });
    if (HC.id !== id) return;
    if (error) {
      if (/ya no está/.test(error.message || '')) { hcParar(); hcAviso('La encargada borró esta hoja.'); hojaCargar(); return; }
      HC.sinRed = true; hcRed(); return;
    }
    if (HC.sinRed) { HC.sinRed = false; hcRed(); }
    if (data.conteos && data.v !== HC.v) { hcTomar(data); hcPintar(); if (HC.dlg) hcDlgDatos(); hcHistorialPintar(); }
  } catch (_) { HC.sinRed = true; hcRed(); }
  finally { HC.mirando = false; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) hcMirar(); });
function hcRed() { const e = document.getElementById('hc-red'); if (e) e.innerHTML = HC.sinRed ? '<div class="hc-red">Sin conexión: puede faltar lo que cargaron las demás</div>' : ''; }
function hcTomar(d) {
  // la marca «cargas-anuladas» solo crece: una respuesta vieja que llega tarde no pisa a una más nueva
  const n = v => String(v || '0-0').split('-').reduce((t, x) => t + Number(x), 0);
  if (!d || !d.conteos || (HC.v && n(d.v) < n(HC.v))) return;
  HC.v = d.v; HC.conteos = d.conteos;
  HC.porSku = new Map();
  HC.conteos.forEach(c => HC.porSku.set(c.sku, (HC.porSku.get(c.sku) || 0) + c.cantidad));
  HC.filas = HC.filas.filter(f => !f.fuera);
  const est = new Set(HC.filas.map(f => f.sku));
  HC.porSku.forEach((_, s) => { if (!est.has(s)) HC.filas.push({ sku: s, desc: HC.descFuera[s] || '', esp: 0, fuera: true }); });
  HC.filas.sort((a, b) => hojaOrden(a.sku, b.sku));
  HC.filas.filter(f => f.fuera && !(f.sku in HC.descFuera)).forEach(f => hcDescripcion(f.sku).catch(() => {}));
}
async function hcDescripcion(sku) {   // null = no existe
  if (sku in HC.descFuera) return HC.descFuera[sku];
  const { data, error } = await sb.from('stock_articulos').select('descripcion').eq('sku', sku).limit(1);
  if (error) throw error;
  if (!data?.[0]) return null;
  const d = HC.descFuera[sku] = data[0].descripcion || '';
  const f = HC.filas.find(x => x.sku === sku); if (f) { f.desc = d; hcLista(); }
  return d;
}

// ── Pantalla ──
const hcHecho = f => HC.porSku.get(f.sku) || 0;
const HC_FILTROS = {
  faltan: ['Faltan', f => hcHecho(f) < f.esp], listos: ['Completos', f => f.esp > 0 && hcHecho(f) === f.esp],
  demas: ['De más', f => hcHecho(f) > f.esp], todos: ['Todos', () => true],
};
function hcPintar() {
  const res = document.getElementById('hc-res'); if (!res) return;
  const esp = HC.filas.reduce((t, f) => t + f.esp, 0), hecho = HC.filas.reduce((t, f) => t + Math.min(f.esp, hcHecho(f)), 0);
  res.innerHTML = `<div class="hc-num"><span>Contadas ${hojaN(hecho)} de ${hojaN(esp)}</span><span>${hecho >= esp ? 'Todo contado' : 'Faltan ' + hojaN(esp - hecho)}</span></div><div class="hc-barra"><i style="width:${esp ? hecho / esp * 100 : 0}%"></i></div>`;
  document.getElementById('hc-chips').innerHTML = Object.entries(HC_FILTROS).map(([k, [t, fn]]) => `<button class="${HC.filtro === k ? 'on' : ''}" onclick="HC.filtro='${k}';hcPintar()">${t} (${hojaN(HC.filas.filter(fn).length)})</button>`).join('');
  hcRed(); hcLista();
}
const hcNorm = t => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
function hcLista() {
  const cont = document.getElementById('hc-lista'); if (!cont) return;
  const b = hcNorm(HC.busca.trim());
  // al buscar se mira en toda la hoja, también en lo ya contado
  const fs = HC.filas.filter(f => b ? hcNorm(f.sku).startsWith(b) || (b.length > 2 && hcNorm(f.desc).includes(b)) : HC_FILTROS[HC.filtro][1](f));
  if (!fs.length) { cont.innerHTML = `<div class="hj-vacio" style="margin-top:12px">${b ? 'No hay ningún artículo así en esta hoja. Si escribiste el SKU completo, tocá Enter.' : HC.filtro === 'faltan' ? '<b>No falta contar nada.</b>' : 'No hay artículos acá.'}</div>`; return; }
  let h = '', letra = null;
  fs.forEach(f => {
    const k = /^[A-ZÑ]/i.test(f.sku) ? f.sku[0] : '0-9', q = hcHecho(f), foto = typeof espFotoUrl !== 'undefined' && espFotoUrl[f.sku];
    if (k !== letra) { h += (letra === null ? '' : '</div>') + `<div class="hc-l">${k}</div><div class="hc-g">`; letra = k; }
    const cl = q > f.esp ? 'mas' : q === f.esp ? 'ok' : q ? 'parte' : '';
    const est = f.fuera ? 'no está en la hoja' : q > f.esp ? 'sobran ' + hojaN(q - f.esp) : q === f.esp ? 'completo' : 'faltan ' + hojaN(f.esp - q);
    h += `<button class="hc-f ${cl}" data-sku="${escHtml(f.sku)}" onclick="hcPedir(this.dataset.sku,'tabla')"><span class="hc-ft">${foto ? `<img src="${escHtml(foto)}" loading="lazy" alt="">` : ''}</span><span><b>${escHtml(f.sku)}</b>${f.desglose ? '<i class="hc-d">D</i>' : ''}<small>${escHtml(f.desc)}${f.de ? ` <b>· desglose de ${escHtml(f.de)}</b>` : ''}</small></span><span class="hc-q"><strong>${hojaN(q)} / ${hojaN(f.esp)}</strong><span>${est}</span></span></button>`;
  });
  cont.innerHTML = h + '</div>';
}

// ── Las tres formas de cargar ──
function hcEscrito() {
  const t = HC.busca.trim().toUpperCase(); if (!t) return;
  const fs = HC.filas.filter(f => f.sku.startsWith(t));
  hcPedir(HC.filas.some(f => f.sku === t) || fs.length !== 1 ? t : fs[0].sku, 'mano');
}
function hcEscanear() {
  if (verComo()) { avisoVerComo('stock.buscar', HOJA.local, 'h'); return; }
  hcCerrar(true); abrirScanner(v => hcPedir(v, 'camara'));
}
async function hcPedir(sku, modo) {
  if (verComo()) { avisoVerComo('stock.buscar', HOJA.local, 'h'); return; }
  sku = String(sku).trim().toUpperCase();
  const id = HC.id; if (!id) return;
  let f = HC.filas.find(x => x.sku === sku);
  if (!f) {
    let d; try { d = await hcDescripcion(sku); } catch (_) { hcAviso('No pude buscar el artículo: fijate si hay Wi-Fi y probá de nuevo.'); return; }
    if (HC.id !== id) return;
    if (d === null) { if (typeof soltarCamara === 'function') soltarCamara(); hcAviso(`No existe ningún artículo con el código «${sku}».`); return; }
    f = { sku, desc: d, esp: 0, fuera: true };
  }
  hcCerrar(true);   // si vino de la cámara, sigue abierta hasta que guarde o cancele
  HC.dlg = { f, modo, uid: hcUid() };
  const bg = document.createElement('div'); bg.className = 'hc-bg'; bg.id = 'hc-bg';
  bg.onclick = e => { if (e.target === bg && !document.getElementById('hc-n').value) hcCerrar(); };
  bg.innerHTML = `<div class="hc-dlg" role="dialog" aria-modal="true"><div class="hc-cab"><span class="hc-ft" id="hc-dft"></span><div><h3>${escHtml(f.sku)}</h3><p>${escHtml(f.desc)}${f.de ? ' · desglose de ' + escHtml(f.de) : ''}</p></div></div>
    <div id="hc-datos"></div>
    <label for="hc-n">¿Cuántas contaste ahora?</label>
    <div class="hc-cant"><button onclick="hcMas(-1)" aria-label="Una menos">−</button><input id="hc-n" inputmode="numeric" pattern="[0-9]*" maxlength="5" autocomplete="off" oninput="this.value=this.value.replace(/[^0-9]/g,'');hcOjo()" onkeydown="if(event.key==='Enter')hcGuardar()"><button onclick="hcMas(1)" aria-label="Una más">+</button></div>
    <div id="hc-ojo"></div>
    <div class="hc-acc" id="hc-acc">${modo === 'camara' ? '<button class="hj-b pri" onclick="hcGuardar(true)">Guardar y escanear otro</button><button class="hj-b" onclick="hcGuardar()">Guardar</button>' : '<button class="hj-b pri" onclick="hcGuardar()">Guardar</button>'}<button class="hj-b" onclick="hcCerrar()">Cancelar</button></div>
    <div class="hc-his" id="hc-his"></div></div>`;
  document.body.appendChild(bg);
  if (typeof espCargarFotos === 'function') espCargarFotos([sku]).then(() => { const x = document.getElementById('hc-dft'); if (x && HC.dlg?.f.sku === sku && espFotoUrl[sku]) x.innerHTML = `<img src="${escHtml(espFotoUrl[sku])}" alt="">`; });
  hcDlgDatos();
  document.getElementById('hc-n').focus();
  hcMirar();   // por si otra persona acaba de cargar este mismo artículo
}
// seguir = va a escanear otro enseguida: la cámara queda abierta; si no, se suelta
function hcCerrar(seguir) { document.getElementById('hc-hbg')?.remove(); document.getElementById('hc-bg')?.remove(); HC.dlg = null; if (seguir !== true && typeof soltarCamara === 'function') soltarCamara(); }
function hcMas(n) { const i = document.getElementById('hc-n'); if (i.disabled) return; i.value = Math.max(0, Number(i.value || 0) + n) || ''; hcOjo(); }
function hcDlgDatos() {
  const el = document.getElementById('hc-datos'); if (!el || !HC.dlg) return;
  const f = HC.dlg.f, q = hcHecho(f);
  el.innerHTML = f.fuera ? `<div class="hc-msg" style="margin:14px 0">Este artículo no está en la hoja. Si llegó igual, cargá cuántas y queda anotado en «De más».${q ? ` Ya hay ${hojaN(q)} anotadas.` : ''}</div>`
    : `<div class="hc-tres"><div><strong>${hojaN(f.esp)}</strong>tienen que venir</div><div><strong>${hojaN(q)}</strong>ya contadas</div><div><strong>${hojaN(Math.max(0, f.esp - q))}</strong>faltan</div></div>`;
  const cargas = HC.conteos.filter(c => c.sku === f.sku);
  document.getElementById('hc-his').innerHTML = cargas.length ? '<b>Lo que ya se cargó</b>' + cargas.map(c => `<div><span><strong>${hojaN(c.cantidad)}</strong> · ${escHtml(hcNom(c.nombre))} · ${hojaCuando(c.at)}${c.equipo ? `<small>${escHtml(c.equipo)}</small>` : ''}</span>${c.anula ? `<button onclick="hcAnular(${c.id})">Anular</button>` : ''}</div>`).join('') : '';
  hcOjo();
}
function hcOjo() {
  const el = document.getElementById('hc-ojo'); if (!el || !HC.dlg) return;
  const f = HC.dlg.f, n = Number(document.getElementById('hc-n').value || 0), t = hcHecho(f) + n;
  el.innerHTML = !f.fuera && n && t > f.esp && !HC.dlg.guardando ? `<div class="hc-msg">Con estas ${hojaN(n)} serían ${hojaN(t)}: ${hojaN(t - f.esp)} más de las que tienen que venir. Si está bien contado, guardalo igual.</div>` : '';
}
async function hcGuardar(otro) {
  const d = HC.dlg, inp = document.getElementById('hc-n'), n = Number(inp?.value || 0), id = HC.id;
  if (!d || d.guardando) return;
  if (!n) { toast('Poné cuántas contaste'); inp.focus(); return; }
  d.guardando = true; inp.disabled = true;
  const botones = si => document.querySelectorAll('#hc-acc button').forEach(b => { b.disabled = !si; });
  botones(false);
  let r; try { r = await hcRpc('stock_hoja_contar', { p_id: id, p_sku: d.f.sku, p_cantidad: n, p_modo: d.modo, p_uid: d.uid, p_fuera: !!d.f.fuera, p_equipo: hcEquipo() }); } catch (e) { r = { error: e }; }
  if (HC.id !== id || HC.dlg !== d) return;
  if (r.error) {
    d.guardando = false; botones(true);
    // Si contestó la base, no entró y se puede cambiar. Si se cortó la conexión no se sabe: la cantidad queda fija, y
    // reintentar con la misma marca (uid) nunca la carga dos veces.
    const contesto = !!r.error.code;
    inp.disabled = !contesto;
    hcAviso(contesto ? errTxt(r.error) : `No se pudo confirmar la carga de ${d.f.sku}. Fijate si hay Wi-Fi y tocá Guardar de nuevo: no se carga dos veces.`);
    return;
  }
  if (navigator.vibrate) navigator.vibrate(60);
  hcTomar(r.data); hcCerrar(otro === true);
  const falta = d.f.esp - hcHecho(d.f);
  toast(`${d.f.sku}: ${hojaN(n)} cargada${n === 1 ? '' : 's'}${d.f.fuera ? '' : falta > 0 ? ` · faltan ${hojaN(falta)}` : falta === 0 ? ' · completo' : ` · sobran ${hojaN(-falta)}`}`);
  HC.busca = ''; const i = document.getElementById('hc-sku'); if (i) i.value = '';
  hcPintar();
  if (otro) hcEscanear();
}
async function hcAnular(id) {
  const c = HC.conteos.find(x => x.id === id); if (!c || verComo()) return;
  if (!confirm(`¿Anular la carga de ${c.cantidad} de ${c.sku} que hizo ${hcNom(c.nombre)}?`)) return;
  const { data, error } = await hcRpc('stock_hoja_conteo_anular', { p_conteo: id });
  if (error) { hcAviso(errTxt(error)); return; }
  hcTomar(data); hcPintar(); hcDlgDatos(); toast('✓ Listo: esa carga ya no cuenta');
}

// ── Historial: todas las cargas de la hoja, con quién, cuándo, desde qué equipo y de qué forma ──
function hcHistorial() {
  hcCerrar();
  const bg = document.createElement('div'); bg.className = 'hc-bg'; bg.id = 'hc-hbg';
  bg.onclick = e => { if (e.target === bg) bg.remove(); };
  bg.innerHTML = '<div class="hc-dlg" role="dialog" aria-modal="true"><div class="hc-cab"><div style="flex:1"><h3>Historial del conteo</h3><p id="hc-hsub"></p></div><button class="hj-b" onclick="document.getElementById(\'hc-hbg\').remove()">Cerrar</button></div><div id="hc-hcont"></div></div>';
  document.body.appendChild(bg);
  hcHistorialPintar(); hcMirar();
}
function hcHistorialPintar() {
  const el = document.getElementById('hc-hcont'); if (!el) return;
  const cs = HC.conteos, eq = new Map();
  cs.forEach(c => { const k = c.equipo || 'Sin dato del equipo', x = eq.get(k) || { n: 0, u: 0, q: new Set() }; x.n++; x.u += c.cantidad; x.q.add(hcNom(c.nombre)); eq.set(k, x); });
  document.getElementById('hc-hsub').textContent = cs.length ? `${hojaN(cs.length)} carga${cs.length === 1 ? '' : 's'} · ${hojaN(cs.reduce((t, c) => t + c.cantidad, 0))} unidades` : 'Todavía no se cargó nada';
  el.innerHTML = !cs.length ? '' : '<div class="hc-eq"><b>Por equipo</b>' + [...eq].sort((a, b) => b[1].u - a[1].u).map(([k, x]) => `<div><span>${escHtml(k)}<br><small style="font-size:12.5px">${escHtml([...x.q].join(', '))}</small></span><span style="white-space:nowrap;text-align:right">${hojaN(x.u)} un.<br><small style="font-size:12.5px">${hojaN(x.n)} carga${x.n === 1 ? '' : 's'}</small></span></div>`).join('') + '</div>' +
    '<div class="hc-his">' + cs.slice().reverse().map(c => `<div><span><strong>${hojaN(c.cantidad)}</strong> · <b>${escHtml(c.sku)}</b> · ${escHtml(hcNom(c.nombre))} · ${hojaCuando(c.at)}<small>${escHtml((c.equipo ? c.equipo + ' · ' : '') + (HC_MODO[c.modo] || ''))}</small></span></div>`).join('') + '</div>';
}

// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  📡 LEER CON RFID (22-dic-2026, pedido de JP) · solo dentro de la app «Lector Adorno» de la C72 (window.AdornoLector)
//  La app manda las etiquetas de a tandas a window.adornoLector.tags([{e: EPC, t: TID, r}]); el SKU sale del EPC con
//  hexATexto() (rfid_comun.js, de la charla de RFID). Cada etiqueta tiene un número único (TID): la base guarda cuáles ya
//  se contaron en la hoja, así dos pasadas o dos lectoras no cuentan dos veces. Antes de guardar se muestra un resumen y
//  la persona confirma. Lo que no es de la hoja y lo que ya se contó a mano viene destildado.
//  Base: stock_hoja_rfid_revisar, stock_hoja_contar_rfid (sql/2026-12-22_stock_hoja_conteo_rfid.sql).
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const HC_RFID = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="1.6" fill="currentColor"/><path d="M8.5 15.5a5 5 0 0 1 0-7M15.5 8.5a5 5 0 0 1 0 7M5.6 18.4a9 9 0 0 1 0-12.8M18.4 5.6a9 9 0 0 1 0 12.8"/></svg>';
const hcHayRfid = () => !!window.AdornoLector && typeof hexATexto === 'function';
const HR = { fase: null, tags: new Map(), medias: new Set(), ajenas: new Set(), leyendo: false, error: '', sel: new Set(), grupos: null, lote: null, guardando: false, verFuera: false, pinta: 0 };
const hrApp = (f, ...a) => { try { return window.AdornoLector[f](...a); } catch (_) { return null; } };
const hrPl = (n, uno, muchos) => hojaN(n) + ' ' + (n === 1 ? uno : muchos);

(function () {
  const previo = window.adornoLector;   // si otra pantalla de Stock ya escucha a la lectora, le sigue llegando
  window.adornoLector = {
    tags(arr) {
      if (HR.fase !== 'leer') { if (!HR.fase && previo && previo.tags) previo.tags(arr); return; }   // fuera del panel, el gatillo no carga nada acá
      for (const x of arr || []) {
        const epc = String(x.e || '').toUpperCase(), tid = String(x.t || '').toUpperCase().trim();
        if (!epc) continue;
        const sku = hexATexto(epc);
        if (!sku) { HR.ajenas.add(tid || epc); continue; }   // sin grabar o de otro: por TID cuenta mejor que por EPC
        if (!tid) { HR.medias.add(epc); continue; }   // sin número único no se puede evitar contarla dos veces
        HR.medias.delete(epc);
        HR.tags.set(tid, sku.toUpperCase());
      }
      if (!HR.pinta) HR.pinta = setTimeout(() => { HR.pinta = 0; hrLeerPintar(); }, 200);
    },
    estado(o) {
      if (!HR.fase) { if (previo && previo.estado) previo.estado(o); return; }
      HR.leyendo = !!(o && o.leyendo); HR.error = (o && o.error) || '';
      hrLeerPintar();
    },
  };
  const st = document.createElement('style');
  st.textContent = `
.hr-n{text-align:center;margin:16px 0 4px}.hr-n strong{display:block;font-size:54px;line-height:1;color:var(--text)}.hr-n span{font-size:15px;font-weight:700;color:var(--primary-dark)}
.hr-est{text-align:center;font-size:15px;font-weight:700;color:#1f2937;margin:8px 0 2px}.hr-est.on{color:#15803d}
.hr-ay{text-align:center;font-size:13.5px;color:#1f2937;margin:0 0 4px}
.hr-s{font-size:16px;font-weight:700;color:var(--primary-dark);margin:16px 0 6px}
.hr-g{border-radius:16px;overflow:hidden;border:1px solid var(--border)}
.hr-f{display:grid;grid-template-columns:40px 1fr auto;gap:10px;align-items:center;padding:9px 11px;border-top:1px solid var(--border);background:white}.hr-f:first-child{border-top:none}.hr-f:nth-child(even){background:#eef3f2}
.hr-f b{font-size:15.5px}.hr-f small{display:block;font-size:13px;color:#1f2937;line-height:1.25}.hr-f em{display:block;font-style:normal;font-size:12.5px;font-weight:700;color:#7c2d12;margin-top:2px}
.hr-f>strong{font-size:19px;white-space:nowrap}
.hr-t{width:36px;height:36px;border-radius:50%;border:2px solid var(--primary);background:white;color:white;font-size:19px;font-weight:700;cursor:pointer;padding:0;line-height:1}.hr-t.on{background:#15803d;border-color:#15803d}
.hr-i{background:var(--primary-claro);border-radius:14px;padding:10px 14px;font-size:14px;color:var(--text);margin-top:10px}.hr-i b{color:var(--primary-dark)}
.hr-i button{border:none;background:none;color:var(--primary-dark);font:inherit;font-weight:700;text-decoration:underline;cursor:pointer;padding:4px}`;
  document.head.appendChild(st);
})();

function hcRfid() {
  if (verComo()) { avisoVerComo('stock.buscar', HOJA.local, 'h'); return; }
  if (!hcHayRfid() || !HC.id) return;
  hcCerrar();
  Object.assign(HR, { fase: 'leer', tags: new Map(), medias: new Set(), ajenas: new Set(), sel: new Set(), grupos: null, lote: hcUid(), guardando: false, verFuera: false, error: '' });
  HR.leyendo = !!hrApp('leyendo');
  hrApp('olvidar');
  const bg = document.createElement('div'); bg.className = 'hc-bg'; bg.id = 'hc-rbg';
  bg.innerHTML = '<div class="hc-dlg" role="dialog" aria-modal="true"><div class="hc-cab"><div style="flex:1"><h3>Leer con RFID</h3><p id="hr-sub"></p></div></div><div id="hr-cont"></div></div>';
  document.body.appendChild(bg);
  hrLeerArmar();
}
function hrCerrar() {
  if (!HR.fase) return;
  if (hrApp('leyendo')) hrApp('parar');
  clearTimeout(HR.pinta); HR.pinta = 0; HR.fase = null;
  document.getElementById('hc-rbg')?.remove();
}

// ── 1 · Leer ──
function hrLeerArmar() {
  HR.fase = 'leer';
  document.getElementById('hr-sub').textContent = 'Pasá la lectora por la mercadería de esta hoja';
  document.getElementById('hr-cont').innerHTML = `<div class="hr-n"><strong id="hr-num">0</strong><span id="hr-art"></span></div>
    <div class="hr-est" id="hr-est"></div><p class="hr-ay">Podés usar el gatillo de la lectora o el botón.</p><div id="hr-msg"></div>
    <div class="hc-acc"><button class="hj-b pri" id="hr-bl" onclick="hrGatillo()"></button><button class="hj-b pri" id="hr-bv" onclick="hrResumen()">Ver lo que leí</button><button class="hj-b" onclick="hrCerrar()">Cancelar</button></div>`;
  hrLeerPintar();
}
function hrGatillo() {
  if (hrApp('leyendo')) hrApp('parar');
  else if (!hrApp('iniciar')) { HR.error = HR.error || 'La lectora no arrancó. Cerrá la app, abrila de nuevo y probá otra vez.'; }
  HR.leyendo = !!hrApp('leyendo'); hrLeerPintar();
}
function hrLeerPintar() {
  if (HR.fase !== 'leer' || !document.getElementById('hr-num')) return;
  const n = HR.tags.size, arts = new Set(HR.tags.values()).size;
  document.getElementById('hr-num').textContent = hojaN(n);
  document.getElementById('hr-art').textContent = (n === 1 ? 'etiqueta leída' : 'etiquetas leídas') + (n ? ' · ' + hrPl(arts, 'artículo', 'artículos') : '');
  const e = document.getElementById('hr-est'); e.textContent = HR.leyendo ? 'Leyendo…' : n ? 'En pausa' : 'Lista para leer'; e.className = 'hr-est' + (HR.leyendo ? ' on' : '');
  document.getElementById('hr-bl').textContent = HR.leyendo ? 'Parar' : n ? 'Seguir leyendo' : 'Empezar a leer';
  document.getElementById('hr-bl').className = 'hj-b' + (n && !HR.leyendo ? '' : ' pri');
  document.getElementById('hr-bv').style.display = n ? '' : 'none';
  // si todo llega sin número o sin grabar, el contador queda en 0: que se vea por qué
  const med = [...new Set([...HR.medias].map(hexATexto).filter(Boolean))];
  document.getElementById('hr-msg').innerHTML = (HR.error ? `<div class="hc-msg">${escHtml(HR.error)}</div>` : '')
    + (med.length ? `<div class="hc-msg">Etiquetas leídas a medias (${escHtml(med.join(', '))}): pasá la lectora de nuevo, más despacio.</div>` : '')
    + (HR.ajenas.size ? `<div class="hr-i">${hrPl(HR.ajenas.size, 'etiqueta sin grabar o que no es nuestra', 'etiquetas sin grabar o que no son nuestras')}: no se cuentan.</div>` : '');
}

// ── 2 · Resumen: qué se va a cargar ──
async function hrResumen() {
  if (HR.fase !== 'leer' || !HR.tags.size) return;
  const id = HC.id, lote = HR.lote;
  HR.fase = 'revisa';
  document.getElementById('hr-sub').textContent = '';
  document.getElementById('hr-cont').innerHTML = '<div class="hj-vacio">Revisando las etiquetas…</div>';
  if (hrApp('leyendo')) hrApp('parar');
  HR.fase = 'leer'; await new Promise(r => setTimeout(r, 300)); if (HR.lote !== lote || HR.fase !== 'leer') return;   // la app puede mandar un paquete más después de parar
  HR.fase = 'revisa';
  const tags = [...HR.tags].map(([tid, sku]) => ({ tid, sku }));
  let r; try { r = await hcRpc('stock_hoja_rfid_revisar', { p_id: id, p_tags: tags }); } catch (e) { r = { error: e }; }
  if (HC.id !== id || HR.lote !== lote || HR.fase !== 'revisa') return;
  if (r.error) {
    document.getElementById('hr-cont').innerHTML = `<div class="hc-msg">${escHtml(r.error.code ? errTxt(r.error) : 'No pude revisar las etiquetas: fijate si hay Wi-Fi. Lo que leíste no se perdió.')}</div>
      <div class="hc-acc"><button class="hj-b pri" onclick="HR.fase='leer';hrResumen()">Probar de nuevo</button><button class="hj-b" onclick="hrLeerArmar()">Seguir leyendo</button><button class="hj-b" onclick="hrCerrar()">Cancelar</button></div>`;
    return;
  }
  const ya = new Set(r.data.ya || []), otra = new Map((r.data.otra || []).map(o => [o.tid, o])), desc = new Map((r.data.articulos || []).map(a => [a.sku, a.descripcion || '']));
  const g = { hoja: new Map(), fuera: new Map(), otra: new Map(), ya: 0, noExiste: new Map(), desc };
  const mete = (m, k, v) => { const a = m.get(k); if (a) a.push(v); else m.set(k, [v]); };
  tags.forEach(({ tid, sku }) => {
    if (ya.has(tid)) g.ya++;
    else if (otra.has(tid)) mete(g.otra, sku, otra.get(tid));
    else if (HC.filas.some(f => f.sku === sku && !f.fuera)) mete(g.hoja, sku, tid);
    else if (desc.has(sku)) mete(g.fuera, sku, tid);
    else g.noExiste.set(sku, (g.noExiste.get(sku) || 0) + 1);
  });
  HR.grupos = g; HR.fase = 'resumen'; HR.verFuera = false;
  // tildado de entrada: lo que es de la hoja y todavía no se contó de otra forma
  HR.sel = new Set([...g.hoja.keys()].filter(s => !hrAMano(s)));
  hrResumenPintar();
}
const hrAMano = sku => HC.conteos.some(c => c.sku === sku && c.modo !== 'rfid');
function hrTil(sku) { if (HR.guardando) return; if (HR.sel.has(sku)) HR.sel.delete(sku); else HR.sel.add(sku); hrResumenPintar(); }
function hrFila(sku, tids, fuera) {
  const f = HC.filas.find(x => x.sku === sku), q = hcHecho({ sku }), n = tids.length, on = HR.sel.has(sku);
  const d = (f && f.desc) || HR.grupos.desc.get(sku) || '';
  let av = '';
  if (!fuera && hrAMano(sku)) av = `Ya hay ${hojaN(q)} contadas a mano o con la cámara: tildalo solo si estas son otras.`;
  else if (!fuera && on && q + n > f.esp) av = `Con estas serían ${hojaN(q + n)}: ${hojaN(q + n - f.esp)} más de las que tienen que venir.`;
  return `<div class="hr-f"><button class="hr-t${on ? ' on' : ''}" data-sku="${escHtml(sku)}" onclick="hrTil(this.dataset.sku)" aria-pressed="${on}" aria-label="Cargar ${escHtml(sku)}">✓</button>
    <span><b>${escHtml(sku)}</b><small>${escHtml(d)}</small><small>${fuera ? 'No está en la hoja' + (q ? ` · ya hay ${hojaN(q)} anotadas` : '') : `Ya contadas ${hojaN(q)} de ${hojaN(f.esp)}`}</small>${av ? `<em>${av}</em>` : ''}</span><strong>+ ${hojaN(n)}</strong></div>`;
}
function hrResumenPintar() {
  const c = document.getElementById('hr-cont'), g = HR.grupos; if (!c || HR.fase !== 'resumen') return;
  const orden = m => [...m].sort((a, b) => hojaOrden(a[0], b[0]));
  const tot = m => [...m.values()].reduce((t, a) => t + a.length, 0);
  const sel = [...g.hoja, ...g.fuera].filter(([s]) => HR.sel.has(s)).reduce((t, [, a]) => t + a.length, 0);
  document.getElementById('hr-sub').textContent = `${hrPl(HR.tags.size, 'etiqueta leída', 'etiquetas leídas')} · se cargan las tildadas`;
  let h = '';
  if (g.hoja.size) h += `<div class="hr-s">De esta hoja · ${hrPl(tot(g.hoja), 'etiqueta', 'etiquetas')}</div><div class="hr-g">${orden(g.hoja).map(([s, a]) => hrFila(s, a, false)).join('')}</div>`;
  else h += '<div class="hc-msg" style="margin-top:14px">Ninguna etiqueta nueva es de esta hoja.</div>';
  if (g.fuera.size) h += `<div class="hr-i"><b>No son de esta hoja:</b> ${hrPl(tot(g.fuera), 'etiqueta', 'etiquetas')} de ${hrPl(g.fuera.size, 'artículo', 'artículos')}. No se cargan, salvo que las tildes. <button onclick="HR.verFuera=!HR.verFuera;hrResumenPintar()">${HR.verFuera ? 'Ocultar' : 'Ver cuáles'}</button></div>`
    + (HR.verFuera ? `<div class="hr-g" style="margin-top:8px">${orden(g.fuera).map(([s, a]) => hrFila(s, a, true)).join('')}</div>` : '');
  if (g.otra.size) h += `<div class="hr-i"><b>Ya contadas en otra hoja:</b> ${hrPl(tot(g.otra), 'etiqueta', 'etiquetas')}. No se cargan.<br>${orden(g.otra).map(([s, a]) => `${escHtml(s)} × ${hojaN(a.length)} · remito ${escHtml([...new Set(a.flatMap(o => o.remitos || []))].map(hojaNum).join(', '))}`).join('<br>')}</div>`;
  if (g.ya) h += `<div class="hr-i"><b>Ya estaban contadas en esta hoja:</b> ${hrPl(g.ya, 'etiqueta', 'etiquetas')}. No se cargan de nuevo.</div>`;
  const medias = [...HR.medias].map(hexATexto).filter(Boolean);
  if (medias.length) h += `<div class="hc-msg">Hubo etiquetas leídas a medias (${escHtml([...new Set(medias)].join(', '))}). Tocá «Seguir leyendo» y pasá la lectora de nuevo por esos artículos.</div>`;
  if (g.noExiste.size) h += `<div class="hc-msg">Hay ${hrPl([...g.noExiste.values()].reduce((t, x) => t + x, 0), 'etiqueta', 'etiquetas')} con un código que no existe (${escHtml([...g.noExiste.keys()].join(', '))}). No se cargan: avisale a la Oficina.</div>`;
  if (HR.ajenas.size) h += `<div class="hr-i">${hrPl(HR.ajenas.size, 'etiqueta sin grabar o que no es nuestra', 'etiquetas sin grabar o que no son nuestras')}: no se cuentan. Si son de este remito, salieron mal de la impresora: avisale a la Oficina.</div>`;
  h += `<div id="hr-msg"></div><div class="hc-acc" id="hr-acc"><button class="hj-b pri" onclick="hrGuardar()"${sel ? '' : ' disabled'}>${sel ? 'Cargar ' + hrPl(sel, 'etiqueta', 'etiquetas') : 'No hay nada tildado'}</button><button class="hj-b" onclick="hrLeerArmar()">Seguir leyendo</button><button class="hj-b" onclick="hrCerrar()">Cancelar</button></div>`;
  const y = c.parentElement.scrollTop; c.innerHTML = h; c.parentElement.scrollTop = y;
}
async function hrGuardar() {
  const g = HR.grupos, id = HC.id, lote = HR.lote;
  if (!g || HR.guardando || HR.fase !== 'resumen') return;
  const tags = [], hayFuera = [...g.fuera.keys()].some(s => HR.sel.has(s));
  [...g.hoja, ...g.fuera].forEach(([sku, tids]) => { if (HR.sel.has(sku)) tids.forEach(tid => tags.push({ sku, tid })); });
  if (!tags.length) return;
  HR.guardando = true;
  const botones = si => document.querySelectorAll('#hr-acc button, .hr-t').forEach(b => { b.disabled = !si; });
  botones(false);
  let r; try { r = await hcRpc('stock_hoja_contar_rfid', { p_id: id, p_lote: lote, p_tags: tags, p_fuera: hayFuera, p_equipo: hcEquipo() }); } catch (e) { r = { error: e }; }
  if (HC.id !== id || HR.lote !== lote) return;
  HR.guardando = false;
  if (r.error) {
    botones(true);
    // si se cortó la conexión no se sabe si entró: reintentar no carga dos veces, la base saltea las etiquetas ya contadas
    const m = document.getElementById('hr-msg');
    if (m) m.innerHTML = `<div class="hc-msg">${escHtml(r.error.code ? errTxt(r.error) : 'No se pudo confirmar la carga. Fijate si hay Wi-Fi y tocá Cargar de nuevo: no se carga dos veces.')}</div>`;
    return;
  }
  if (navigator.vibrate) navigator.vibrate(60);
  hcTomar(r.data); hrCerrar(); hcPintar();
  const n = r.data.cargadas || 0, rep = r.data.repetidas || 0;
  toast(n ? `${hrPl(n, 'etiqueta cargada', 'etiquetas cargadas')}${rep ? ` · ${hojaN(rep)} ya estaban` : ''}` : 'Esas etiquetas ya estaban cargadas');
}
