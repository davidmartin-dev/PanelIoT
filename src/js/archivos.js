/* =====================================================================
   8. ARCHIVOS: DATOS EN CSV Y CONTROL
   ===================================================================== */
const FORMATO_CONTROL = "panel-iot-escolar", MARCA_ORDEN = "\uFEFF";   // la marca hace que Excel lea bien las tildes
// Súbela solo si un panel anterior leería mal el archivo. leeControl() tiene que seguir abriendo las anteriores.
const VERSION_CONTROL = 1;
const dos = n => String(n).padStart(2, "0");

function descarga(nombre, contenido, tipo) {
  const url = URL.createObjectURL(new Blob([contenido], {type: tipo})), a = document.createElement("a");
  a.href = url; a.download = nombre;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
function nombreArchivo(que, extension) {
  const f = new Date(), placa = {A: "arduino", C: "cyberpi", M: "microbit"}[est.placa || $("placa").value];
  return `${que}-${placa}-${f.getFullYear()}-${dos(f.getMonth() + 1)}-${dos(f.getDate())}-${dos(f.getHours())}${dos(f.getMinutes())}.${extension}`;
}

/* Punto y coma y coma decimal: así lo abre bien un Excel en español. */
function celda(e, v) {
  if (v === undefined || v === "") return "";
  if ((e.clase === "n" || e.clase === "d") && numero(v) !== null) return String(numero(v)).replace(".", ",");
  // Sin la almohadilla, Excel convertiría un color como 001E10 en un número.
  if (e.clase === "c") return "#" + v;
  let t = String(v);
  if (/^[=+\-@\t\r]/.test(t) && numero(t) === null) t = "'" + t;   // que no se tome por una fórmula
  return /[;"\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
}
function creaCsv() {
  const visibles = est.elementos.filter(e => !est.ocultos.has(e.codigo)), columnas = visibles.length ? visibles : est.elementos;
  // Las décimas solo se escriben si hay más de una lectura por segundo.
  const decimas = est.registros.some((r, i) => i && r.t - est.registros[i - 1].t < 950);
  const fecha = t => { const f = new Date(t); return `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()} ${dos(f.getHours())}:${dos(f.getMinutes())}:${dos(f.getSeconds())}${decimas ? "," + Math.floor(f.getMilliseconds() / 100) : ""}`; };
  const filas = [["Fecha y hora", ...columnas.map(e => e.codigo)].join(";")];
  for (const r of est.registros) filas.push([fecha(r.t), ...columnas.map(e => celda(e, r.v[e.codigo]))].join(";"));
  return MARCA_ORDEN + filas.join("\r\n") + "\r\n";
}

function creaControl() {
  const placa = est.placa || $("placa").value, mia = c => c[0] === placa;
  const codigos = est.elementos.length ? est.elementos.map(e => e.codigo) : [];
  const elementos = Object.fromEntries([...new Set([...codigos, ...[...est.ocultos].filter(mia)])].map(c => [c, !est.ocultos.has(c)]));
  return {formato: FORMATO_CONTROL, version: VERSION_CONTROL, placa, creado: new Date().toISOString(), muestreo: +$("muestreo").value, registros: numRegistros(), elementos,
    tarjetas: Object.fromEntries(Object.entries(est.tarjetas).filter(([c]) => mia(c)))};
}

/* Todo se comprueba antes de cambiar nada: un archivo erróneo no estropea lo que hay. */
function leeControl(texto) {
  let d;
  try { d = JSON.parse(texto.replace(MARCA_ORDEN, "")); } catch (e) { throw new ErrorPanel("El archivo no se puede leer. Elige uno guardado con «Descargar control»."); }
  if (!d || d.formato !== FORMATO_CONTROL || !Object.hasOwn(NOMBRES, d.placa)) throw new ErrorPanel("Este archivo no es un control del panel. Elige uno guardado con «Descargar control».");
  if (d.version > VERSION_CONTROL) throw new ErrorPanel("Este control se guardó con una versión más nueva del panel.");
  const mios = o => Object.entries(o && typeof o === "object" ? o : {}).filter(([c]) => FORMATO.test(c) && c[0] === d.placa);
  return {placa: d.placa, muestreo: [...$("muestreo").options].some(o => +o.value === d.muestreo) ? String(d.muestreo) : null,
    registros: Number.isFinite(d.registros) ? Math.min(5000, Math.max(10, Math.round(d.registros))) : null,
    elementos: mios(d.elementos).map(([c, v]) => [c, v !== false]), tarjetas: mios(d.tarjetas).map(([c, t]) => [c, limpiaTarjeta(t)])};
}
function aplicaControl(d) {
  if (est.fase !== "desconectado" && d.placa !== est.placa) throw new ErrorPanel(`Este control es para ${NOMBRES[d.placa]} y ahora está conectado ${NOMBRES[est.placa]}.`);
  const otra = c => c[0] !== d.placa;
  est.tarjetas = {...Object.fromEntries(Object.entries(est.tarjetas).filter(([c]) => otra(c))), ...Object.fromEntries(d.tarjetas)};
  olvida(); est.pendientes = {};
  for (const [c, ver] of d.elementos) if (!ver) paraOculto(c);
  est.ocultos = new Set([...[...est.ocultos].filter(otra), ...d.elementos.filter(([, ver]) => !ver).map(([c]) => c)]);
  if (d.muestreo) $("muestreo").value = d.muestreo;
  if (d.registros) $("registros").value = d.registros;
  if (est.fase === "desconectado") {
    $("placa").value = d.placa; adapta();
    if (est.placa !== d.placa) { est.placa = d.placa; est.elementos = []; est.registros = []; est.cartas = new Map(); est.claveTarjetas = ""; $("s2").hidden = $("s3").hidden = true; }
  }
  recorta();
  if (est.elementos.length) { pintaInventario(); if (est.registros.length) pintaValores(); }
  bloquea(); guarda();
  const faltan = est.elementos.length ? d.elementos.filter(([c, ver]) => ver && !est.elementos.some(e => e.codigo === c)).map(([c]) => c) : [];
  mensaje(`Control cargado para ${NOMBRES[d.placa]}.` + (faltan.length ? ` La placa conectada no tiene: ${faltan.join(", ")}.` : est.elementos.length ? "" : " Se aplicará al conectar la placa."), faltan.length ? "aviso" : "");
}
function pintaArchivos() {
  $("bajarDatos").disabled = !est.registros.length;
  $("bajarControl").disabled = !est.elementos.length;
  $("cargarControl").disabled = est.fase === "conectando";
}

