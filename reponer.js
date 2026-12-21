// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
//  🧺 REPONER · Stock (21-dic-2026, pedido de JP)
//  Las chicas venden en el salón; el depósito ve acá lo que se va facturando y tilda lo que ya repuso.
//  «Falta reponer» junta por artículo todo lo vendido sin tildar de los últimos 3 días; «Ya repuestos» muestra lo tildado hoy.
//  Las ventas salen del POS (pos_comprobantes); se actualiza sola cada 15 segundos mientras la pantalla está a la vista.
//  Base: stock_reponer_lista, stock_reponer_marcar (tabla stock_reponer_hechos: solo los tildes). La base decide qué local ve cada uno.
//  Necesita de la página: sb, escHtml, errTxt, toast, opeTodos, miLocalStock, MIS_LOCALES, LOCAL_LABEL, espCargarFotos, espFotoUrl,
//  y de la Hoja de trabajo: hojaN, hcNom, hcEquipo, hcRpc, las clases .hj-* y .hc-*.
// ═══════════════════════════════════════════════════════════════════════════════════════════════════════════════════
const RP = { local: null, items: [], filtro: 'falta', timer: null, pruebas: false, pedido: 0, sinRed: false, ahora: null, ocupado: new Set() };
const rpCont = () => document.getElementById('view-reponer');
const rpAR = { timeZone: 'America/Argentina/Buenos_Aires' };
const rpDia = t => new Date(t).toLocaleDateString('es-AR', { ...rpAR, day: '2-digit', month: '2-digit' });
const rpHora = t => new Date(t).toLocaleTimeString('es-AR', { ...rpAR, hour: '2-digit', minute: '2-digit', hour12: false });
const rpCuando = t => (rpDia(t) === rpDia(Date.now()) ? '' : rpDia(t) + ' ') + rpHora(t);

(function () {
  const st = document.createElement('style');
  st.textContent = `
#view-reponer{padding:14px 16px 90px;max-width:760px;margin:0 auto}
.rp-lista{background:white;border-radius:16px;box-shadow:var(--shadow);overflow:hidden;margin-top:12px}
.rp-f{display:grid;grid-template-columns:54px 1fr auto auto;gap:11px;align-items:center;border-top:1px solid var(--border);padding:10px 13px;color:var(--text)}
.rp-f:first-child{border-top:none}.rp-f:nth-child(even){background:#eef3f2}.rp-f.ok{background:#d3f2dd}
.rp-f .hc-ft{width:54px;height:54px}
.rp-f b{font-size:17px;overflow-wrap:anywhere}.rp-f small{display:block;font-size:13.5px;color:#1f2937;line-height:1.3;margin-top:1px}
.rp-f small.rp-s{font-weight:700;color:#14532d}.rp-f small.rp-s.cero{color:#b91c1c}
.rp-q{font-size:20px;font-weight:700;white-space:nowrap;text-align:right}
.rp-ok{width:52px;height:52px;border-radius:50%;border:2px solid var(--primary);background:white;color:var(--primary-dark);cursor:pointer;display:inline-flex;align-items:center;justify-content:center;padding:0}
.rp-ok svg{width:26px;height:26px}.rp-ok:disabled{opacity:.4;cursor:default}
.rp-des{border:none;background:none;color:#b91c1c;font:inherit;font-size:13.5px;font-weight:700;text-decoration:underline;cursor:pointer;padding:8px 4px}
.rp-pr{font-style:normal;background:#fde2c4;color:#5b2c00;border-radius:999px;font-size:11.5px;font-weight:700;padding:2px 8px;margin-left:6px;vertical-align:middle}
.rp-pie{font-size:13px;color:#374151;margin-top:10px;display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between}
.rp-pie label{display:inline-flex;gap:6px;align-items:center;font-weight:700;cursor:pointer}.rp-pie input{width:18px;height:18px;accent-color:var(--primary)}
@media(max-width:480px){.rp-f{grid-template-columns:46px 1fr auto auto;gap:8px;padding:9px 10px}.rp-f .hc-ft{width:46px;height:46px}}`;
  document.head.appendChild(st);
})();

function rpInit() {
  RP.local = RP.local || [miLocalStock, ...MIS_LOCALES].find(l => l === 'alcorta' || l === 'unicenter') || 'alcorta';
  clearInterval(RP.timer); RP.timer = setInterval(rpMirar, 15000);
  rpMarco(); return rpCargar();
}
function rpLocal(l) { RP.local = l; RP.items = []; rpMarco(); rpCargar(); }
const rpALaVista = () => !document.hidden && rpCont() && rpCont().style.display !== 'none';

function rpMarco() {
  const locs = opeTodos() ? `<span class="hj-loc">${['alcorta', 'unicenter'].map(l => `<button class="hj-b${l === RP.local ? ' on' : ''}" onclick="rpLocal('${l}')">${LOCAL_LABEL[l]}</button>`).join('')}</span>` : '';
  rpCont().innerHTML = `<div class="hj-cab"><h2>Reponer · ${escHtml(LOCAL_LABEL[RP.local] || RP.local)}</h2>${locs}
      <p>Lo que se va vendiendo en el salón. Cuando lo repongas, tocá el tilde.</p></div>
    <div class="hc-msg" id="rp-red" style="display:none;margin:0 0 10px">Sin conexión: la lista puede estar atrasada.</div>
    <div class="hc-chips" id="rp-chips" style="padding-top:0"></div>
    <div id="rp-lista"><div class="hj-vacio" style="margin-top:12px">Buscando lo vendido…</div></div>
    <div class="rp-pie"><span id="rp-act"></span>${opeTodos() ? `<label><input type="checkbox" ${RP.pruebas ? 'checked' : ''} onchange="RP.pruebas=this.checked;rpCargar()"> Incluir ventas de prueba</label>` : ''}</div>`;
}

async function rpCargar() {
  const ped = ++RP.pedido;
  let r; try { r = await hcRpc('stock_reponer_lista', { p_local: RP.local, p_pruebas: RP.pruebas }); } catch (e) { r = { error: e }; }
  if (ped !== RP.pedido) return;
  if (r.error) {
    if (RP.items.length) { rpRed(true); return; }
    document.getElementById('rp-lista').innerHTML = `<div class="hj-vacio" style="margin-top:12px">No se pudo traer lo vendido: ${escHtml(errTxt(r.error))}<br><br><button class="hj-b" onclick="rpCargar()">Probar de nuevo</button></div>`;
    return;
  }
  rpTomar(r.data);
}
function rpMirar() { if (rpALaVista() && document.getElementById('rp-lista')) rpCargar(); }
document.addEventListener('visibilitychange', rpMirar);
function rpRed(mal) { RP.sinRed = mal; const el = document.getElementById('rp-red'); if (el) el.style.display = mal ? '' : 'none'; }
function rpTomar(d) { RP.items = d?.items || []; RP.ahora = d?.ahora || null; rpRed(false); rpPintar(); }

// Junta por artículo: lo que falta (sin tildar) y lo ya repuesto hoy
function rpGrupos(hechos) {
  const m = new Map();
  for (const i of RP.items) {
    if (!!i.hecho_at !== hechos) continue;
    let g = m.get(i.sku);
    if (!g) m.set(i.sku, g = { sku: i.sku, desc: i.descripcion || '', stock: i.stock, cant: 0, dets: [], ult: i.at, hecho: i.hecho_at, quien: i.hecho_nombre, prueba: true });
    g.cant += Number(i.cantidad) || 0; g.dets.push(i.id); g.prueba = g.prueba && !!i.prueba;
    if (i.at > g.ult) g.ult = i.at;
    if (hechos && i.hecho_at > g.hecho) { g.hecho = i.hecho_at; g.quien = i.hecho_nombre; }
  }
  return [...m.values()].sort((a, b) => (hechos ? (b.hecho > a.hecho ? 1 : -1) : (b.ult > a.ult ? 1 : -1)));
}

async function rpPintar() {
  const el = document.getElementById('rp-lista'); if (!el) return;
  const falta = rpGrupos(false), ya = rpGrupos(true);
  document.getElementById('rp-chips').innerHTML = [['falta', 'Falta reponer', falta], ['ya', 'Ya repuestos hoy', ya]]
    .map(([k, t, g]) => `<button class="${RP.filtro === k ? 'on' : ''}" onclick="RP.filtro='${k}';rpPintar()">${t} (${hojaN(g.length)})</button>`).join('');
  document.getElementById('rp-act').textContent = RP.ahora ? 'Actualizado ' + rpHora(RP.ahora) + ' · se actualiza sola' : '';
  const gs = RP.filtro === 'ya' ? ya : falta;
  if (!gs.length) {
    el.innerHTML = `<div class="hj-vacio" style="margin-top:12px">${RP.filtro === 'ya' ? 'Hoy todavía no se tildó nada.' : (ya.length ? '✓ Está todo repuesto.' : 'Todavía no hay ventas para reponer.')}</div>`;
    return;
  }
  await espCargarFotos(gs.map(g => g.sku));
  if (!document.getElementById('rp-lista')) return;
  const tilde = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  el.innerHTML = '<div class="rp-lista">' + gs.map(g => {
    const foto = espFotoUrl[g.sku], st = g.stock == null ? '' : Number(g.stock);
    const queda = st === '' ? '' : `<small class="rp-s${st <= 0 ? ' cero' : ''}">${st <= 0 ? 'Sin stock en el local' : 'Quedan ' + hojaN(st) + ' en el local'}</small>`;
    const ocup = RP.ocupado.has(g.sku) ? ' disabled' : '';
    return `<div class="rp-f${RP.filtro === 'ya' ? ' ok' : ''}"><span class="hc-ft">${foto ? `<img src="${escHtml(foto)}" loading="lazy" alt="">` : ''}</span>
      <span><b>${escHtml(g.sku)}</b>${g.prueba ? '<i class="rp-pr">PRUEBA</i>' : ''}<small>${escHtml(g.desc)}</small>
        ${RP.filtro === 'ya' ? `<small>Repuso ${escHtml(hcNom(g.quien) || '')} · ${rpCuando(g.hecho)}</small>` : `<small>Vendido ${rpCuando(g.ult)}${g.dets.length > 1 ? ' · en ' + g.dets.length + ' ventas' : ''}</small>${queda}`}</span>
      <span class="rp-q">× ${hojaN(g.cant)}</span>
      ${RP.filtro === 'ya' ? `<button class="rp-des" data-sku="${escHtml(g.sku)}"${ocup} onclick="rpMarcar(this.dataset.sku,false)">Deshacer</button>`
        : `<button class="rp-ok" data-sku="${escHtml(g.sku)}"${ocup} onclick="rpMarcar(this.dataset.sku,true)" title="Ya lo repuse" aria-label="Ya repuse ${escHtml(g.sku)}">${tilde}</button>`}</div>`;
  }).join('') + '</div>';
}

async function rpMarcar(sku, hecho) {
  if (typeof verComo === 'function' && verComo()) { toast('Estás viendo como otra persona: acá no se tilda nada.'); return; }
  const g = rpGrupos(!hecho).find(x => x.sku === sku); if (!g || RP.ocupado.has(sku)) return;
  RP.ocupado.add(sku); rpPintar();
  const ped = ++RP.pedido;
  let r; try { r = await hcRpc('stock_reponer_marcar', { p_local: RP.local, p_dets: g.dets, p_hecho: hecho, p_equipo: hcEquipo(), p_pruebas: RP.pruebas }); } catch (e) { r = { error: e }; }
  RP.ocupado.delete(sku);
  if (r.error) { toast('No se pudo guardar: ' + errTxt(r.error)); rpPintar(); return; }
  if (ped === RP.pedido) rpTomar(r.data); else rpPintar();
}
