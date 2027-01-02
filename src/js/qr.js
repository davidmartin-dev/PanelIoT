/* =====================================================================
   CÓDIGO QR: bytes, corrección M y versiones 1 a 10 (hasta 213 bytes). Norma ISO/IEC 18004
   ===================================================================== */
/* Por versión: bytes de corrección por bloque, bloques, bytes de datos del bloque corto y cuántos bloques llevan uno más. */
const BLOQUES_QR = [[10, 1, 16, 0], [16, 1, 28, 0], [26, 1, 44, 0], [18, 2, 32, 0], [24, 2, 43, 0], [16, 4, 27, 0], [18, 4, 31, 0], [22, 4, 38, 2], [22, 5, 36, 2], [26, 5, 43, 1]];
const ALINEA_QR = [[], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
const MASCARAS_QR = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
function multiplicaQr(a, b) { let r = 0; for (; b; b >>= 1) { if (b & 1) r ^= a; a = a << 1 ^ (a & 128 ? 0x11d : 0); } return r; }
/* Bytes de corrección de un bloque (Reed-Solomon). */
function corrigeQr(datos, grado) {
  let gen = [1];
  for (let i = 0, raiz = 1; i < grado; i++, raiz = multiplicaQr(raiz, 2)) {
    const g = [...gen, 0];
    for (let j = 0; j < gen.length; j++) g[j + 1] ^= multiplicaQr(gen[j], raiz);
    gen = g;
  }
  const r = [...datos, ...Array(grado).fill(0)];
  for (let i = 0; i < datos.length; i++) { const f = r[i]; if (f) for (let j = 0; j < gen.length; j++) r[i + j] ^= multiplicaQr(gen[j], f); }
  return r.slice(datos.length);
}
/* Devuelve una cuadrícula de verdadero (negro) y falso. */
function creaQr(texto) {
  const bytes = new TextEncoder().encode(texto);
  const caben = ([, n, d, mas], v) => n * d + mas - (v < 9 ? 2 : 3);
  const k = BLOQUES_QR.findIndex((b, i) => bytes.length <= caben(b, i));
  if (k < 0) throw new ErrorPanel("El texto es demasiado largo para un código QR.");
  const [grado, bloques, corto, largos] = BLOQUES_QR[k], version = k + 1, n = 17 + 4 * version, total = bloques * corto + largos;
  // Datos: modo bytes, longitud, texto, final y relleno.
  const bits = [], pon = (x, l) => { for (let i = l - 1; i >= 0; i--) bits.push(x >> i & 1); };
  pon(4, 4); pon(bytes.length, version < 10 ? 8 : 16); for (const b of bytes) pon(b, 8);
  pon(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const datos = []; for (let i = 0; i < bits.length; i += 8) datos.push(parseInt(bits.slice(i, i + 8).join(""), 2));
  for (let r = 0xec; datos.length < total; r ^= 0xec ^ 0x11) datos.push(r);
  // Los bloques se reparten alternando sus bytes.
  const partes = []; for (let i = 0, p = 0; i < bloques; i++) { const l = corto + (i >= bloques - largos ? 1 : 0); partes.push(datos.slice(p, p += l)); }
  const correccion = partes.map(p => corrigeQr(p, grado)), sale = [];
  for (let i = 0; i <= corto; i++) for (const p of partes) if (i < p.length) sale.push(p[i]);
  for (let i = 0; i < grado; i++) for (const c of correccion) sale.push(c[i]);
  // Dibujos fijos: fijo[y][x] marca lo que no son datos.
  const m = Array.from({length: n}, () => Array(n).fill(false)), fijo = m.map(f => [...f]);
  const pinta = (x, y, negro) => { if (x >= 0 && y >= 0 && x < n && y < n) { m[y][x] = !!negro; fijo[y][x] = true; } };
  for (let i = 0; i < n; i++) { pinta(6, i, i % 2 === 0); pinta(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [n - 4, 3], [3, n - 4]]) for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = Math.max(Math.abs(x), Math.abs(y)); pinta(cx + x, cy + y, d !== 2 && d !== 4); }
  const al = ALINEA_QR[k], fin = al.length - 1;
  al.forEach((cx, i) => al.forEach((cy, j) => {
    if (!i && !j || !i && j === fin || i === fin && !j) return;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) pinta(cx + x, cy + y, Math.max(Math.abs(x), Math.abs(y)) !== 1);
  }));
  const resto = (x, l, divisor) => { let r = x << l; for (let i = 31 - Math.clz32(r); i >= l; i = 31 - Math.clz32(r)) r ^= divisor << i - l; return x << l | r; };
  const formato = mascara => {
    const f = resto(mascara, 10, 0x537) ^ 0x5412, b = i => f >> i & 1;   // corrección M = 00
    for (let i = 0; i < 6; i++) pinta(8, i, b(i));
    pinta(8, 7, b(6)); pinta(8, 8, b(7)); pinta(7, 8, b(8));
    for (let i = 9; i < 15; i++) pinta(14 - i, 8, b(i));
    for (let i = 0; i < 8; i++) pinta(n - 1 - i, 8, b(i));
    for (let i = 8; i < 15; i++) pinta(8, n - 15 + i, b(i));
    pinta(8, n - 8, 1);
  };
  formato(0);
  if (version >= 7) { const f = resto(version, 12, 0x1f25); for (let i = 0; i < 18; i++) { const a = n - 11 + i % 3, b = i / 3 | 0; pinta(a, b, f >> i & 1); pinta(b, a, f >> i & 1); } }
  // Los datos suben y bajan en columnas de dos, de derecha a izquierda.
  let i = 0;
  for (let derecha = n - 1; derecha > 0; derecha -= 2) {
    if (derecha === 6) derecha = 5;
    for (let paso = 0; paso < n; paso++) for (const x of [derecha, derecha - 1]) {
      const y = (derecha + 1 & 2) === 0 ? n - 1 - paso : paso;
      if (!fijo[y][x]) { m[y][x] = i < sale.length * 8 && !!(sale[i >> 3] >> 7 - (i & 7) & 1); i++; }
    }
  }
  // Se elige la máscara que mejor lee una cámara.
  let mejor = null;
  for (let q = 0; q < 8; q++) {
    formato(q);
    const c = m.map((f, y) => f.map((p, x) => fijo[y][x] ? p : p !== !MASCARAS_QR[q](x, y)));
    const nota = castigaQr(c);
    if (!mejor || nota < mejor.nota) mejor = {c, nota};
  }
  return mejor.c;
}
/* Puntos en contra, según la norma: filas largas del mismo color, cuadros, dibujos parecidos a las esquinas y desequilibrio. */
function castigaQr(m) {
  const n = m.length; let nota = 0, negros = 0;
  for (const filas of [m, m[0].map((_, x) => m.map(f => f[x]))]) for (const f of filas) {
    let t = "", serie = 0;
    for (let i = 0; i < n; i++) { t += f[i] ? 1 : 0; serie = i && f[i] === f[i - 1] ? serie + 1 : 1; if (serie === 5) nota += 3; else if (serie > 5) nota++; }
    for (let i = 0; i + 11 <= n; i++) { const x = t.slice(i, i + 11); if (x === "10111010000" || x === "00001011101") nota += 40; }
  }
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    negros += m[y][x];
    if (x && y && m[y][x] === m[y - 1][x] && m[y][x] === m[y][x - 1] && m[y][x] === m[y - 1][x - 1]) nota += 3;
  }
  return nota + Math.floor(Math.abs(negros * 20 / (n * n) - 10)) * 10;
}
