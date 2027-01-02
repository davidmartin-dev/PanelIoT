/* =====================================================================
   4. PANTALLA
   ===================================================================== */
function pintaEstado(clase, texto) { $("estado").className = clase; $("estado").textContent = texto; }
function mensaje(texto, clase = "") { $("mensaje").className = clase; $("mensaje").textContent = texto; $("mensaje").hidden = !texto;
  // Un error no debe quedar escondido en un panel plegado.
  if (clase === "mal") pliega(document.querySelector("[aria-controls=c1]"), true);
}

function bloquea() {
  const libre = est.fase === "desconectado", foco = document.activeElement;
  for (const id of ["placa", "modo", "ip", "clave", "kit", "escenario", "buscar", "prefijo", "mira"]) $(id).disabled = !libre;
  $("conectar").disabled = !libre; $("desconectar").disabled = libre;
  // El botón que se acaba de pulsar se desactiva: con el teclado, el foco pasa al otro.
  if (foco === $("conectar") && foco.disabled) $("desconectar").focus();
  if (foco === $("desconectar") && foco.disabled) $("conectar").focus();
  $("todosPuertos").hidden = true;
  if (libre) adapta();
  pintaParada(); pintaBarraSimulador(); pintaArchivos(); pintaCapacidad(); pintaAntiguos(); actualizaTarjetas();
}

function adapta() {
  const placa = $("placa").value;
  const red = $("modo").querySelector("[value=red]"), usb = $("modo").querySelector("[value=usb]"), ble = $("modo").querySelector("[value=ble]");
  red.disabled = placa === "M";
  usb.disabled = !("serial" in navigator);
  usb.textContent = usb.disabled ? "USB (no disponible en este navegador)" : "USB";
  ble.disabled = !navigator.bluetooth;
  ble.textContent = ble.disabled ? "Bluetooth (no disponible en este navegador)" : "Bluetooth";
  if ($("modo").selectedOptions[0].disabled) $("modo").value = placa !== "M" ? "red" : !usb.disabled ? "usb" : !ble.disabled ? "ble" : "sim";
  const modo = $("modo").value;
  document.querySelectorAll("[data-solo]").forEach(e => {
    e.hidden = !{red: modo === "red", clave: modo === "red" || modo === "ble" && placa === "A", sim: modo === "sim", real: modo !== "sim" && modo !== "csv", hoja: placa !== "M", placa: modo !== "csv", muestreo: modo !== "csv", kit: modo === "sim" && placa === "C" && !$("escenario").value}[e.dataset.solo];
  });
}

function pintaInventario() {
  const cuerpo = $("lista");
  cuerpo.textContent = "";
  est.filas = new Map();
  for (const e of est.elementos) {
    const tr = document.createElement("tr");
    tr.dataset.c = e.codigo; tr.dataset.t = e.tipo;
    tr.innerHTML = `<td class="cod"><code></code></td><td class="t"><span class="tipo ${e.tipo}">${e.tipo === "S" ? "Sensor" : "Actuador"}</span></td><td class="nombre"></td><td class="valor">…</td><td class="ver"><label><span class="oculto"></span><input type="checkbox"></label></td>`;
    tr.querySelector("code").textContent = e.codigo;
    tr.querySelector(".nombre").textContent = nombreBase(e);
    if (e.raro) { const d = document.createElement("div"); d.className = "raro"; d.textContent = e.raro; tr.querySelector(".nombre").append(d); }
    tr.querySelector(".oculto").textContent = `Mostrar ${nombreBase(e)}`;
    tr.querySelector("input").checked = !est.ocultos.has(e.codigo);
    cuerpo.append(tr);
    est.filas.set(e.codigo, tr);
  }
  $("s2").hidden = false;
  est.cartas = new Map(); est.claveTarjetas = null;
  ordena();
  filtra(); pintaPie();
}

const PULSABLES = ["PULS", "BOTA", "BOTB", "JARR", "JABA", "JIZQ", "JDER", "JCEN", "JOYB", "LOGO", "TACT", "FCAR"];
const palabra = (e, v) => (e.tipo === "A" ? ["encendido", "apagado"] : PULSABLES.includes(e.abr) ? ["pulsado", "sin pulsar"] : ["detectado", "no detectado"])[v === "1" ? 0 : 1];
const esColor = (e, v) => e.clase === "c" && /^[0-9a-f]{6}$/i.test(v);
const comoTexto = (e, v) => v === undefined || v === "" ? (e.tipo === "A" && v === "" ? "vacío" : "sin dato") : e.clase === "d" ? `${v} · ${palabra(e, v)}` : esColor(e, v) ? "#" + v.toUpperCase()
  : e.clase === "n" && isFinite(v) ? (+v).toLocaleString("es-ES", {maximumFractionDigits: 2}) + (unidadDe(e) ? " " + unidadDe(e) : "") : v;
function escribeValor(td, e, v) {
  td.textContent = comoTexto(e, v);
  if (esColor(e, v)) { const m = document.createElement("span"); m.className = "muestra"; m.style.background = "#" + v; td.prepend(m); }
}

function pintaValores() {
  for (const e of est.elementos) { const tr = est.filas.get(e.codigo); if (tr) escribeValor(tr.querySelector(".valor"), e, est.valores[e.codigo]); }
  pintaPie(); pintaArchivos(); pintaAntiguos(); actualizaTarjetas();
}
function pintaPie() {
  const n = est.elementos.filter(e => !est.ocultos.has(e.codigo)).length;
  pintaTarjetas(); pintaCapacidad();
  const r = est.registros.findLast(r => !r.nota);
  $("pie").textContent = `Se mostrarán ${n} de ${est.elementos.length} elementos. Registros guardados: ${lecturas()} de ${numRegistros()}.` + (r ? ` Última lectura: ${new Date(r.t).toLocaleTimeString("es-ES")}.` : "");
}
const duracion = s => s < 120 ? `${Math.round(s)} ${Math.round(s) === 1 ? "segundo" : "segundos"}` : s < 7200 ? `${Math.round(s / 60)} minutos` : `${(s / 3600).toLocaleString("es-ES", {maximumFractionDigits: 1})} horas`;
/* Cuánto tiempo cabe en el registro, y un aviso antes de que se borren las primeras medidas. */
function pintaCapacidad() {
  const max = numRegistros(), n = est.registros.length;
  $("duracion").textContent = `Con este muestreo, unos ${duracion(max * $("muestreo").value)}`;
  const p = $("lleno"), ahora = est.fase === "conectado" && n >= max * .9;
  const texto = !ahora ? "" : n >= max ? "El registro está lleno: cada medida nueva borra la más antigua. Descarga los datos o aumenta los registros que se guardan." : "El registro está casi lleno. Descarga los datos o aumenta los registros que se guardan.";
  if (p.textContent !== texto) p.textContent = texto;
  p.hidden = !texto;
}
/* Con dos fallos seguidos, o si pasan tres veces el muestreo, lo que se ve ya no es actual. */
function pintaAntiguos() {
  const viejo = est.fase === "conectado" && (est.fallos >= 2 || Date.now() - est.leido > Math.max(3000, 3 * periodo()));
  $("tarjetas").classList.toggle("antiguo", viejo);
  est.antiguo = viejo;
  for (const carta of est.cartas.values()) pintaPieTarjeta(carta);
}
/* Ordena moviendo las filas que ya existen. Los elementos sin dato van siempre al final. */
function ordena() {
  const {campo, sentido} = est.orden;
  const lista = [...est.elementos];
  if (campo) {
    const dato = {codigo: e => e.codigo, tipo: e => e.tipo === "S" ? "Sensor" : "Actuador", nombre: nombreBase,
      ver: e => est.ocultos.has(e.codigo) ? 1 : 0,
      valor: e => { const v = est.valores[e.codigo]; return v === undefined || v === "" ? null : e.clase !== "c" && isFinite(v) ? +v : v; }}[campo];
    lista.sort((a, b) => {
      const x = dato(a), y = dato(b);
      if (x === null || y === null) return (x === null) - (y === null);
      const r = typeof x === "number" && typeof y === "number" ? x - y : typeof x === "number" ? -1 : typeof y === "number" ? 1 : x.localeCompare(y, "es", {numeric: true});
      return r * sentido;
    });
  }
  $("lista").append(...lista.map(e => est.filas.get(e.codigo)));
  for (const b of document.querySelectorAll("[data-orden]"))
    b.parentElement.setAttribute("aria-sort", b.dataset.orden !== campo ? "none" : sentido === 1 ? "ascending" : "descending");
}

function pliega(boton, abrir) {
  boton.setAttribute("aria-expanded", String(abrir));
  boton.firstElementChild.textContent = abrir ? "Ocultar" : "Mostrar";
  $(boton.getAttribute("aria-controls")).hidden = !abrir;
}

function filtra() {
  for (const tr of $("lista").children) tr.hidden = !!est.filtro && tr.dataset.t !== est.filtro;
  for (const b of $("filtros").children) b.setAttribute("aria-pressed", String(b.dataset.f === est.filtro));
}
function marca(mostrar) {
  for (const tr of $("lista").children) {
    if (tr.hidden) continue;
    if (!mostrar) paraOculto(tr.dataset.c);
    tr.querySelector("input").checked = mostrar;
    mostrar ? est.ocultos.delete(tr.dataset.c) : est.ocultos.add(tr.dataset.c);
  }
  pintaPie(); guarda();
}

/* Pregunta en una ventana. Devuelve la clave del botón elegido, o "" si se cierra. */
async function pregunta(titulo, parrafos, botones) {
  const v = $("ventana");
  if (v.open) await new Promise(r => { v.addEventListener("close", r, {once: true}); v.close(); });
  v.innerHTML = `<h2 id="tv" tabindex="-1"></h2><div class="parrafos"></div><div class="botones"></div>`;
  $("tv").textContent = titulo;
  for (const x of parrafos) v.querySelector(".parrafos").append(Object.assign(document.createElement("p"), {textContent: x}));
  return new Promise(r => {
    let que = "";
    for (const [clave, texto, clase = ""] of botones) {
      const b = Object.assign(document.createElement("button"), {type: "button", textContent: texto, className: clase});
      b.dataset.que = clave; b.onclick = () => { que = clave; v.close(); };
      v.querySelector(".botones").append(b);
    }
    v.addEventListener("close", () => r(que), {once: true});
    v.showModal(); $("tv").focus();
  });
}

/* El nivel básico es como la 1.1. El avanzado añade calibración, histéresis, tiempos y cambios.
   Lo avanzado que ya se esté usando se ve en los dos. */
const avanzado = () => $("nivel").value === "avanzado";

/* Los ajustes se recuerdan en este navegador. La clave no se guarda. */
const ALMACEN = "panel-iot-escolar";
function guarda() {
  const d = {version: 2, tarjetas: est.tarjetas, ocultos: [...est.ocultos], puestos: est.puestos, comparar: est.comparar, plegados: [...document.querySelectorAll(".plegar[aria-expanded=false]")].map(b => b.getAttribute("aria-controls"))};
  for (const id of ["placa", "modo", "ip", "kit", "escenario", "muestreo", "registros", "prefijo", "nivel", "intervalo"]) d[id] = $(id).value;
  try { localStorage.setItem(ALMACEN, JSON.stringify(d)); } catch (e) {}
}
function recupera() {
  let d;
  try { d = JSON.parse(localStorage.getItem(ALMACEN)); } catch (e) {}
  if (!d || typeof d !== "object") return;
  // Hasta la 1.0.1 se partía de 100 registros, que son pocos. Quien no lo cambió pasa a los de ahora.
  if (!d.version && d.registros === "100") delete d.registros;
  for (const id of ["placa", "modo", "ip", "kit", "escenario", "muestreo", "registros", "prefijo", "nivel", "intervalo"]) if (typeof d[id] === "string" && d[id]) {
    const antes = $(id).value; $(id).value = d[id];
    if (!$(id).value) $(id).value = antes;
  }
  if (Array.isArray(d.plegados)) for (const b of document.querySelectorAll(".plegar")) if (d.plegados.includes(b.getAttribute("aria-controls"))) pliega(b, false);
  if (d.tarjetas && typeof d.tarjetas === "object") for (const [c, t] of Object.entries(d.tarjetas)) if (FORMATO.test(c)) est.tarjetas[c] = limpiaTarjeta(t);
  est.puestos = limpiaPuestos(d.puestos);
  est.comparar = limpiaComparar(d.comparar);
  if (Array.isArray(d.ocultos)) est.ocultos = new Set(d.ocultos.filter(c => FORMATO.test(c)));
}

