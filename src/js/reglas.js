/* =====================================================================
   6. REGLAS: se calculan con los valores que reciben, sin tocar la pantalla ni la placa
   ===================================================================== */
const MAX_REGLAS = 3, MAX_TEXTO = 150;   // texto ya codificado: tiene que caber en una petición
const OPERADORES = {"<": "menor que", "<=": "menor o igual que", ">": "mayor que", ">=": "mayor o igual que", "==": "igual a", "!=": "distinto de", entre: "entre", fuera: "fuera de"};
const INTERVALOS = ["entre", "fuera"];
/* Comparan con la lectura anterior: se cumplen en una sola lectura. Solo valen en las reglas. */
const CAMBIOS = {activa: "pasa a", desactiva: "pasa a", sube: "sube más de", baja: "baja más de"};
const MAX_SEGUNDOS = 3600;

const numero = v => { const t = String(v ?? "").trim().replace(",", "."); return t !== "" && isFinite(t) ? +t : null; };
/* La usan las alertas y las reglas. Sin dato, nada se cumple. «entre» incluye los dos extremos. */
function compara(a, op, b, b2) {
  if (a === undefined || a === "") return false;
  if (INTERVALOS.includes(op)) { const x = numero(a), dentro = x >= numero(b) && x <= numero(b2); return x !== null && dentro === (op === "entre"); }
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
  // Cambia entre ese valor y apagado cada vez que se cumplen las reglas.
  if (d.tipo === "cambia" && typeof d.valor === "string") return {tipo: "cambia", valor: d.valor.slice(0, 100)};
  return null;
}
/* Los dos extremos de un intervalo, en orden. */
const intervaloVale = d => numero(d.valor) !== null && numero(d.valor2) !== null && numero(d.valor) < numero(d.valor2);
/* La histéresis solo tiene sentido si el valor de salida queda al otro lado del de entrada. */
const sueltaVale = r => ({">": 1, "<": -1}[r.op[0]] || 0) * (numero(r.valor) - numero(r.suelta)) > 0 && numero(r.suelta) !== null && numero(r.valor) !== null;
function limpiaRegla(r) {
  if (!r || !FORMATO.test(r.sensor)) return null;
  const limpia = {union: r.union === "O" ? "O" : "Y", sensor: r.sensor, op: r.op, valor: typeof r.valor === "string" ? r.valor.slice(0, 30) : ""};
  if (r.op === "activa" || r.op === "desactiva") return {...limpia, valor: ""};
  if (r.op === "sube" || r.op === "baja") return numero(limpia.valor) >= 0 && numero(limpia.valor) !== null ? limpia : null;
  if (!Object.hasOwn(OPERADORES, r.op) || !limpia.valor.trim()) return null;
  if (INTERVALOS.includes(r.op)) return intervaloVale(r) ? {...limpia, valor2: String(numero(r.valor2))} : null;
  return typeof r.suelta === "string" && sueltaVale(r) ? {...limpia, suelta: String(numero(r.suelta))} : limpia;
}
const segundos = n => Number.isFinite(n) && n > 0 ? Math.min(MAX_SEGUNDOS, Math.round(n * 10) / 10) : 0;
const hayCambios = reglas => reglas.some(r => Object.hasOwn(CAMBIOS, r.op));
function limpiaReglas(d) {
  const reglas = Array.isArray(d.reglas) ? d.reglas.map(limpiaRegla).filter(Boolean).slice(0, MAX_REGLAS) : [];
  const si = limpiaEnvio(d.si), cambia = si?.tipo === "cambia", no = cambia || d.no?.tipo === "cambia" ? null : limpiaEnvio(d.no);
  const r = {reglas, si: cambia && !reglas.length ? null : si, no};
  r.modo = d.modo === "reglas" && r.si ? "reglas" : "manual";
  // Estos dos campos solo aparecen si se usan. Un cambio dura una lectura y no puede esperar.
  const espera = segundos(d.espera), dura = segundos(d.dura);
  if (espera && reglas.length && !hayCambios(reglas)) r.espera = espera;
  if (dura && reglas.length && no) r.dura = dura;
  return r;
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
/* De izquierda a derecha: A Y B O C se lee (A Y B) O C. Sin reglas, se cumple siempre.
   previa: la memoria de la lectura anterior, para la histéresis y los cambios. toca: ¿es una lectura del muestreo? */
function evalua(reglas, valores, previa = null, toca = true) {
  const cada = reglas.map((r, i) => {
    const v = valores[r.sensor];
    if (v === undefined || v === "") return null;
    if (Object.hasOwn(CAMBIOS, r.op)) {
      const antes = previa?.antes?.[r.sensor];
      if (antes === undefined) return false;
      if (r.op === "activa" || r.op === "desactiva") return antes !== v && v === (r.op === "activa" ? "1" : "0");
      const salto = +(numero(v) - numero(antes)).toFixed(6);
      return toca && (r.op === "sube" ? salto : -salto) > numero(r.valor);
    }
    return compara(v, r.op, r.valor, r.valor2) || r.suelta !== undefined && previa?.supo?.[i] === true && !compara(v, r.op[0] === ">" ? "<=" : ">=", r.suelta);
  });
  return {cada, falta: cada.includes(null), cumple: cada.reduce((a, c, i) => i === 0 ? c : reglas[i].union === "O" ? a || c : a && c, true)};
}
/* ¿Tiene la regla todos los datos que necesita? También los del sensor que se envía. */
const faltaDato = (r, envio, valores) => r.falta || (envio?.tipo === "sensor" && (valores[envio.sensor] ?? "") === "");
/* Memoria de las reglas de un actuador: cómo está cada condición y desde qué lectura. null = sin dato.
   callado: lecturas seguidas sin algún dato y desde cuándo. */
const sigue = (antes, cumple, t) => antes && antes.cumple === cumple ? antes : {cumple, desde: t};
function recuerda(previa, r, t, falta = r.falta) {
  return {cada: r.cada.map((c, i) => sigue(previa?.cada[i], c, t)), total: sigue(previa?.total, r.falta ? null : r.cumple, t),
    callado: falta ? {veces: (previa?.callado?.veces || 0) + 1, desde: previa?.callado?.desde ?? t} : null};
}
/* Una lectura suelta sin dato no para nada: hacen falta tres seguidas y 5 segundos. */
const sensorPerdido = (m, t) => !!m?.callado && m.callado.veces >= 3 && t - m.callado.desde >= 5000;

/* Decide qué toca enviar con una lectura y devuelve la memoria para la siguiente. d: las reglas de un actuador. t: hora de la lectura.
   envia: «si», «no» o null, si no se puede decidir o no toca nada. evento: las reglas acaban de cumplirse por un cambio. */
const MARGEN = 100;   // las lecturas no llegan con una separación exacta
function decide(d, previa, valores, t, toca = true) {
  const r = evalua(d.reglas, valores, previa, toca), total = sigue(previa?.total, r.falta ? null : r.cumple, t);
  const cumple = r.falta ? null : r.cumple && t - total.desde >= (d.espera || 0) * 1000 - (d.espera ? MARGEN : 0);
  const evento = cumple === true && d.reglas.some((x, i) => Object.hasOwn(CAMBIOS, x.op) && r.cada[i]);
  let envia = cumple === null ? null : cumple ? "si" : "no", fin = previa?.fin;
  if (d.si?.tipo === "cambia") envia = evento || cumple && previa?.ultimo === false ? "si" : null;
  else if (d.dura) {
    // Cuenta desde que empiezan a cumplirse y termina a su hora, aunque entonces falte un dato.
    if (evento || cumple && previa?.ultimo !== true) fin = t + d.dura * 1000;
    if (fin !== undefined) envia = t < fin - MARGEN ? "si" : "no";
  }
  const envio = envia && d[envia], antes = {...previa?.antes};
  for (const x of d.reglas) {
    const v = valores[x.sensor];
    if (v !== undefined && v !== "" && (toca || x.op === "activa" || x.op === "desactiva" || antes[x.sensor] === undefined)) antes[x.sensor] = v;
  }
  return {...recuerda(previa, r, t, faltaDato(r, envio, valores)), r, cumple, evento, envia, fin, antes,
    ultimo: cumple ?? previa?.ultimo, supo: r.cada.map((c, i) => c ?? previa?.supo?.[i])};
}
