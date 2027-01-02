/* =====================================================================
   5. TARJETAS
   ===================================================================== */
/* Iconos propios, en una cuadrícula de 48 × 48. n = solo línea, m = macizo. */
const ICONOS = {
  termometro: '<path d="M19 27V10a5 5 0 0 1 10 0v17a9 9 0 1 1-10 0z"/><circle class="m" cx="24" cy="34" r="3.5"/><path class="n" d="M24 31V17M35 11h5M35 18h5M35 25h5"/>',
  gota: '<path d="M24 5c7 9 13 15 13 23a13 13 0 0 1-26 0c0-8 6-14 13-23z"/><path class="n" d="M18 29a6 6 0 0 0 6 6"/>',
  sol: '<circle cx="24" cy="24" r="9"/><path class="n" d="M24 4v5M24 39v5M4 24h5M39 24h5M9.9 9.9l3.5 3.5M34.6 34.6l3.5 3.5M9.9 38.1l3.5-3.5M34.6 13.4l3.5-3.5"/>',
  sonido: '<rect x="17" y="4" width="14" height="24" rx="7"/><path class="n" d="M9 22a15 15 0 0 0 30 0M24 37v7M16 44h16"/>',
  ejeX: '<path class="n" d="M5 24h38M13 16l-8 8 8 8M35 16l8 8-8 8"/><circle cx="24" cy="24" r="5"/>',
  ejeY: '<path class="n" d="M24 5v38M16 13l8-8 8 8M16 35l8 8 8-8"/><circle cx="24" cy="24" r="5"/>',
  ejeZ: '<path class="n" d="M8 40 40 8M8 28v12h12M28 8h12v12"/><circle cx="24" cy="24" r="5"/>',
  giro: '<path class="n" d="M40 24a16 16 0 1 1-5-11.600M41 5v9h-9"/><circle cx="24" cy="24" r="6"/>',
  inclinacion: '<path d="M7 35 38 14l4 6-31 21z"/><path class="n" d="M6 43h36M10 17a22 22 0 0 1 11-9M21 8l-7-1M21 8l-3 6"/>',
  brujula: '<circle cx="24" cy="24" r="19"/><path class="m" d="M31 14 27 27l-10 7 4-13z"/>',
  wifi: '<path class="n" d="M5 19a27 27 0 0 1 38 0M12 27a17 17 0 0 1 24 0M18 34a8.500 8.500 0 0 1 12 0"/><circle class="m" cx="24" cy="40" r="2"/>',
  chip: '<rect x="12" y="12" width="24" height="24" rx="3"/><path class="n" d="M18 12V5M24 12V5M30 12V5M18 43v-7M24 43v-7M30 43v-7M12 18H5M12 24H5M12 30H5M43 18h-7M43 24h-7M43 30h-7"/>',
  boton: '<path d="M15 25v-9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v9"/><rect x="6" y="25" width="36" height="14" rx="3"/>',
  mando: '<circle cx="24" cy="24" r="17"/><path class="n" d="M24 24 33 13"/><circle class="m" cx="24" cy="24" r="3"/>',
  deslizador: '<rect x="4" y="20" width="40" height="8" rx="4"/><rect x="24" y="11" width="10" height="26" rx="3"/>',
  palanca: '<circle cx="24" cy="12" r="8"/><path class="n" d="M24 20v14"/><path d="M8 34h32v8H8z"/>',
  arriba: '<path d="M24 5 42 24H32v19H16V24H6z"/>', abajo: '<path d="M24 43 6 24h10V5h16v19h10z"/>',
  izquierda: '<path d="M5 24 24 6v10h19v16H24v10z"/>', derecha: '<path d="M43 24 24 42V32H5V16h19V6z"/>',
  barometro: '<circle cx="24" cy="24" r="19"/><path class="n" d="M12 30a13.500 13.500 0 1 1 24 0M24 25l6-8"/><circle class="m" cx="24" cy="26" r="2.500"/>',
  bateria: '<rect x="10" y="9" width="28" height="35" rx="4"/><path class="n" d="M19 4h10M26 17l-7 10h10l-7 10"/>',
  distancia: '<circle cx="14" cy="24" r="9"/><path class="n" d="M29 17a11 11 0 0 1 0 14M35 12a19 19 0 0 1 0 24M41 7a27 27 0 0 1 0 34"/>',
  linea: '<path class="n" d="M6 42 19 6M42 42 29 6"/><path d="M20 42 23 6h2l3 36z"/>',
  color: '<path d="M24 5a19 19 0 1 0 0 38c4 0 4-4 2-6-2-3 0-6 4-6h6c5 0 7-4 7-8C43 13 35 5 24 5z"/><circle class="m" cx="15" cy="21" r="2"/><circle class="m" cx="23" cy="14" r="2"/><circle class="m" cx="33" cy="18" r="2"/>',
  motor: '<rect x="5" y="13" width="27" height="22" rx="4"/><path class="n" d="M32 24h12M12 13v22M12 41h13M12 35v6M25 35v6"/>',
  iman: '<path d="M8 6h10v19a6 6 0 0 0 12 0V6h10v19a16 16 0 0 1-32 0z"/><path class="n" d="M8 15h10M30 15h10"/>',
  gas: '<path d="M14 36a9 9 0 0 1-1-18 12 12 0 0 1 23-1 9.500 9.500 0 0 1-1 19z"/><path class="n" d="M14 43h9M29 43h7"/>',
  llama: '<path d="M25 4c1 9 12 13 12 25a13 13 0 0 1-26 0c0-6 3-9 6-13 1 4 3 5 4 5 1-6 0-11 4-17z"/><path class="n" d="M24 42c-4-3-4-8 0-12 4 4 4 9 0 12z"/>',
  mano: '<path d="M18 26V9a3 3 0 0 1 6 0v13l11 3a5 5 0 0 1 3 6l-2 7a7 7 0 0 1-7 5h-5a8 8 0 0 1-6-3l-8-10a3 3 0 0 1 5-4z"/>',
  barrera: '<rect x="6" y="9" width="10" height="30" rx="2"/><rect x="32" y="9" width="10" height="30" rx="2"/><path class="n" d="M16 24h3M22.500 24h3M29 24h3"/>',
  persona: '<circle cx="27" cy="9" r="5"/><path class="n" d="M26 18l-3 12 8 5 2 9M23 30l-5 13M26 18l-9 4-2 8M27 20l5 6 7 1"/>',
  tope: '<rect x="5" y="25" width="30" height="16" rx="3"/><path class="n" d="M10 25 36 13"/><circle cx="39" cy="12" r="4.500"/>',
  deposito: '<path class="n" d="M7 8v32a3 3 0 0 0 3 3h28a3 3 0 0 0 3-3V8"/><path d="M7 23c6-5 11 5 17 0s11 5 17 0v17a3 3 0 0 1-3 3H10a3 3 0 0 1-3-3z"/>',
  planta: '<path class="n" d="M24 44V22"/><path d="M24 27C10 28 6 20 6 11c12 0 18 6 18 16zM24 22c0-9 5-15 18-16 0 10-5 17-18 16z"/><path class="n" d="M11 44h26"/>',
  vapor: '<path class="n" d="M14 32c-6-7 6-12 0-20M24 32c-6-7 6-15 0-24M34 32c-6-7 6-12 0-20"/><path d="M7 38h34v5H7z"/>',
  vibracion: '<rect x="16" y="8" width="16" height="32" rx="3"/><path class="n" d="M10 14v20M38 14v20M4 19v10M44 19v10"/>',
  fuerza: '<path d="M12 19h24l6 24H6z"/><circle class="n" cx="24" cy="12" r="6"/>',
  dato: '<rect x="7" y="7" width="34" height="34" rx="5"/><path class="n" d="M14 31l7-9 6 5 8-11"/>',
  // Iconos para las alertas
  visto: '<circle cx="24" cy="24" r="19"/><path class="n" d="M15 25l6 6 12-13"/>',
  aviso: '<path d="M24 6 44 41H4z"/><path class="n" d="M24 19v10"/><circle class="m" cx="24" cy="35" r="1"/>',
  peligro: '<path d="M16 5h16l11 11v16L32 43H16L5 32V16z"/><path class="n" d="M17 17l14 14M31 17 17 31"/>',
  campana: '<path d="M10 35c4-4 3-9 3-14a11 11 0 0 1 22 0c0 5-1 10 3 14z"/><path class="n" d="M20 41a4.500 4.500 0 0 0 8 0M24 10V5"/>',
  copo: '<path class="n" d="M24 4v40M6.700 14l34.600 20M41.300 14 6.700 34M19 8l5 5 5-5M19 40l5-5 5 5M8 21l7-3-1-7M40 27l-7 3 1 7M8 27l7 3-1 7M40 21l-7-3 1-7"/>',
  luna: '<path d="M38 30A18 18 0 1 1 20 8a15 15 0 0 0 18 22z"/>',
  feliz: '<circle cx="24" cy="24" r="19"/><path class="n" d="M15 28a10 10 0 0 0 18 0"/><circle class="m" cx="17" cy="19" r="1.500"/><circle class="m" cx="31" cy="19" r="1.500"/>',
  triste: '<circle cx="24" cy="24" r="19"/><path class="n" d="M15 34a10 10 0 0 1 18 0"/><circle class="m" cx="17" cy="19" r="1.500"/><circle class="m" cx="31" cy="19" r="1.500"/>'
};
const DE_SENSOR = {};
for (const [icono, lista] of Object.entries({
  termometro: "TEMP TBMP TNTC TLMC TSON", chip: "TEMI", gota: "HUME", planta: "HSUE", deposito: "AGUA", vapor: "VAPO",
  sol: "LUZA LUZI LUZE LLDR INUV", sonido: "SONE SONI", mando: "POTE", deslizador: "DESL", palanca: "JOYX JOYY",
  ejeX: "ACEX", ejeY: "ACEY", ejeZ: "ACEZ", giro: "GIRX GIRY GIRZ", brujula: "GUIN BRUJ", inclinacion: "CABE ALAB",
  vibracion: "AGIT VIBR", barometro: "PRES", bateria: "BATE", wifi: "RSSI", distancia: "DIST DISR OBST", linea: "LINE DESV SLIN",
  color: "COLN ROJO VERD AZUL GRIS", motor: "VENC AENC", iman: "IMAN HALL REED CMAX CMAY CMAZ", gas: "GASM GASD", llama: "LLAM LLAD",
  mano: "LOGO TACT", barrera: "BARR", persona: "MOVI", tope: "FCAR", fuerza: "FUER", boton: "PULS BOTA BOTB JCEN JOYB",
  dato: "SDIG SANA", arriba: "JARR", abajo: "JABA", izquierda: "JIZQ", derecha: "JDER"
})) for (const a of lista.split(" ")) DE_SENSOR[a] = icono;
const DE_ALERTA = {visto: ["Correcto", "bien"], feliz: ["Cara contenta", "bien"], planta: ["Planta", "bien"], aviso: ["Aviso", "aviso"], campana: ["Campana", "aviso"], sol: ["Sol", "aviso"],
  triste: ["Cara triste", "mal"], llama: ["Llama", "mal"], peligro: ["Peligro", "mal"], copo: ["Copo de nieve", "frio"], gota: ["Gota de agua", "frio"], luna: ["Luna", "frio"]};
const icono = nombre => `<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">${ICONOS[nombre]}</svg>`;

/* Márgenes de partida más útiles que el rango completo del sensor. */
const ESCALA = {PRES: [950, 1050], TBMP: [-10, 50], TNTC: [-10, 50], TLMC: [0, 50], TEMP: [0, 50], TEMI: [0, 60], TSON: [0, 100], DIST: [0, 100], DISR: [0, 100]};
const VISTAS = {icono: "Icono", medidor: "Medidor", grafica: "Gráfica", historial: "Últimos valores"};
const vistasDe = e => e.clase === "n" ? ["icono", "medidor", "grafica", "historial"] : e.clase === "d" ? ["icono", "grafica", "historial"] : ["icono", "historial"];
const COLORES = {Blanco: "#ffffff", Azul: "#dcebfb", Turquesa: "#d5f0ee", Verde: "#dff2df", Amarillo: "#fdf3c7", Naranja: "#fde3cc", Rosa: "#fbdfe8", Lila: "#e9e2f8", Gris: "#e6ebec", Noche: "#1d2f45"};
const operadoresDe = e => e.clase === "d" || e.clase === "o" ? ["==", "!="] : Object.keys(OPERADORES).filter(o => e.clase === "n" || !INTERVALOS.includes(o));
const MAX_ALERTAS = 3;

/* Deja solo lo válido: la configuración puede venir de un archivo o de otra versión. */
function limpiaTarjeta(d) {
  const t = {nombre: "", color: "#ffffff", vista: "icono", escala: null, alertas: [], reglas: [], si: null, no: null, modo: "manual"};
  if (!d || typeof d !== "object") return t;
  if (typeof d.nombre === "string") t.nombre = d.nombre.trim().slice(0, 40);
  if (/^#[0-9a-f]{6}$/i.test(d.color)) t.color = d.color.toLowerCase();
  if (Object.hasOwn(VISTAS, d.vista)) t.vista = d.vista;
  if (Array.isArray(d.escala) && d.escala.length === 2 && d.escala.every(Number.isFinite) && d.escala[0] < d.escala[1]) t.escala = d.escala;
  if (Array.isArray(d.alertas)) t.alertas = d.alertas.filter(a => a && Object.hasOwn(OPERADORES, a.op) && typeof a.valor === "string" && a.valor.trim() && (!INTERVALOS.includes(a.op) || intervaloVale(a)) && Object.hasOwn(DE_ALERTA, a.icono))
    .slice(0, MAX_ALERTAS).map(a => ({op: a.op, valor: a.valor.slice(0, 30), ...(INTERVALOS.includes(a.op) ? {valor2: String(numero(a.valor2))} : {}), icono: a.icono, texto: String(a.texto ?? "").slice(0, 60)}));
  const k = d.calibra, p = k?.puntos;
  if (Array.isArray(p) && p.length === 2 && p.every(x => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite)) && p[0][0] !== p[1][0] && p[0][1] !== p[1][1])
    t.calibra = {puntos: p, unidad: String(k.unidad ?? "").trim().slice(0, 10)};
  return Object.assign(t, limpiaReglas(d));
}
const ajustes = c => est.tarjetas[c] ||= limpiaTarjeta();
const nombreBase = e => est.rotulos[e.codigo] || e.nombre;
const nombreDe = e => ajustes(e.codigo).nombre || nombreBase(e);
/* Calibración: dos lecturas conocidas definen una recta. Solo para sensores con números. */
const calibraDe = e => e.tipo === "S" && e.clase === "n" ? est.tarjetas[e.codigo]?.calibra : undefined;
const unidadDe = e => calibraDe(e) ? calibraDe(e).unidad : e.unidad;
const pendiente = ({puntos: [[x1, y1], [x2, y2]]}) => (y2 - y1) / (x2 - x1);
function calibrado(e, v) {
  const k = calibraDe(e), n = k && !est.yaCalibrado ? numero(v) : null;
  return n === null ? v : String(+(k.puntos[0][1] + (n - k.puntos[0][0]) * pendiente(k)).toFixed(3));
}
function calibraTodo() {
  est.valores = {...est.crudos};
  for (const e of est.elementos) if (calibraDe(e) && est.crudos[e.codigo] !== undefined) est.valores[e.codigo] = calibrado(e, est.crudos[e.codigo]);
}
/* ¿Da decimales este sensor? Entonces «igual a» casi nunca se cumple. */
const daDecimales = e => e.clase === "n" && (!!calibraDe(e) || est.registros.slice(-50).some(r => { const n = numero(r.v[e.codigo]); return n !== null && !Number.isInteger(n); }));
const AVISO_IGUAL = "Este sensor da decimales: «igual a» casi nunca se cumple. Prueba con «entre».";
const escalaDe = e => ajustes(e.codigo).escala || (calibraDe(e) ? calibraDe(e).puntos.map(p => p[1]).sort((a, b) => a - b) : null) || ESCALA[e.abr] || (e.min === null ? [0, 100] : [e.min, e.max]);

const luz = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(c => c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4).reduce((s, c, i) => s + c * [.2126, .7152, .0722][i], 0);
const contraste = (a, b) => { const [x, y] = [luz(a), luz(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
/* La tinta se elige según el fondo, para que se lea con cualquier color. */
function aplicaColor(nodo, fondo) {
  const tinta = contraste(fondo, "#17313a") >= contraste(fondo, "#ffffff") ? "#17313a" : "#ffffff";
  const primero = (lista, min) => lista.find(c => contraste(c, fondo) >= min) || tinta;
  nodo.style.setProperty("--c-fondo", fondo);
  nodo.style.setProperty("--c-tinta", tinta);
  nodo.style.setProperty("--c-suave", primero(["#50666e", "#b9c9d3"], 4.5));
  nodo.style.setProperty("--c-trazo", primero(["#0b6b74", "#5fd3c8"], 3));
}

function creaTarjeta(e) {
  const t = ajustes(e.codigo), raiz = document.createElement("article");
  if (!vistasDe(e).includes(t.vista)) t.vista = "icono";
  raiz.className = "tarjeta"; raiz.dataset.c = e.codigo;
  raiz.setAttribute("aria-labelledby", `n-${e.codigo}`);   // un lector de pantalla dice de qué tarjeta es cada botón
  raiz.innerHTML = `<div class="t-cab"><div class="t-id"><button type="button" class="t-nombre" id="n-${e.codigo}" title="Cambiar el nombre" aria-description="Pulsa para cambiar el nombre"></button><div class="t-cod"></div></div>
<button type="button" class="t-color" title="Color de fondo"><svg viewBox="0 0 48 48" width="26" height="26" class="ico" aria-hidden="true">${ICONOS.color}</svg><span class="oculto">Color de fondo</span></button></div>
<div class="t-ctrl"><select aria-label="Representación"></select><button type="button" class="t-alerta"></button><button type="button" class="t-calibra" hidden>Calibrar</button></div>
<div class="t-vista"></div><div class="t-alertas" role="status"></div>
<div class="t-pie"><span>Valor actual</span><strong>…</strong></div>`;
  const q = s => raiz.querySelector(s);
  const carta = {e, raiz, vista: q(".t-vista"), alertas: q(".t-alertas"), valor: q("strong"), puntos: [], raton: null, avisos: null};
  for (const v of vistasDe(e)) q("select").add(new Option(VISTAS[v], v));
  q("select").value = t.vista;
  q("select").onchange = ev => { ajustes(e.codigo).vista = ev.target.value; carta.raton = null; dibuja(carta); guarda(); };
  q(".t-nombre").onclick = () => editaNombre(carta);
  q(".t-color").onclick = () => abreColor(carta);
  q(".t-alerta").onclick = () => e.tipo === "A" ? abreReglas(carta) : abreAlertas(carta);
  q(".t-calibra").onclick = () => abreCalibra(carta);
  if (e.tipo === "A") creaMando(carta); else creaMandoSimulado(carta);
  rotula(carta); aplicaColor(raiz, t.color);
  return carta;
}
function rotula({e, raiz}) {
  const t = ajustes(e.codigo), act = e.tipo === "A", n = act ? t.reglas.length : t.alertas.length;
  raiz.querySelector(".t-nombre").textContent = nombreDe(e);
  raiz.querySelector(".t-cod").textContent = nombreDe(e) !== e.nombre ? `${e.codigo} · ${e.nombre}` : e.codigo;
  raiz.querySelector(".t-alerta").textContent = `${act ? "Editar reglas" : "Alertas"}${n ? ` (${n})` : ""}`;
  raiz.querySelector(".t-calibra").hidden = act || e.clase !== "n" || !avanzado() && !t.calibra;
  if (!act) raiz.querySelector(".t-alertas").hidden = !n;
}
function editaNombre(carta) {
  const boton = carta.raiz.querySelector(".t-nombre"), caja = document.createElement("input");
  const t = ajustes(carta.e.codigo);
  caja.maxLength = 40; caja.value = nombreDe(carta.e); caja.setAttribute("aria-label", "Nombre de la tarjeta");
  boton.hidden = true; boton.before(caja); caja.focus(); caja.select();
  let hecho = false;
  const fin = (vale, foco) => {
    if (hecho) return;
    hecho = true;
    if (vale) { const n = caja.value.trim(); t.nombre = n === nombreBase(carta.e) ? "" : n; guarda(); }
    caja.remove(); boton.hidden = false; rotula(carta);
    if (foco) boton.focus();
  };
  caja.onblur = () => fin(true, false);
  // Sin preventDefault, la misma pulsación llegaría al botón, que acaba de recibir el foco, y lo abriría otra vez.
  caja.onkeydown = ev => { if (ev.key !== "Enter" && ev.key !== "Escape") return; ev.preventDefault(); fin(ev.key === "Enter", true); };
}

/* Crea o quita tarjetas según los elementos marcados en el inventario. */
function pintaTarjetas() {
  const visibles = est.elementos.filter(e => !est.ocultos.has(e.codigo));
  const clave = visibles.map(e => e.codigo).join();
  if (clave !== est.claveTarjetas) {
    est.claveTarjetas = clave;
    const nuevas = new Map();
    for (const e of visibles) nuevas.set(e.codigo, est.cartas.get(e.codigo) || creaTarjeta(e));
    est.cartas = nuevas;
    $("tarjetas").replaceChildren(...[...nuevas.values()].map(c => c.raiz));
    actualizaTarjetas();
  }
  // Con actuadores conectados, la sección se queda: contiene el botón de parada.
  $("s3").hidden = !visibles.length && !actuadores().length;
  $("sinTarjetas").hidden = visibles.length > 0;
  pintaParada(); pintaBarraSimulador();
}
function actualizaTarjetas() {
  if ($("c3").hidden) return;
  for (const carta of est.cartas.values()) dibuja(carta);
}

function dibuja(carta) {
  const {e} = carta, t = ajustes(e.codigo), v = est.valores[e.codigo];
  if (est.registros.length) escribeValor(carta.valor, e, v); else carta.valor.textContent = "…";
  ({icono: e.tipo === "A" ? vistaActuador : vistaIcono, medidor: vistaMedidor, grafica: vistaGrafica, historial: vistaHistorial})[t.vista](carta, v);
  pintaPieTarjeta(carta); carta.pintaSim?.();
  if (e.tipo === "A") { pintaMando(carta); return; }
  const activas = t.alertas.filter(a => compara(v, a.op, a.valor, a.valor2)), firma = JSON.stringify(activas);
  if (firma === carta.avisos) return;   // solo se toca si cambia
  carta.avisos = firma;
  carta.alertas.replaceChildren(...(activas.length ? activas.map(a => {
    const p = document.createElement("p");
    p.className = "tono-" + DE_ALERTA[a.icono][1];
    p.innerHTML = icono(a.icono) + "<span></span>";
    p.lastChild.textContent = a.texto || DE_ALERTA[a.icono][0];
    return p;
  }) : [Object.assign(document.createElement("p"), {className: "nada", textContent: "Ninguna alerta activa"})]));
}
/* Encima del valor: si es actual, de cuándo es o si hay un cambio en camino. */
function pintaPieTarjeta({e, raiz}) {
  const c = e.codigo, hace = t => `hace ${duracion(Math.max(1, (Date.now() - t) / 1000))}`, v = est.valores[c];
  const callado = est.fase === "conectado" && e.tipo === "S" && v === "" && est.conDato[c];
  const texto = Object.hasOwn(est.pendientes, c) || Object.hasOwn(est.enVuelo, c) ? "Valor actual · enviando un cambio"
    : callado ? `El último dato llegó ${hace(est.conDato[c])}` : est.antiguo && est.registros.length ? `Dato de ${hace(est.leido)}` : "Valor actual";
  const s = raiz.querySelector(".t-pie span");
  if (s.textContent !== texto) s.textContent = texto;
}
const vacia = (carta, texto) => { carta.vista.innerHTML = '<div class="vacia"></div>'; carta.vista.firstChild.textContent = texto; };
const fija = (carta, clase, html) => { if (!carta.vista.firstElementChild?.classList.contains(clase)) carta.vista.innerHTML = html; };
const corto = n => n.toLocaleString("es-ES", {maximumFractionDigits: Math.abs(n) < 10 ? 2 : 1});
const parte = (e, v) => { const [a, b] = escalaDe(e), n = numero(v); return n === null ? null : Math.min(1, Math.max(0, (n - a) / (b - a))); };

/* Digital: se enciende. Analógico: se llena según la escala, de abajo arriba o de izquierda a derecha. */
const HORIZONTALES = ["ACEX", "JOYX", "DESL", "DESV"];
const TINTES = {blanco: "#ffffff", rojo: "#d92d20", naranja: "#f07c12", amarillo: "#f2c200", verde: "#23994b", cian: "#16b1c4", azul: "#1f63d6", morado: "#8a3fd1", violeta: "#8a3fd1", rosa: "#e85a9b", negro: "#111111", white: "#ffffff", red: "#d92d20", yellow: "#f2c200", green: "#23994b", cyan: "#16b1c4", blue: "#1f63d6", purple: "#8a3fd1", black: "#111111"};
function vistaIcono(carta, v) {
  const {e} = carta, tinte = e.clase === "o" ? TINTES[String(v).toLowerCase()] : null;
  if (e.clase === "o") {
    fija(carta, "tinte", '<svg class="tinte" viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" stroke="var(--c-suave)" stroke-width="1.5"/></svg>');
    carta.vista.querySelector("circle").setAttribute("fill", tinte || "none");
    return;
  }
  const dib = icono(DE_SENSOR[e.abr] || "dato");
  fija(carta, "dibujo", `<div class="dibujo"><div class="apagado">${dib}</div><div class="lleno">${dib}</div></div>${e.clase === "n" ? '<div class="t-escala"><span></span><span></span></div>' : ""}`);
  const p = e.clase === "n" ? parte(e, v) ?? 0 : v === undefined || v === "" || (e.clase === "d" && v !== "1") ? 0 : 1;
  // El dibujo no llega al borde de su cuadro: el llenado va del 8 % al 92 %.
  const falta = p === 0 ? 100 : p === 1 ? 0 : 92 - 84 * p;
  const lleno = carta.vista.querySelector(".lleno");
  lleno.style.cssText = `position:absolute;inset:0;clip-path:inset(${HORIZONTALES.includes(e.abr) ? `0 ${falta}% 0 0` : `${falta}% 0 0 0`})`;
  if (e.clase === "n") { const s = carta.vista.querySelectorAll(".t-escala span"), [a, b] = escalaDe(e); s[0].textContent = `Mín. ${corto(a)}`; s[1].textContent = `Máx. ${corto(b)}`; }
}

const punto = (cx, cy, r, g) => [cx + r * Math.sin(g * Math.PI / 180), cy - r * Math.cos(g * Math.PI / 180)].map(x => x.toFixed(1)).join(" ");
const esAngulo = e => !calibraDe(e) && e.unidad === "°" && ["CABE", "ALAB", "GUIN", "BRUJ"].includes(e.abr);
function vistaMedidor(carta, v) {
  const {e} = carta, n = numero(v);
  if (esAngulo(e)) {
    const r = e.abr === "BRUJ" ? ["N", "E", "S", "O"] : ["0", "90", "180", "−90"];
    carta.vista.innerHTML = `<svg viewBox="0 0 300 150" aria-hidden="true"><circle cx="150" cy="75" r="52" fill="currentColor" fill-opacity=".1" stroke="currentColor" stroke-opacity=".35" stroke-width="2"/>
<text x="150" y="16" text-anchor="middle">${r[0]}</text><text x="210" y="79">${r[1]}</text><text x="150" y="142" text-anchor="middle">${r[2]}</text><text x="90" y="79" text-anchor="end">${r[3]}</text>
${n === null ? "" : `<g transform="rotate(${n} 150 75)"><path d="M150 30 159 78h-18z" fill="currentColor"/><path d="M150 116 141 78h18z" fill="currentColor" fill-opacity=".3"/></g><circle class="punto" cx="150" cy="75" r="5"/>`}</svg>`;
    return;
  }
  const [a, b] = escalaDe(e), p = parte(e, v), g = p === null ? -90 : -90 + 180 * p;
  const cero = -90 + 180 * (a < 0 && b > 0 ? -a / (b - a) : 0), [ini, fin] = g < cero ? [g, cero] : [cero, g];   // el arco parte de cero
  carta.vista.innerHTML = `<svg viewBox="0 0 300 150" aria-hidden="true"><path d="M${punto(150, 124, 84, -90)}A84 84 0 0 1 ${punto(150, 124, 84, 90)}" fill="none" stroke="currentColor" stroke-opacity=".2" stroke-width="18"/>
${p !== null && fin - ini > .5 ? `<path d="M${punto(150, 124, 84, ini)}A84 84 0 0 1 ${punto(150, 124, 84, fin)}" fill="none" stroke="currentColor" stroke-width="18"/>` : ""}
${p === null ? "" : `<g transform="rotate(${g.toFixed(1)} 150 124)"><path d="M150 56 155 124h-10z" fill="var(--c-tinta)"/></g><circle cx="150" cy="124" r="8" fill="var(--c-tinta)"/>`}
<text x="66" y="146" text-anchor="middle">${corto(a)}</text><text x="150" y="20" text-anchor="middle">${corto((a + b) / 2)}</text><text x="234" y="146" text-anchor="middle">${corto(b)}</text></svg>`;
}

const hora = t => new Date(t).toLocaleTimeString("es-ES", $("muestreo").value === "0.5" ? {hour: "numeric", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 1} : undefined);
/* Con muchos registros se dibujan el mínimo y el máximo de cada tramo: no se pierde ningún pico. */
function resume(pts, max = 220) {
  if (pts.length <= max) return pts;
  const paso = Math.ceil(pts.length / (max / 2)), r = [];
  for (let i = 0; i < pts.length; i += paso) {
    const tramo = pts.slice(i, i + paso), con = tramo.filter(p => p.y !== null);
    if (!con.length) { r.push(tramo[0]); continue; }
    const lo = con.reduce((a, p) => p.y < a.y ? p : a), hi = con.reduce((a, p) => p.y > a.y ? p : a);
    // Un corte dentro del tramo también se conserva.
    const hueco = tramo.find(p => p.y === null), elegidos = [...new Set([lo, hi, ...(hueco ? [hueco] : [])])];
    r.push(...elegidos.sort((a, b) => a.t - b.t));
  }
  if (r.at(-1) !== pts.at(-1)) r.push(pts.at(-1));
  return r;
}
function marcas(lo, hi) {
  const bruto = (hi - lo) / 3, base = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 5, 10].find(m => m * base >= bruto) * base;
  const a = Math.floor(lo / paso + 1e-9), b = Math.ceil(hi / paso - 1e-9);
  return Array.from({length: b - a + 1}, (_, i) => +((a + i) * paso).toPrecision(10));
}
function vistaGrafica(carta) {
  const {e} = carta, dig = e.clase === "d";
  const pts = est.registros.map(r => ({t: r.t, y: numero(calibrado(e, r.v[e.codigo]))})), con = pts.filter(p => p.y !== null);
  if (con.length < 2) { carta.puntos = []; vacia(carta, "La gráfica empieza con la segunda lectura"); return; }
  const W = Math.max(220, carta.vista.clientWidth || 290), H = 150, ab = 128, ar = 10;
  let lo = Infinity, hi = -Infinity;
  for (const p of con) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }
  // Un margen mínimo evita que el ruido parezca un gran cambio.
  const minimo = e.min === null ? 1 : (e.max - e.min) * .04 * (calibraDe(e) ? Math.abs(pendiente(calibraDe(e))) : 1), falta = minimo - (hi - lo);
  if (falta > 0) { lo -= falta / 2; hi += falta / 2; }
  const ys = dig ? [0, 1] : marcas(lo, hi), y0 = ys[0], y1 = ys.at(-1);
  const rot = ys.map(y => dig ? (y ? "Sí" : "No") : y.toLocaleString("es-ES", {maximumFractionDigits: 3}));
  const iz = Math.max(...rot.map(r => r.length)) * 6.5 + 9, de = W - 8;
  const t0 = pts[0].t, t1 = pts.at(-1).t, X = t => iz + (t - t0) / (t1 - t0 || 1) * (de - iz), Y = y => ab - (y - y0) / (y1 - y0) * (ab - ar);
  let d = "", corte = true, previo = null;
  for (const p of resume(pts, dig ? Infinity : 220)) {
    if (p.y === null) { corte = true; continue; }
    const x = X(p.t).toFixed(1), y = Y(p.y).toFixed(1);
    if (dig && !corte && previo === p.y && p.t !== t1) continue;
    d += corte ? `M${x} ${y}h0` : dig ? `H${x}V${y}` : `L${x} ${y}`;
    corte = false; previo = p.y;
  }
  const umbrales = dig ? [] : [...new Set(ajustes(e.codigo).alertas.flatMap(a => [numero(a.valor), numero(a.valor2)]))].filter(u => u !== null && u >= y0 && u <= y1);
  const u = con.at(-1);
  carta.puntos = con.map(p => ({...p, x: X(p.t), alto: Y(p.y)}));
  const antes = carta.vista.querySelector(".grafica"), foco = antes && antes === document.activeElement;
  carta.vista.innerHTML = `<svg class="grafica" viewBox="0 0 ${W} ${H}" tabindex="0" role="img">
${ys.map((y, i) => `<path class="rejilla" d="M${iz} ${Y(y)}H${de}"/><text x="${iz - 6}" y="${Y(y) + 4}" text-anchor="end">${rot[i]}</text>`).join("")}
${umbrales.map(x => `<path class="umbral" d="M${iz} ${Y(x)}H${de}"/>`).join("")}
<text x="${iz}" y="147">${hora(t0)}</text><text x="${de}" y="147" text-anchor="end">${hora(t1)}</text>
<path class="linea" d="${d}"/><circle class="punto" cx="${X(u.t)}" cy="${Y(u.y)}" r="5"/>${umbrales.map(x => `<text x="${de}" y="${Y(x) < 24 ? Y(x) + 13 : Y(x) - 5}" text-anchor="end" class="halo">alerta: ${corto(x)}</text>`).join("")}<g class="lupa"></g></svg><div class="globo" hidden></div>`;
  const svg = carta.vista.firstElementChild;
  svg.setAttribute("aria-label", `Gráfica de ${nombreDe(e)}. Usa las flechas izquierda y derecha para recorrer los valores.`);
  svg.onpointermove = ev => { const r = svg.getBoundingClientRect(); carta.raton = (ev.clientX - r.left) / r.width * W; lupa(carta); };
  svg.onpointerleave = () => { carta.raton = null; lupa(carta); };
  svg.onkeydown = ev => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    const i = carta.raton === null ? carta.puntos.length - 1 : cercano(carta) + (ev.key === "ArrowLeft" ? -1 : 1);
    carta.raton = carta.puntos[Math.min(carta.puntos.length - 1, Math.max(0, i))].x; lupa(carta);
  };
  if (foco) svg.focus({preventScroll: true});
  svg.onblur = () => { if (svg.isConnected) { carta.raton = null; lupa(carta); } };
  lupa(carta);
}
const cercano = c => c.puntos.reduce((m, p, i) => Math.abs(p.x - c.raton) < Math.abs(c.puntos[m].x - c.raton) ? i : m, 0);
function lupa(carta) {
  const g = carta.vista.querySelector(".lupa"), globo = carta.vista.querySelector(".globo");
  if (!g) return;
  globo.hidden = carta.raton === null;
  if (carta.raton === null) { g.innerHTML = ""; return; }
  const p = carta.puntos[cercano(carta)], ancho = carta.vista.clientWidth;
  g.innerHTML = `<path class="cruz" d="M${p.x} 10V128"/><circle class="punto" cx="${p.x}" cy="${p.alto}" r="5"/>`;
  const b = document.createElement("b"); escribeValor(b, carta.e, String(p.y));
  globo.replaceChildren(b, hora(p.t));
  globo.style.left = Math.min(ancho - globo.offsetWidth, Math.max(0, p.x < ancho / 2 ? p.x + 10 : p.x - globo.offsetWidth - 10)) + "px";
}

function vistaHistorial(carta) {
  if (!est.registros.length) { vacia(carta, "Todavía no hay lecturas"); return; }
  fija(carta, "t-hist", '<div class="t-hist" tabindex="0" role="region" aria-label="Últimos valores"><table><tbody></tbody></table></div>');
  carta.vista.querySelector("tbody").replaceChildren(...est.registros.slice(-50).reverse().map(r => {
    const tr = document.createElement("tr"), a = tr.insertCell(), b = tr.insertCell();
    a.textContent = hora(r.t);
    if (r.nota) b.textContent = "corte"; else escribeValor(b, carta.e, calibrado(carta.e, r.v[carta.e.codigo]));
    return tr;
  }));
}

/* Ventana del color de fondo: se aplica al momento. */
function abreColor(carta) {
  const v = $("ventana"), t = ajustes(carta.e.codigo);
  v.innerHTML = `<h2 id="tv">Color de fondo</h2><p class="ayuda"></p><div class="colores">${Object.entries(COLORES).map(([n, c]) => `<button type="button" data-color="${c}" aria-pressed="${c === t.color}">${n}</button>`).join("")}</div>
<label>Otro color<input type="color" id="otroColor" value="${t.color}"></label><div class="botones"><button type="button" class="principal" data-cierra>Listo</button></div>`;
  v.querySelector(".ayuda").textContent = nombreDe(carta.e);
  const pon = c => { t.color = c; aplicaColor(carta.raiz, c); for (const b of v.querySelectorAll("[data-color]")) b.setAttribute("aria-pressed", String(b.dataset.color === c)); guarda(); };
  for (const b of v.querySelectorAll("[data-color]")) { b.style.background = b.dataset.color; if (b.dataset.color === COLORES.Noche) b.style.color = "#fff"; b.onclick = () => { pon(b.dataset.color); $("otroColor").value = b.dataset.color; }; }
  $("otroColor").oninput = ev => pon(ev.target.value);
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

/* Ventana de alertas: se guarda solo si todo es correcto. */
function abreAlertas(carta) {
  const {e} = carta, t = ajustes(e.codigo), v = $("ventana");
  v.innerHTML = `<form novalidate><h2 id="tv">Alertas</h2><p class="ayuda"></p><div id="reglas"></div><button type="button" id="otraAlerta" class="quitar">Añadir alerta</button>${listaDe(e).length ? `<datalist id="l-alerta">${listaDe(e).map(x => `<option value="${x}">`).join("")}</datalist>` : ""}
${e.clase === "n" ? '<fieldset><legend>Escala del icono y del medidor</legend><div class="regla" style="grid-template-columns:1fr 1fr"><label>Mínimo<input id="escMin" inputmode="decimal" autocomplete="off"></label><label>Máximo<input id="escMax" inputmode="decimal" autocomplete="off"></label></div></fieldset>' : ""}
<p class="error" role="alert" hidden></p><div class="botones"><button class="principal">Guardar</button><button type="button" data-cierra>Cancelar</button></div></form>`;
  v.querySelector(".ayuda").textContent = `${nombreDe(e)}. Se muestran todas las alertas que se cumplan, hasta ${MAX_ALERTAS}.`;
  const reglas = $("reglas"), otra = $("otraAlerta");
  const renumera = () => {
    [...reglas.children].forEach((f, i) => { f.querySelector("legend").textContent = `Alerta ${i + 1}`; });
    otra.hidden = reglas.children.length >= MAX_ALERTAS;
  };
  let serie = 0;
  const pon = a => {
    const f = document.createElement("fieldset"), grupo = "ico" + serie++;
    f.innerHTML = `<legend></legend><div class="regla"><label>Si el valor es<select class="op">${operadoresDe(e).map(o => `<option value="${o}">${OPERADORES[o]}</option>`).join("")}</select></label>
<label>${unidadDe(e) ? `Valor (${unidadDe(e)})` : "Valor"}${e.clase === "d" ? `<select class="val"><option value="1">${palabra(e, "1")}</option><option value="0">${palabra(e, "0")}</option></select>` : `<input class="val" autocomplete="off" maxlength="30"${e.clase === "n" ? ' inputmode="decimal"' : listaDe(e).length ? ' list="l-alerta"' : ""}>`}</label>
${e.clase === "n" ? '<label class="ancha hasta" hidden>Y este otro valor<input class="val2" autocomplete="off" maxlength="30" inputmode="decimal"></label><p class="ayuda ancha igual" hidden></p>' : ""}
<div class="ancha" role="group" aria-label="Icono"><span class="rotulo">Mostrar este icono</span><div class="iconos">${Object.entries(DE_ALERTA).map(([k, [n, tono]]) => `<label class="tono-${tono}" title="${n}"><input type="radio" name="${grupo}" value="${k}" aria-label="${n}">${icono(k)}</label>`).join("")}</div></div>
<label class="ancha">Con este mensaje<input class="txt" maxlength="60" autocomplete="off" placeholder="Por ejemplo: Hace mucho calor"></label></div><button type="button" class="quitar">Quitar alerta</button>`;
    if (a.op) f.querySelector(".op").value = a.op;
    if (a.valor !== undefined) f.querySelector(".val").value = e.clase === "n" ? a.valor.replace(".", ",") : a.valor;
    f.querySelector(".txt").value = a.texto || "";
    if (e.clase === "n") {
      if (a.valor2 !== undefined) f.querySelector(".val2").value = a.valor2.replace(".", ",");
      const op = f.querySelector(".op"), cambia = () => { f.querySelector(".hasta").hidden = !INTERVALOS.includes(op.value); f.querySelector(".igual").textContent = AVISO_IGUAL; f.querySelector(".igual").hidden = op.value !== "==" || !daDecimales(e); };
      op.onchange = cambia; cambia();
    }
    f.querySelector(`[value="${a.icono || "aviso"}"]`).checked = true;
    f.querySelector(".quitar").onclick = () => { f.remove(); renumera(); otra.focus(); };
    reglas.append(f); renumera();
    return f;
  };
  (t.alertas.length ? t.alertas : [{}]).forEach(pon);
  otra.onclick = () => pon({}).querySelector("select").focus();
  if (e.clase === "n") { const [a, b] = escalaDe(e); $("escMin").value = String(a).replace(".", ","); $("escMax").value = String(b).replace(".", ","); }
  const falla = (texto, campo) => { const p = v.querySelector(".error"); p.textContent = texto; p.hidden = false; campo.focus(); };
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    const alertas = [];
    for (const [i, f] of [...reglas.children].entries()) {
      const campo = f.querySelector(".val"), valor = campo.value.trim(), texto = f.querySelector(".txt").value.trim();
      // Una única alerta sin rellenar equivale a no poner ninguna.
      if (!valor && !texto && reglas.children.length === 1) continue;
      if (!valor) return falla(`Escribe el valor de la alerta ${i + 1}, o quítala.`, campo);
      if (e.clase === "n" && numero(valor) === null) return falla(`El valor de la alerta ${i + 1} tiene que ser un número.`, campo);
      const op = f.querySelector(".op").value, dos = INTERVALOS.includes(op) ? {valor2: String(numero(f.querySelector(".val2").value))} : {};
      if (dos.valor2 && !intervaloVale({valor, ...dos})) return falla(`En la alerta ${i + 1}, el segundo valor tiene que ser un número mayor que el primero.`, f.querySelector(".val2"));
      alertas.push({op, valor: e.clase === "n" ? String(numero(valor)) : valor, ...dos, icono: f.querySelector(":checked[type=radio]").value, texto});
    }
    if (e.clase === "n") {
      const a = numero($("escMin").value), b = numero($("escMax").value);
      if (a === null || b === null || a >= b) return falla("En la escala, el mínimo tiene que ser un número menor que el máximo.", $("escMin"));
      const [x, y] = escalaDe(e);
      if (a !== x || b !== y) t.escala = [a, b];
    }
    t.alertas = alertas; carta.avisos = null;
    rotula(carta); dibuja(carta); guarda(); v.close();
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

/* Ventana de calibración: dos lecturas conocidas y la unidad. */
function abreCalibra(carta) {
  const {e} = carta, t = ajustes(e.codigo), v = $("ventana"), k = t.calibra, coma = n => String(n).replace(".", ",");
  const par = (i, a, b) => `<fieldset><legend>Punto ${i + 1}</legend><div class="regla"><label>Cuando la placa da<input class="lee" inputmode="decimal" autocomplete="off" placeholder="${a}"></label><label>el valor es<input class="es" inputmode="decimal" autocomplete="off" placeholder="${b}"></label></div><button type="button" class="quitar usa">Usar la lectura de ahora</button></fieldset>`;
  v.innerHTML = `<form novalidate><h2 id="tv">Calibrar</h2><p class="ayuda"></p><p class="ayuda" id="lectura"></p>${par(0, "Por ejemplo: 200", "0")}${par(1, "Por ejemplo: 800", "100")}
<label style="margin-top:14px">Unidad<input id="unidad" maxlength="10" autocomplete="off" placeholder="Por ejemplo: %"></label>
<p class="error" role="alert" hidden></p><div class="botones"><button class="principal">Guardar</button>${k ? '<button type="button" id="sinCalibrar">Quitar la calibración</button>' : ""}<button type="button" data-cierra>Cancelar</button></div></form>`;
  v.querySelector(".ayuda").textContent = `${nombreDe(e)}. Con dos valores conocidos, la página calcula los demás en línea recta. Lo que midió la placa no se pierde.`;
  const lee = v.querySelectorAll(".lee"), es = v.querySelectorAll(".es"), ahora = () => est.crudos[e.codigo];
  // La lectura sigue cambiando con la ventana abierta.
  const pinta = () => { const n = numero(ahora()); $("lectura").textContent = n === null ? "Ahora la placa no da ningún dato." : `Ahora la placa da ${coma(n)}.`; for (const b of v.querySelectorAll(".usa")) b.disabled = n === null; };
  const reloj = setInterval(pinta, 500); v.addEventListener("close", () => clearInterval(reloj), {once: true}); pinta();
  if (k) k.puntos.forEach(([x, y], i) => { lee[i].value = coma(x); es[i].value = coma(y); });
  $("unidad").value = unidadDe(e);
  v.querySelectorAll(".usa").forEach((b, i) => { b.onclick = () => { lee[i].value = coma(numero(ahora())); es[i].focus(); }; });
  const aplica = async nueva => {
    if (JSON.stringify(nueva) === JSON.stringify(k)) { v.close(); return; }
    const mia = x => x?.tipo === "sensor" && x.sensor === e.codigo;
    const conReglas = Object.keys(est.tarjetas).filter(c => c[0] === e.codigo[0] && (est.tarjetas[c].reglas.some(r => r.sensor === e.codigo) || mia(est.tarjetas[c].si) || mia(est.tarjetas[c].no)));
    const donde = [...(t.alertas.length ? [`las alertas de «${nombreDe(e)}»`] : []), ...conReglas.map(c => `las reglas de «${nombreDe(describe(c))}»`)];
    // Solo cambia la unidad: los números siguen significando lo mismo.
    const mismos = JSON.stringify(nueva?.puntos) === JSON.stringify(k?.puntos);
    if (donde.length && !mismos && !await pregunta("Los valores escritos cambian de significado", [`Este sensor se usa en ${donde.join(", ")}. Los números que escribiste no se convierten: revísalos después.`, ...(conReglas.length ? ["Las reglas quedan en pausa hasta que pulses «Activar las reglas»."] : [])],
      [["si", nueva ? "Calibrar" : "Quitar la calibración", "principal"], ["", "Cancelar"]])) return;
    if (!mismos) { t.escala = null; if (conReglas.length && est.fase === "conectado" && actuadoresConReglas().length) est.parado = true; }
    if (nueva) t.calibra = nueva; else delete t.calibra;
    olvida(); calibraTodo(); carta.avisos = null; carta.raton = null;
    guarda(); rotula(carta); pintaValores(); pintaParada(); v.close();
  };
  if (k) $("sinCalibrar").onclick = () => aplica(undefined);
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    const falla = (texto, campo) => { const p = v.querySelector(".error"); p.textContent = texto; p.hidden = false; campo.focus(); }, campos = [lee[0], es[0], lee[1], es[1]];
    const malo = campos.find(c => numero(c.value) === null);
    if (malo) return falla("Escribe un número en las cuatro casillas.", malo);
    const [x1, y1, x2, y2] = campos.map(c => numero(c.value));
    if (x1 === x2) return falla("Las dos lecturas de la placa tienen que ser distintas.", lee[1]);
    if (y1 === y2) return falla("Los dos valores tienen que ser distintos.", es[1]);
    aplica({puntos: [[x1, y1], [x2, y2]], unidad: $("unidad").value.trim()});
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

