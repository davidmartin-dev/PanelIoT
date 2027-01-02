/* Carga el JavaScript de src/ en Node, sin navegador. acciones.js se queda fuera: solo une botones y funciones. */
process.env.TZ = "Europe/Madrid";
const vm = require("vm"), fs = require("fs"), path = require("path");
const {archivosJs} = require("../construir.js");

const QUE = ["CATALOGO", "describe", "EnlaceRed", "EnlaceUsb", "EnlaceCyberPi", "creaBluetooth", "EnlaceSimulado", "EnlaceArchivo", "leeDatos", "ErrorPanel", "est", "leeValores", "peticiones", "MAX_PETICION",
  "analizaInventario", "analizaInfo", "limpiaTarjeta", "compara", "numero", "evalua", "recuerda", "decide", "calibrado", "calibraTodo", "faltaDato", "sensorPerdido", "normaliza", "calculaEnvio", "aplicaReglas", "olvida", "creaCsv", "creaControl", "leeControl",
  "estadistica", "registrosVistos", "agrupa", "limpiaComparar", "anotaEvento", "anotaAlertas", "creaCsvEventos", "creaQr", "textoWifi", "ordenadas", "coloca", "limpiaPuestos", "anteriorA12"];

/* globales: lo que cada prueba quiera cambiar del navegador, como fetch. */
function carga(globales = {}) {
  const campos = {};
  const campo = id => campos[id] ||= {value: "", hidden: false, options: []};
  Object.assign(campo("muestreo"), {value: "2", options: ["0.5", 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => ({value: String(value)}))});
  campo("registros").value = "100"; campo("placa").value = "A";
  const contexto = vm.createContext({console, performance, setTimeout, clearTimeout, TextEncoder, TextDecoder, AbortController, AbortSignal, URLSearchParams,
    document: {getElementById: campo}, ...globales});
  const codigo = archivosJs().filter(f => path.basename(f) !== "acciones.js").map(f => fs.readFileSync(f, "utf8")).join("");
  const p = vm.runInContext(`${codigo}\n;({${QUE.join(",")}})`, contexto);
  return {...p, campos};
}
/* Los objetos creados dentro del contexto tienen otro prototipo: así se comparan solo sus datos. */
const plano = x => JSON.parse(JSON.stringify(x));
module.exports = {carga, plano};
