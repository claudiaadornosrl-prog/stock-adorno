// ═══════════════════════════════════════════════════════════════════════
//  📡 RFID · lo común de Stock (22-dic-2026): lo usan lector.html, rfid.html y la Hoja de trabajo
// ═══════════════════════════════════════════════════════════════════════

// EPC en hex → SKU, si todos los bytes son legibles. El chip lleva el SKU en ASCII relleno con ceros:
// 96 bits hasta 12 caracteres, 128 bits de 13 a 16. null = etiqueta sin grabar o que no es nuestra.
function hexATexto(h) {
  if (!h || h.length % 2) return null;
  let s = '';
  for (let i = 0; i < h.length; i += 2) {
    const b = parseInt(h.substr(i, 2), 16);
    if (b === 0) continue;
    if (b < 0x20 || b > 0x7e) return null;
    s += String.fromCharCode(b);
  }
  s = s.trim();
  return s.length >= 2 ? s : null;
}
