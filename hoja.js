// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  📋 HOJA DE TRABAJO · Stock (16-dic-2026, pedido de JP)
//  El local tilda uno o varios remitos de Familia García Regueira (los suyos, últimos 15 días) y arma UNA hoja para
//  controlar lo que llegó: orden alfanumérico, colores alternos, fila en blanco y título al cambiar de letra, y una D a la
//  izquierda en lo que lleva desglose, con sus piezas debajo. Dos columnas en A4 (modelo aprobado por JP).
//  Esto es la hoja en papel; contarla con el celular está en hoja_contar.js.
//  La hoja armada queda guardada (tabla stock_hojas) hasta que la encargada u Oficina la borre; los mismos remitos no se
//  guardan dos veces: se abre la que ya está. Borrar = permiso stock.inv_armar.
//  Base: stock_hoja_remitos, stock_hoja_guardar, stock_hojas_listar, stock_hoja_abrir, stock_hoja_borrar. La base decide qué local puede ver cada uno.
//  Necesita de la página: sb, escHtml, errTxt, toast, opeTodos, miLocalStock, LOCAL_LABEL.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const HOJA = { local: null, lista: [], hojas: [], puedeBorrar: false, sel: new Set(), items: null, elegidos: [], pedido: 0 };
const hojaN = n => Number(n || 0).toLocaleString('es-AR');
const hojaNum = r => String(r).replace(/^R\s*\d+-0*/, '');
const hojaDia = f => f.split('-').reverse().join('/');
const hojaCont = () => document.getElementById('view-hoja');

(function () {
  const st = document.createElement('style');
  st.textContent = `
#view-hoja{padding:14px 16px 90px}
.hj-cab{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:12px}
.hj-cab h2{margin:0;font-size:19px;flex:1 1 260px;color:var(--text)}
.hj-cab p{margin:0;flex-basis:100%;font-size:14px;color:#374151}
.hj-loc{display:inline-flex;gap:6px}
.hj-b{border:1.5px solid var(--primary);background:white;color:var(--primary-dark);border-radius:999px;padding:9px 18px;font:inherit;font-size:14px;font-weight:700;cursor:pointer}
.hj-b.on,.hj-b.pri{background:var(--primary);color:white}.hj-b:disabled{opacity:.45;cursor:default}
.hj-dia{background:white;border-radius:16px;box-shadow:var(--shadow);margin-bottom:12px;overflow:hidden}
.hj-dia>div:first-child{display:flex;justify-content:space-between;align-items:center;background:var(--primary-claro);color:var(--primary-dark);font-weight:700;padding:9px 16px}
.hj-dia>div:first-child button{border:none;background:none;color:var(--primary-dark);font:inherit;font-size:13px;font-weight:700;text-decoration:underline;cursor:pointer}
.hj-r{display:grid;grid-template-columns:28px 1fr auto auto;gap:12px;align-items:center;padding:12px 16px;border-top:1px solid var(--border);cursor:pointer;font-size:15px}
.hj-r:nth-child(odd){background:#f4f7f7}.hj-r.on{background:#cfe0de}
.hj-r input{width:21px;height:21px;accent-color:var(--primary);margin:0}
.hj-r b{font-size:17px}.hj-r small{color:#374151;font-size:13px;margin-left:8px}
.hj-r span.n{font-size:14px;text-align:right;min-width:88px}
.hj-pie{position:fixed;left:0;right:0;bottom:0;background:white;border-top:1px solid var(--border);box-shadow:0 -4px 14px rgba(0,0,0,.08);padding:10px 16px;display:flex;gap:16px;align-items:center;z-index:45;font-size:14px}
.hj-g{display:grid;grid-template-columns:1fr auto auto;gap:10px;align-items:center;padding:11px 16px;border-top:1px solid var(--border);font-size:15px}
.hj-g:nth-child(odd){background:#f4f7f7}.hj-g b{font-size:15px;overflow-wrap:anywhere}.hj-g small{display:block;color:#374151;font-size:13px;margin-top:2px}
.hj-tacho{border:none;background:none;color:#b91c1c;cursor:pointer;padding:8px;display:inline-flex}.hj-tacho svg{width:20px;height:20px}
.hj-ya{font-style:normal;background:var(--primary);color:white;border-radius:999px;font-size:12px;font-weight:700;padding:3px 10px;margin-left:8px;white-space:nowrap}
.hj-2b{display:flex;gap:8px;flex-wrap:wrap;justify-content:flex-end}.hj-av{display:block;font-weight:700;color:#14532d;margin-top:2px}
@media(max-width:700px){.hj-g{grid-template-columns:1fr auto}.hj-2b{grid-column:1/-1;grid-row:2;justify-content:flex-start}}
.hj-vacio{background:white;border-radius:16px;padding:26px;text-align:center;color:#374151}
.hj-hojas{overflow:hidden}.hj-hojas iframe{border:none;display:block;background:#dfe5e4;transform-origin:0 0}
@media(max-width:560px){.hj-r{grid-template-columns:24px 1fr auto;gap:8px}.hj-r .n.a{display:none}.hj-r small{display:block;margin:0}}`;
  document.head.appendChild(st);
})();

async function hojaInit() {
  HOJA.local = HOJA.local || [miLocalStock, ...MIS_LOCALES].find(l => l === 'alcorta' || l === 'unicenter') || 'alcorta';
  HOJA.items = null;
  return hojaCargar();
}
function hojaLocal(l) { HOJA.local = l; HOJA.sel.clear(); HOJA.items = null; hojaCargar(); }

async function hojaCargar() {
  hcParar();   // hoja_contar.js
  const ped = ++HOJA.pedido;
  hojaCont().innerHTML = '<div class="hj-vacio">Buscando los remitos…</div>';
  const [{ data, error }, g] = await Promise.all([sb.rpc('stock_hoja_remitos', { p_local: HOJA.local }), sb.rpc('stock_hojas_listar', { p_local: HOJA.local })]);
  if (ped !== HOJA.pedido) return;   // cambió de local mientras esperaba
  const mal = error || g.error;
  if (mal) {
    hojaCont().innerHTML = hojaCabecera() + `<div class="hj-vacio">No se pudieron traer los remitos: ${escHtml(errTxt(mal))}<br><br><button class="hj-b" onclick="hojaCargar()">Probar de nuevo</button></div>`;
    return;
  }
  HOJA.hojas = g.data?.hojas || []; HOJA.puedeBorrar = !!g.data?.puede_borrar;
  HOJA.lista = data || [];
  const hay = new Set(HOJA.lista.map(r => r.remito));
  HOJA.sel.forEach(r => { if (!hay.has(r)) HOJA.sel.delete(r); });
  hojaElegir();
}

function hojaCabecera() {
  const locs = opeTodos() ? `<span class="hj-loc">${['alcorta', 'unicenter'].map(l => `<button class="hj-b${l === HOJA.local ? ' on' : ''}" onclick="hojaLocal('${l}')">${LOCAL_LABEL[l]}</button>`).join('')}</span>` : '';
  return `<div class="hj-cab"><h2>Hoja de trabajo · ${escHtml(LOCAL_LABEL[HOJA.local] || HOJA.local)}</h2>${locs}<button class="hj-b" onclick="hojaCargar()">Actualizar</button>
    <p>Remitos de Familia García Regueira de los últimos 15 días. Marcá los que llegaron juntos y armá una sola hoja para controlarlos.</p></div>`;
}

const HOJA_TACHO = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v5M14 11v5"/></svg>';
const hojaCuando = t => new Date(t).toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false }).replace(',', '');
function hojaGuardadas() {
  if (!HOJA.hojas.length) return '';
  return `<div class="hj-dia"><div><span>Hojas guardadas (${HOJA.hojas.length})</span></div>` + HOJA.hojas.map(h =>
    `<div class="hj-g"><span><b>Remito${h.remitos.length === 1 ? '' : 's'} ${escHtml(h.remitos.map(hojaNum).join(', '))}</b><small>${hojaN(h.articulos)} artículos · ${hojaN(h.unidades)} unidades · armada el ${hojaCuando(h.creada_at)}${h.creada_nombre ? ' por ' + escHtml(h.creada_nombre.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase())) : ''}${Number(h.contadas) ? `<span class="hj-av">${Number(h.contadas) >= Number(h.esperadas) ? 'Todo contado' : `Contadas ${hojaN(h.contadas)} de ${hojaN(h.esperadas)}`}</span>` : ''}</small></span><span class="hj-2b"><button class="hj-b pri" onclick="hcAbrir(${h.id})">Contar</button><button class="hj-b" onclick="hojaAbrir(${h.id})">Ver e imprimir</button></span>${HOJA.puedeBorrar ? `<button class="hj-tacho" title="Borrar la hoja" aria-label="Borrar la hoja" onclick="hojaBorrar(${h.id})">${HOJA_TACHO}</button>` : '<span></span>'}</div>`).join('') + '</div>';
}
async function hojaAbrir(id) {
  hcParar();
  const ped = ++HOJA.pedido, { data, error } = await sb.rpc('stock_hoja_abrir', { p_id: id });
  if (ped !== HOJA.pedido) return;
  if (error) { (typeof avisoError === 'function' ? avisoError : toast)(errTxt(error)); hojaPie(); return; }
  HOJA.items = data.items; HOJA.elegidos = data.elegidos; HOJA.sel.clear();
  hojaVer(id);
}
async function hojaBorrar(id) {
  if (verComo()) { avisoVerComo('stock.inv_armar', HOJA.local, 'h'); return; }
  const h = HOJA.hojas.find(x => x.id === id); if (!h) return;
  if (!confirm(`¿Borrar la hoja de los remitos ${h.remitos.map(hojaNum).join(', ')}?\n\nDeja de verla todo el local.`)) return;
  const { error } = await sb.rpc('stock_hoja_borrar', { p_id: id });
  if (error) (typeof avisoError === 'function' ? avisoError : toast)(errTxt(error)); else toast('Hoja borrada');
  hojaCargar();
}

function hojaElegir() {
  const enHoja = new Set(HOJA.hojas.flatMap(h => h.remitos));
  HOJA.items = null;
  const dias = {};
  HOJA.lista.forEach(r => (dias[r.fecha] = dias[r.fecha] || []).push(r));
  const claves = Object.keys(dias).sort().reverse();
  const nomDia = f => new Date(f + 'T12:00:00').toLocaleDateString('es-AR', { weekday: 'long' });
  hojaCont().innerHTML = hojaCabecera() + hojaGuardadas() + (claves.length ? claves.map(f => {
    const todos = dias[f].every(r => HOJA.sel.has(r.remito));
    return `<div class="hj-dia"><div><span>${escHtml(nomDia(f).replace(/^./, c => c.toUpperCase()))} ${hojaDia(f)}</span><button onclick="hojaMarcarDia('${f}',${!todos})">${todos ? 'Desmarcar' : 'Marcar'} los del día</button></div>` +
      dias[f].map(r => `<label class="hj-r${HOJA.sel.has(r.remito) ? ' on' : ''}"><input type="checkbox" ${HOJA.sel.has(r.remito) ? 'checked' : ''} onchange="hojaMarcar('${escHtml(r.remito)}',this.checked)"><span><b>${escHtml(hojaNum(r.remito))}</b><small>${r.hora ? escHtml(r.hora) + ' h' : ''}</small>${enHoja.has(r.remito) ? '<i class="hj-ya">En hoja</i>' : ''}</span><span class="n a">${hojaN(r.articulos)} artículo${r.articulos == 1 ? '' : 's'}</span><span class="n">${hojaN(r.unidades)} unidad${r.unidades == 1 ? '' : 'es'}</span></label>`).join('') + '</div>';
  }).join('') : '<div class="hj-vacio">No hay remitos de Familia García Regueira para este local en los últimos 15 días.</div>') +
    `<div class="hj-pie" id="hj-pie"></div>`;
  hojaPie();
}
function hojaPie() {
  const el = document.getElementById('hj-pie'); if (!el) return;
  const s = HOJA.lista.filter(r => HOJA.sel.has(r.remito));
  // el botón va a la izquierda: a la derecha está Clodi
  el.innerHTML = `<button class="hj-b pri" id="hj-armar" ${s.length ? '' : 'disabled'} onclick="hojaArmar()">Armar hoja</button><span>${s.length ? `<b>${s.length} remito${s.length === 1 ? '' : 's'}</b> · ${hojaN(s.reduce((t, r) => t + Number(r.unidades), 0))} unidades` : 'Marcá los remitos que querés controlar'}</span>`;
}
function hojaMarcar(r, si) { si ? HOJA.sel.add(r) : HOJA.sel.delete(r); const y = scrollY; hojaElegir(); scrollTo(0, y); }
function hojaMarcarDia(f, si) { HOJA.lista.filter(r => r.fecha === f).forEach(r => si ? HOJA.sel.add(r.remito) : HOJA.sel.delete(r.remito)); const y = scrollY; hojaElegir(); scrollTo(0, y); }

async function hojaArmar() {
  const b = document.getElementById('hj-armar'); if (b) { b.disabled = true; b.textContent = 'Armando…'; }
  const ped = ++HOJA.pedido, elegidos = HOJA.lista.filter(r => HOJA.sel.has(r.remito)).sort((a, z) => a.remito < z.remito ? -1 : 1);
  const rem = elegidos.map(r => r.remito);
  if (verComo()) {   // «Ver como» no graba: la arma sin guardarla
    const { data, error } = await sb.rpc('stock_hoja_armar', { p_local: HOJA.local, p_remitos: rem });
    if (ped !== HOJA.pedido) return;
    if (error) { (typeof avisoError === 'function' ? avisoError : toast)(errTxt(error)); hojaPie(); return; }
    HOJA.items = data || []; HOJA.elegidos = elegidos; hojaVer(); return;
  }
  const { data, error } = await sb.rpc('stock_hoja_guardar', { p_local: HOJA.local, p_remitos: rem });
  if (ped !== HOJA.pedido) return;
  if (error) { (typeof avisoError === 'function' ? avisoError : toast)(errTxt(error)); hojaPie(); return; }
  toast(data.nueva ? 'Hoja guardada' : 'Esa hoja ya estaba guardada: la abrí');
  return hojaAbrir(data.id);
}

// ── La hoja (A4, medidas en mm) ──
const HJ = { alto: 252, fila: 6.8, extra: 2.9, letra: 8, blanco: 4.6, pieza: 6, desc: 62, pt: 8.5, ptMin: 6.9 };
function hojaOrden(a, b) {   // alfanumérico: primero los que empiezan con número, después la letra y los números por su valor
  const na = /^\d/.test(a), nb = /^\d/.test(b);
  if (na !== nb) return na ? -1 : 1;
  return a[0] !== b[0] ? (a[0] < b[0] ? -1 : 1) : a.localeCompare(b, 'es', { numeric: true });
}
const hojaMide = (() => { let c; return t => { c = c || document.createElement('canvas').getContext('2d'); c.font = "100px 'Arial Narrow', Arial"; return c.measureText(t).width / 100 * HJ.pt / 72 * 25.4; }; })();
function hojaRenglones(d) {   // si entra achicando apenas la letra va en un renglón; si no, baja a otro
  d = String(d || '').trim().replace(/\s+/g, ' ');
  const pt = HJ.desc * .97 / (hojaMide(d) || 1) * HJ.pt;
  if (pt >= HJ.ptMin) return { pt: Math.min(HJ.pt, pt), r: [d] };
  const o = [''];
  d.split(' ').forEach(w => { const t = (o[o.length - 1] + ' ' + w).trim(); if (hojaMide(t) <= HJ.desc * .96 || !o[o.length - 1]) o[o.length - 1] = t; else o.push(w); });
  return { pt: HJ.pt, r: o };
}
function hojaHtml(items, elegidos, local) {
  const e = escHtml, g = new Map();
  [...items].sort((a, b) => hojaOrden(a.sku, b.sku)).forEach(a => { const k = /^[A-ZÑ]/i.test(a.sku) ? a.sku[0] : '0-9'; g.has(k) ? g.get(k).push(a) : g.set(k, [a]); });
  const tot = v => v.reduce((t, a) => t + Number(a.cantidad), 0);
  const letra = (k, sigue) => `<div class="let"><span>${e(k)}${sigue ? ' <small>(sigue)</small>' : ''}</span><i>${g.get(k).length} art. · ${hojaN(tot(g.get(k)))} un.</i></div>`;
  const its = [];
  g.forEach((v, k) => {
    its.push({ h: HJ.blanco, t: 'b', k, x: `<div style="height:${HJ.blanco}mm"></div>` }, { h: HJ.letra, t: 'l', k, x: letra(k) });
    v.forEach((a, i) => {
      const { pt, r } = hojaRenglones(a.descripcion), pz = a.piezas || [], h = HJ.fila + (r.length - 1) * HJ.extra, z = i % 2 ? ' z' : '';
      its.push({ h: h + pz.length * HJ.pieza, t: 'f', k, x:
        `<div class="row${z}" style="height:${h}mm">${pz.length ? '<div class="dg">D</div>' : '<div class="no"></div>'}<div class="tx"><b>${e(a.sku)}</b>${r.map(x => `<span${pt < HJ.pt ? ` style="font-size:${pt.toFixed(2)}pt"` : ''}>${e(x)}</span>`).join('')}</div><div class="q">${hojaN(a.cantidad)}</div><div class="ck"></div></div>` +
        pz.map(p => `<div class="row pz${z}"><div class="tx">↳ <b>${e(p.sku)}</b> desglose</div><div class="q">${hojaN(p.cantidad)}</div><div class="ck"></div></div>`).join('') });
    });
  });
  // Columnas: la letra nunca queda sola al pie (necesita dos artículos abajo, o el único que tenga)
  const cols = []; let c = [], u = 0, soloLetra = false, i = 0;
  while (i < its.length) {
    const it = its[i];
    if (!c.length && it.t === 'b') { i++; continue; }
    if (!c.length && it.t === 'f') { c.push(letra(it.k, true)); u = HJ.letra; soloLetra = true; }
    let nec = it.h;
    if (it.t !== 'f') its.slice(i + 1, i + (it.t === 'b' ? 4 : 3)).forEach(x => { if (x.k === it.k) nec += x.h; });
    if (u + nec > HJ.alto && c.length && !soloLetra) { cols.push(c); c = []; u = 0; continue; }
    c.push(it.x); u += it.h; soloLetra = false; i++;
  }
  if (c.length) cols.push(c);
  const hojas = Math.ceil(cols.length / 2), nd = items.filter(a => (a.piezas || []).length).length;
  const fs = [...new Set(elegidos.map(r => r.fecha))].sort().map(f => hojaDia(f)), rem = elegidos.map(r => hojaNum(r.remito)).join(', ');
  const tit = '<div class="tit"><span>SKU y descripción</span><i>Cant.</i><u>Llegó</u></div>';
  let pg = '';
  for (let p = 0; p < hojas; p++) pg += `<div class="pg"><div class="cab"><div><b>Hoja de trabajo · ${e(LOCAL_LABEL[local] || local)}</b><span class="${rem.length > 62 ? 'ch' : ''}">Familia García Regueira · remito${elegidos.length > 1 ? 's' : ''} ${e(rem)}</span></div><div class="d"><b>${hojaN(items.length)} artículos · ${hojaN(tot(items))} unidades</b><span>${fs.length > 1 ? 'Del ' + fs[0] + ' al ' + fs[fs.length - 1] : 'Del ' + fs[0]}${nd ? ` · ${nd} con desglose` : ' · sin desgloses'}</span></div></div>
    <div class="cols">${cols.slice(p * 2, p * 2 + 2).map(x => `<div class="col">${tit}${x.join('')}</div>`).join('')}</div>
    <div class="pie"><span>Controló: ______________________ &nbsp; Fecha: ____ /____ /______</span><span><b>D</b> = lleva desglose</span><b>Hoja ${p + 1} de ${hojas}</b></div></div>`;
  return { hojas, html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Hoja de trabajo ${e(LOCAL_LABEL[local] || local)} ${e(rem)}</title><style>
@page{size:A4 portrait;margin:0}*{box-sizing:border-box;-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{margin:0;font-family:Arial,Helvetica,sans-serif;color:#000;background:#fff}i,u{font-style:normal;text-decoration:none}
.pg{width:210mm;height:296.8mm;padding:9mm 10mm 8mm;position:relative;break-after:page;overflow:hidden;background:#fff}.pg:last-child{break-after:auto}
@media screen{.pg{margin-bottom:5mm}body{background:#dfe5e4}}
.cab{display:flex;justify-content:space-between;align-items:center;gap:4mm;background:#1e3a8a;color:#fff;border-radius:4mm;padding:2mm 5mm;height:15mm;margin-bottom:3mm}
.cab>div:first-child{min-width:0}.cab b{font-size:14pt;white-space:nowrap}.cab span{display:block;font-size:9.5pt;margin-top:.6mm}.cab span.ch{font-size:7pt;line-height:1.1}.cab .d{text-align:right;white-space:nowrap}.cab .d b{font-size:11.5pt}
.cols{display:flex;gap:6mm}.col{width:92mm}
.tit{display:flex;align-items:center;height:6mm;background:#000;color:#fff;font-weight:700;font-size:8.5pt;border-radius:1.5mm}.tit span{flex:1;padding-left:6mm}.tit i{width:12mm;text-align:center}.tit u{width:10mm;text-align:center}
.let{display:flex;align-items:center;justify-content:space-between;height:8mm;border-bottom:.7mm solid #1e3a8a;color:#1e3a8a;font-weight:700;font-size:16pt}.let small{font-size:9pt}.let i{font-size:8.5pt}
.row{display:flex;align-items:center;border-bottom:.2mm solid #8a94a6;overflow:hidden}.z{background:#dbe6fa}
.tx{flex:1;min-width:0;padding:0 1.5mm}.tx b{display:block;font-size:10.5pt;line-height:3.5mm}.tx span{display:block;font-family:'Arial Narrow',Arial;font-size:${HJ.pt}pt;line-height:${HJ.extra}mm;white-space:nowrap}
.no,.dg{flex:none;width:4.6mm}.dg{height:4.6mm;line-height:4.6mm;background:#000;color:#fff;font-weight:700;border-radius:50%;text-align:center;font-size:8.5pt}
.q{width:12mm;font-weight:700;text-align:center;font-size:13.5pt}.ck{flex:none;width:5mm;height:5mm;margin:0 2.5mm;border:.45mm solid #000;border-radius:1mm;background:#fff}
.pz{height:${HJ.pieza}mm;font-size:7.5pt}.pz .tx{padding-left:8mm}.pz .tx b{display:inline;font-size:9pt}.pz .q{font-size:11pt}
.pie{position:absolute;left:10mm;right:10mm;bottom:6mm;font-size:9pt;display:flex;justify-content:space-between;border-top:.3mm solid #000;padding-top:1.5mm}
</style></head><body>${pg}</body></html>` };
}

function hojaVer(id) {
  const h = hojaHtml(HOJA.items, HOJA.elegidos, HOJA.local);
  hojaCont().innerHTML = `<div class="hj-cab"><h2>Hoja de trabajo · ${escHtml(LOCAL_LABEL[HOJA.local] || HOJA.local)}</h2><button class="hj-b" onclick="hojaCargar();scrollTo(0,0)">← Volver a la lista</button>${id ? `<button class="hj-b" onclick="hcAbrir(${id})">Contar</button>` : ''}<button class="hj-b pri" onclick="hojaImprimir()">Imprimir (${h.hojas} hoja${h.hojas === 1 ? '' : 's'})</button></div><div class="hj-hojas" id="hj-hojas"><iframe id="hj-fr" title="Hoja de trabajo"></iframe></div>`;
  const fr = document.getElementById('hj-fr');
  fr.onload = hojaEscala; fr.srcdoc = h.html; fr.dataset.hojas = h.hojas;
  scrollTo(0, 0);
}
function hojaEscala() {   // en pantalla entra a lo ancho; al imprimir sale siempre en A4 real
  const fr = document.getElementById('hj-fr'), c = document.getElementById('hj-hojas'); if (!fr || !c) return;
  const mm = 96 / 25.4, w = 210 * mm, h = fr.dataset.hojas * 301.8 * mm, z = Math.min(1.25, c.clientWidth / w);
  fr.style.width = w + 'px'; fr.style.height = h + 'px'; fr.style.transform = `scale(${z})`;
  fr.style.marginLeft = Math.max(0, (c.clientWidth - w * z) / 2) + 'px'; c.style.height = h * z + 'px';
}
addEventListener('resize', hojaEscala);
function hojaImprimir() {
  const fr = document.getElementById('hj-fr'); if (!fr) return;
  fr.contentWindow.focus(); fr.contentWindow.print();
}
