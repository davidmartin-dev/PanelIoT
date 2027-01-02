/* =====================================================================
   6. REGLAS: se calculan con los valores que reciben, sin tocar la pantalla ni la placa
   ===================================================================== */
const MAX_REGLAS = 3, MAX_TEXTO = 150;   // texto ya codificado: tiene que caber en una petición
const OPERADORES = {"<": "menor que", "<=": "menor o igual que", ">": "mayor que", ">=": "mayor o igual que", "==": "igual a", "!=": "distinto de"};

const numero = v => { const t = String(v ?? "").trim().replace(",", "."); return t !== "" && isFinite(t) ? +t : null; };
/* La usan las alertas y las reglas. Sin dato, nada se cumple. */
function compara(a, op, b) {
  if (a === undefined || a === "") return false;
  let x = numero(a), y = numero(b);
  if (x === null || y === null) {
    x = enEspanol(a); y = enEspanol(b);
    if (op !== "==" && op !== "!=") return false;
  }
  return op === "<" ? x < y : op === "<=" ? x <= y : op === ">" ? x > y : op === ">=" ? x >= y : op === "==" ? x === y : x !== y;
}

function limpiaEnvio(d) {
  if (!d || typeof d !== "object") return null;
  if (d.tipo === "fijo" && typeof d.valor === "string") return {tipo: "fijo", valor: d.valor.slice(0, 100)};
  if (d.tipo === "sensor" && FORMATO.test(d.sensor)) return {tipo: "sensor", sensor: d.sensor, ajusta: d.ajusta === true, delante: String(d.delante ?? "").slice(0, 40)};
  return null;
}
function limpiaReglas(d) {
  const reglas = Array.isArray(d.reglas) ? d.reglas.filter(r => r && FORMATO.test(r.sensor) && Object.hasOwn(OPERADORES, r.op) && typeof r.valor === "string" && r.valor.trim())
    .slice(0, MAX_REGLAS).map(r => ({union: r.union === "O" ? "O" : "Y", sensor: r.sensor, op: r.op, valor: r.valor.slice(0, 30)})) : [];
  const si = limpiaEnvio(d.si);
  return {reglas, si, no: limpiaEnvio(d.no), modo: d.modo === "reglas" && si ? "reglas" : "manual"};
}

/* Deja el valor en el formato y los límites del actuador. null = no se puede enviar. */
function normaliza(e, v) {
  if (e.clase === "d") return numero(v) > 0 ? "1" : "0";
  if (e.clase === "n") { const n = numero(v); return n === null ? null : String(Math.round(Math.min(e.max, Math.max(e.min, n)))); }
  if (e.clase === "c") { const c = String(v).replace("#", "").toUpperCase(); return /^[0-9A-F]{6}$/.test(c) ? c : null; }
  let t = [...String(v).trim()];
  while (encodeURIComponent(t.join("")).length > MAX_TEXTO) t.pop();
  return t.join("");
}
function calculaEnvio(e, envio, valores) {
  if (envio.tipo === "fijo") return normaliza(e, envio.valor);
  const v = valores[envio.sensor];
  if (v === undefined || v === "") return null;
  if (e.clase === "c") return TINTES[v.toLowerCase()] ? normaliza(e, TINTES[v.toLowerCase()]) : null;
  if (e.clase === "n" && envio.ajusta) { const p = parte(describe(envio.sensor), v); return p === null ? null : normaliza(e, e.min + p * (e.max - e.min)); }
  return normaliza(e, e.clase === "t" && envio.delante ? `${envio.delante} ${v}` : v);
}
/* De izquierda a derecha: A Y B O C se lee (A Y B) O C. Sin reglas, se cumple siempre. */
function evalua(reglas, valores) {
  const cada = reglas.map(r => { const v = valores[r.sensor]; return v === undefined || v === "" ? null : compara(v, r.op, r.valor); });
  return {cada, falta: cada.includes(null), cumple: cada.reduce((a, c, i) => i === 0 ? c : reglas[i].union === "O" ? a || c : a && c, true)};
}
/* ¿Tiene la regla todos los datos que necesita? También los del sensor que se envía. */
const faltaDato = (r, envio, valores) => r.falta || (envio?.tipo === "sensor" && (valores[envio.sensor] ?? "") === "");
/* Memoria de las reglas de un actuador: cómo está cada condición y desde qué lectura. null = sin dato.
   callado: lecturas seguidas sin algún dato y desde cuándo. Las reglas con histéresis y con tiempo usarán el resto. */
function recuerda(previa, r, t, falta = r.falta) {
  const sigue = (antes, cumple) => antes && antes.cumple === cumple ? antes : {cumple, desde: t};
  return {cada: r.cada.map((c, i) => sigue(previa?.cada[i], c)), total: sigue(previa?.total, r.falta ? null : r.cumple),
    callado: falta ? {veces: (previa?.callado?.veces || 0) + 1, desde: previa?.callado?.desde ?? t} : null};
}
/* Una lectura suelta sin dato no para nada: hacen falta tres seguidas y 5 segundos. */
const sensorPerdido = (m, t) => !!m?.callado && m.callado.veces >= 3 && t - m.callado.desde >= 5000;

