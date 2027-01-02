/* =====================================================================
   8. ARCHIVOS: DATOS EN CSV Y CONTROL
   ===================================================================== */
const FORMATO_CONTROL = "panel-iot-escolar", MARCA_ORDEN = "\uFEFF";   // la marca hace que Excel lea bien las tildes
// Súbela solo si un panel anterior leería mal el archivo. leeControl() tiene que seguir abriendo las anteriores.
// 2 (página 1.2): intervalos, histéresis, tiempos, cambios y calibración.
const VERSION_CONTROL = 2;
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

const sinFormula = v => { const t = String(v); return /^[=+\-@\t\r]/.test(t) && numero(t) === null ? "'" + t : t; };
const entreComillas = (t, separador) => t.includes(separador) || /["\r\n]/.test(t) ? `"${t.replaceAll('"', '""')}"` : t;
/* Punto y coma y coma decimal: así lo abre bien un Excel en español. */
function celda(e, v) {
  if (v === undefined || v === "") return "";
  if ((e.clase === "n" || e.clase === "d") && numero(v) !== null) return String(numero(v)).replace(".", ",");
  // Sin la almohadilla, Excel convertiría un color como 001E10 en un número.
  if (e.clase === "c") return "#" + v;
  return entreComillas(sinFormula(v), ";");
}
/* Tres formatos. El normal no puede cambiar: lo lee el visualizador de la situación de aprendizaje 5.
   «nombres» lleva el código al final de cada título y «tecnico» usa coma, punto decimal y fecha ISO: así se podrán volver a abrir. */
const FORMATOS_CSV = {
  normal: ["Hoja de cálculo, con códigos", "El de siempre. Punto y coma, coma decimal y el código de cada elemento."],
  nombres: ["Hoja de cálculo, con nombres", "Igual, con el nombre de cada tarjeta, su unidad y una columna de notas con los cortes y las marcas."],
  tecnico: ["Técnico, para programas", "Coma, punto decimal, fecha ISO 8601, segundos desde el inicio, notas y marcas."]
};
function creaCsv(formato = "normal") {
  const visibles = est.elementos.filter(e => !est.ocultos.has(e.codigo)), columnas = visibles.length ? visibles : est.elementos, reg = est.registros;
  const tecnico = formato === "tecnico", notas = formato !== "normal";
  // Las décimas solo se escriben si hay más de una lectura por segundo.
  const decimas = reg.some((r, i) => i && !r.nota && !reg[i - 1].nota && r.t - reg[i - 1].t < 950);
  const dia = f => [dos(f.getDate()), dos(f.getMonth() + 1), f.getFullYear()], hms = f => `${dos(f.getHours())}:${dos(f.getMinutes())}:${dos(f.getSeconds())}`, decima = f => Math.floor(f.getMilliseconds() / 100);
  const fecha = t => { const f = new Date(t); return `${dia(f).join("/")} ${hms(f)}${decimas ? "," + decima(f) : ""}`; };
  const iso = t => { const f = new Date(t), z = -f.getTimezoneOffset(), a = Math.abs(z); return `${dia(f).reverse().join("-")}T${hms(f)}${decimas ? "." + decima(f) : ""}${z < 0 ? "-" : "+"}${dos(Math.floor(a / 60))}:${dos(a % 60)}`; };
  const escribe = (e, v) => {
    if (!tecnico) return celda(e, v);
    if ((e.clase === "n" || e.clase === "d") && numero(v) !== null) return String(numero(v));
    return entreComillas(e.clase === "c" && v ? "#" + v : sinFormula(v ?? ""), ",");
  };
  const titulo = e => formato === "nombres" ? entreComillas(sinFormula(`${nombreDe(e)}${unidadDe(e) ? ` (${unidadDe(e)})` : ""} · ${e.codigo}`), ";") : e.codigo;
  // El técnico añade lo que midió la placa en los sensores calibrados.
  const crudas = tecnico ? columnas.filter(e => calibraDe(e) && !est.yaCalibrado) : [];
  const filas = [[...(tecnico ? ["fecha", "segundos"] : ["Fecha y hora"]), ...columnas.map(titulo), ...crudas.map(e => `${e.codigo}_original`), ...(notas ? [tecnico ? "nota" : "Notas"] : [])]];
  for (const r of reg) filas.push([...(tecnico ? [iso(r.t), String(Math.round((r.t - reg[0].t) / 100) / 10)] : [fecha(r.t)]), ...columnas.map(e => escribe(e, calibrado(e, r.v[e.codigo]))), ...crudas.map(e => escribe(e, r.v[e.codigo])), ...(notas ? [entreComillas(sinFormula([r.nota, r.marca].filter(Boolean).join(" · ")), tecnico ? "," : ";")] : [])]);
  return (tecnico ? "" : MARCA_ORDEN) + filas.map(f => f.join(tecnico ? "," : ";")).join("\r\n") + "\r\n";
}
function bajaDatos(formato) {
  descarga(nombreArchivo("datos" + {normal: "", nombres: "-nombres", tecnico: "-tecnico"}[formato], "csv"), creaCsv(formato), "text/csv;charset=utf-8");
  est.sinBajar = false;
}
const bajaControl = () => descarga(nombreArchivo("control", "json"), JSON.stringify(creaControl(), null, 1), "application/json");

/* Ventana para elegir el formato de los datos. */
function abreDatos() {
  const v = $("ventana");
  v.innerHTML = `<form><h2 id="tv">Descargar datos</h2><div class="formatos">${Object.entries(FORMATOS_CSV).map(([k, [n, d]], i) => `<label><input type="radio" name="formato" value="${k}"${i ? "" : " checked"}><span><b>${n}</b><span class="ayuda">${d}</span></span></label>`).join("")}</div><div class="botones"><button class="principal">Descargar</button><button type="button" data-cierra>Cancelar</button></div></form>`;
  v.querySelector("form").onsubmit = ev => { ev.preventDefault(); bajaDatos(v.querySelector(":checked").value); v.close(); };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

/* Para equipos compartidos: borra lo que dejó otro grupo. */
async function empiezaDeCero() {
  const datos = lecturas() > 0, control = est.elementos.length > 0;
  const que = await pregunta("Empezar de cero", ["«Borrar todo» quita de este equipo los nombres, los colores, las alertas, las reglas y las medidas, y desconecta la placa. No se puede deshacer.", "Antes puedes guardar lo que quieras conservar."],
    [...(datos ? [["datos", "Descargar datos"]] : []), ...(control ? [["control", "Descargar control"]] : []), ...(datos ? [["medidas", "Borrar solo las medidas"]] : []), ["todo", "Borrar todo", "peligro"], ["", "Cancelar"]]);
  if (que === "datos") { bajaDatos("normal"); return empiezaDeCero(); }
  if (que === "control") { bajaControl(); return empiezaDeCero(); }
  if (que === "medidas") {
    borraMedidas();
    if (est.fase !== "conectado") est.valores = est.crudos = {};
    pintaValores(); mensaje("Medidas y eventos borrados.");
  }
  if (que === "todo") {
    await despide();
    est.sinBajar = false;
    try { localStorage.removeItem(ALMACEN); } catch (e) {}
    location.reload();
  }
}

function creaControl() {
  const placa = est.placa || $("placa").value, mia = c => c[0] === placa;
  const codigos = est.elementos.length ? est.elementos.map(e => e.codigo) : [];
  const elementos = Object.fromEntries([...new Set([...codigos, ...[...est.ocultos].filter(mia)])].map(c => [c, !est.ocultos.has(c)]));
  return {formato: FORMATO_CONTROL, version: VERSION_CONTROL, placa, creado: new Date().toISOString(), muestreo: +$("muestreo").value, registros: numRegistros(), elementos,
    tarjetas: Object.fromEntries(Object.entries(est.tarjetas).filter(([c]) => mia(c))), comparar: est.comparar.filter(mia), puestos: est.puestos.filter(mia)};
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
    elementos: mios(d.elementos).map(([c, v]) => [c, v !== false]), tarjetas: mios(d.tarjetas).map(([c, t]) => [c, limpiaTarjeta(t)]), comparar: limpiaComparar(d.comparar).filter(c => c[0] === d.placa), puestos: limpiaPuestos(d.puestos).filter(c => c[0] === d.placa)};
}
function aplicaControl(d) {
  if (est.fase !== "desconectado" && d.placa !== est.placa) throw new ErrorPanel(`Este control es para ${NOMBRES[d.placa]} y ahora está conectado ${NOMBRES[est.placa]}.`);
  if (est.fase === "desconectado" && est.placa && est.placa !== d.placa && hayMedidas()) throw new ErrorPanel(`Este control es para ${NOMBRES[d.placa]} y hay medidas de ${NOMBRES[est.placa]} sin descargar. Descarga antes los datos.`);
  const otra = c => c[0] !== d.placa;
  est.tarjetas = {...Object.fromEntries(Object.entries(est.tarjetas).filter(([c]) => otra(c))), ...Object.fromEntries(d.tarjetas)};
  est.comparar = [...est.comparar.filter(otra), ...d.comparar];
  est.puestos = [...est.puestos.filter(otra), ...d.puestos];
  olvida(); est.pendientes = {}; calibraTodo();
  for (const [c, ver] of d.elementos) if (!ver) paraOculto(c);
  est.ocultos = new Set([...[...est.ocultos].filter(otra), ...d.elementos.filter(([, ver]) => !ver).map(([c]) => c)]);
  if (d.muestreo) $("muestreo").value = d.muestreo;
  if (d.registros) $("registros").value = d.registros;
  if (est.fase === "desconectado") {
    $("placa").value = d.placa; adapta();
    if (est.placa !== d.placa) { est.placa = d.placa; est.elementos = []; borraMedidas(); est.cartas = new Map(); est.claveTarjetas = ""; $("s2").hidden = $("s3").hidden = true; }
  }
  recorta();
  // Como al conectar: las reglas del archivo esperan a que alguien las active.
  const conReglas = est.fase === "conectado" ? actuadoresConReglas().length : 0;
  if (est.fase === "conectado") est.parado = conReglas > 0;
  if (est.elementos.length) { pintaInventario(); if (est.registros.length) pintaValores(); }
  bloquea(); guarda();
  const faltan = est.elementos.length ? d.elementos.filter(([c, ver]) => ver && !est.elementos.some(e => e.codigo === c)).map(([c]) => c) : [];
  mensaje(`Control cargado para ${NOMBRES[d.placa]}.` + (faltan.length ? ` La placa conectada no tiene: ${faltan.join(", ")}.` : est.elementos.length ? "" : " Se aplicará al conectar la placa.") + (conReglas ? ` ${textoReglas(conReglas)}` : ""), faltan.length || conReglas ? "aviso" : "");
}
function pintaArchivos() {
  $("bajarDatos").disabled = !est.registros.length;
  $("bajarControl").disabled = !est.elementos.length;
  $("cargarControl").disabled = est.fase === "conectando";
}

