/* =====================================================================
   3. ESTADO Y MUESTREO
   ===================================================================== */
const $ = id => document.getElementById(id);
const est = {
  fase: "desconectado",      // desconectado | conectando | conectado
  sesion: 0,                 // cambia en cada conexión: anula lo que quede pendiente de la anterior
  titulo: "",                // «Conectado: placa · nombre»
  enlace: null, placa: "", elementos: [], valores: {}, registros: [],
  crudos: {},                // lo que envía la placa; «valores» ya lleva la calibración, y «registros» guarda estos
  leido: 0,                  // hora de la última lectura correcta
  pulsados: new Set(),       // sensores digitales activos desde el último registro
  conDato: {},               // hora del último dato de cada elemento
  ritmo: -Infinity,          // comienzo de la última lectura del muestreo; las que adelanta un cambio a mano no se registran
  simulado: false, sinBajar: false,       // ¿son medidas inventadas o de un archivo? ¿queda alguna sin descargar?
  deArchivo: false, yaCalibrado: false,   // ¿salen de un archivo? ¿lleva ya aplicada la calibración?
  rotulos: {},               // qué representa cada elemento en un escenario del simulador
  cable: null,               // placa cuyo cable USB se ha soltado, para volver a conectarla sola
  tarjetas: {},              // configuración de cada tarjeta, por código
  cartas: new Map(), claveTarjetas: "",   // tarjetas que están en pantalla
  ocultos: new Set(),        // códigos que el usuario ha decidido no mostrar
  pendientes: {},            // cambios de actuadores para la siguiente petición
  enVuelo: {},               // cambios que viajan en la petición en curso
  mando: {}, eco: {},        // último valor enviado y lo que contestó la placa
  memoria: {},               // cómo están las reglas de cada actuador y desde cuándo
  foto: null,                // los registros que se ven con las gráficas en pausa
  comparar: [],              // códigos que se comparan en una misma tarjeta
  puestos: [],               // códigos en el orden de las tarjetas, si se ha cambiado
  eventos: [], avisados: {}, // qué ha pasado y por qué; alertas que se cumplían en la lectura anterior
  ultimo: {},                // última vez que una regla cambió cada actuador
  mira: false,               // conectado para mirar: no se envía nada a la placa
  nombrePlaca: "", ordenando: false,
  parado: false, prisa: false, suelta: null,
  fallos: 0, filtro: "",
  orden: {campo: "", sentido: 1}   // sin campo: el orden en que la placa envía el inventario
};
const MAX_PETICION = 180;    // el CyberPi pierde las peticiones más largas

/* La CyberPi da los colores en inglés; la página los muestra y los compara en español. */
const COLOR_ES = {white: "blanco", red: "rojo", orange: "naranja", yellow: "amarillo", green: "verde", cyan: "cian", blue: "azul", purple: "morado", violet: "morado", violeta: "morado", pink: "rosa", black: "negro"};
const enEspanol = v => { const c = String(v).trim().toLowerCase(); return Object.hasOwn(COLOR_ES, c) ? COLOR_ES[c] : c; };

function leeValores(texto) {
  const v = {};
  for (const par of texto.split(",")) {
    const i = par.indexOf("=");
    if (i !== 6) continue;
    let dato = par.slice(7);
    try { dato = decodeURIComponent(dato); } catch (e) {}
    v[par.slice(0, 6)] = par.slice(1, 5) === "COLN" && dato ? enEspanol(dato) : dato;
  }
  return v;
}

/* Reparte los cambios en tantas peticiones como haga falta. */
function peticiones(cambios) {
  const lista = [];
  let actual = "datos";
  for (const [c, v] of Object.entries(cambios)) {
    const par = `${c}=${encodeURIComponent(v)}`;
    if (actual !== "datos" && actual.length + par.length + 1 > MAX_PETICION) { lista.push(actual); actual = "datos"; }
    actual += (actual === "datos" ? "?" : "&") + par;
  }
  lista.push(actual);
  return lista;
}

async function pideInventario(enlace, sesion, via) {
  // Al abrir el USB la placa puede reiniciarse: se insiste hasta que arranque. Por Bluetooth puede perderse la primera petición.
  const limite = performance.now() + ({usb: 40000, ble: 12000}[via] || 0);
  for (;;) {
    let error;
    try {
      const r = await enlace.pide(est.mira ? "inventario?mira=1" : "inventario", {usb: 1500, ble: 4000}[via]);
      if (r === "ERROR=CLAVE") throw new ErrorPanel("La clave no es correcta. Escribe la que aparece en el programa de la placa.");
      if (r.startsWith("ERROR=")) throw new ErrorPanel(`La placa ha respondido ${r}.`);
      return r;
    } catch (e) { error = e; }
    if (sesion !== est.sesion) return null;
    if (error instanceof ErrorPanel) throw error;
    if (performance.now() >= limite) throw error;
    await pausa(200);
  }
}

function analizaInventario(texto, placa) {
  const avisos = [], vistos = new Set(), elementos = [];
  for (const bruto of texto.split(",")) {
    const c = bruto.trim();
    if (!c) continue;
    if (!FORMATO.test(c)) { avisos.push(`«${c.slice(0, 20)}» no tiene el formato de un código`); continue; }
    if (vistos.has(c)) { avisos.push(`${c} está repetido`); continue; }
    vistos.add(c);
    if (c[0] !== placa) avisos.push(`${c} es de otra placa (${NOMBRES[c[0]]})`);
    elementos.push(describe(c));
  }
  return {elementos, avisos};
}

const CORTE = "Corte de comunicación";
/* Un corte ocupa un sitio en el registro, sin valores: la gráfica se interrumpe y el CSV lo muestra. */
function anotaCorte(t) {
  const u = est.registros.at(-1);
  if (u && !u.nota) { est.registros.push({t: Math.max(t, u.t + 1), v: {}, nota: CORTE}); recorta(); }
}
const borraMedidas = () => Object.assign(est, {registros: [], sinBajar: false, foto: null, eventos: [], avisados: {}});
const lecturas = () => est.registros.reduce((n, r) => n + !r.nota, 0);
/* Al reproducir un archivo, el ritmo y la hora son los del archivo. */
const periodo = () => est.enlace?.periodo?.() ?? +$("muestreo").value * 1000;
const horaDato = () => est.enlace?.hora ?? est.leido;
/* Medidas de una placa real que se perderían. */
const hayMedidas = () => est.sinBajar && !est.simulado && est.registros.length > 0;
const actuadoresConReglas = () => est.mira ? [] : actuadores().filter(e => ajustes(e.codigo).modo === "reglas" && ajustes(e.codigo).si && !est.ocultos.has(e.codigo));

const anteriorA12 = version => { const [a, b = 0] = version.split(".").map(Number); return a < 1 || a === 1 && b < 2; };
/* via: «usb», «ble» o nada, para la WiFi y el simulador. */
async function conectar(enlace, via = "") {
  const sesion = ++est.sesion, placa = $("placa").value, simulado = enlace instanceof EnlaceSimulado, archivo = enlace instanceof EnlaceArchivo;
  // El inventario de otra placa no debe quedar a la vista mientras se conecta esta.
  if (placa !== est.placa) $("s2").hidden = $("s3").hidden = true;
  const mira = $("mira").checked && !simulado;
  Object.assign(est, {enlace, mira, fase: "conectando", cable: null, fallos: 0, pendientes: {}, enVuelo: {}, mando: {}, eco: {}, memoria: {}, ultimo: {}, parado: false, prisa: false, ritmo: -Infinity});
  pintaEstado("conectando", "Conectando…");
  mensaje(via === "usb" ? "Esperando a que la placa arranque. Puede tardar unos 15 segundos." : via === "ble" ? "Conectando por Bluetooth. Puede tardar unos segundos." : "Pidiendo el inventario a la placa…");
  bloquea();
  try {
    await enlace.abrir();
    const texto = await pideInventario(enlace, sesion, via);
    if (sesion !== est.sesion) return;
    const {elementos, avisos} = analizaInventario(texto, placa);
    if (!elementos.length) throw new ErrorPanel("La placa ha contestado, pero su inventario no contiene ningún código válido.");
    const info = analizaInfo(await enlace.pide("info", 2000).catch(() => ""));
    if (sesion !== est.sesion) return;
    const codigos = l => l.map(e => e.codigo).join();
    const sigue = !archivo && !est.deArchivo && est.registros.length > 0 && placa === est.placa && simulado === est.simulado && codigos(elementos) === codigos(est.elementos);
    if (!sigue && hayMedidas()) {
      const que = await pregunta("Hay medidas sin descargar", [archivo ? "Al reproducir el archivo se borran las medidas que hay." : "Esta placa no tiene los mismos elementos que la anterior. Al conectarla se borran las medidas que hay."],
        [["bajar", "Descargar las medidas y seguir"], ["borrar", "Borrar las medidas y seguir"], ["", "Cancelar"]]);
      if (sesion !== est.sesion) return;
      if (!que) { await desconectar("Conexión cancelada. Las medidas siguen aquí."); return; }
      if (que === "bajar") bajaDatos("normal");
    }
    if (sigue) anotaCorte(Math.min(Date.now(), est.registros.at(-1).t + periodo()));
    else borraMedidas();
    Object.assign(est, {placa, simulado, deArchivo: archivo, yaCalibrado: archivo && enlace.yaCalibrado, rotulos: enlace.rotulos || {}, elementos, valores: {}, crudos: {}, conDato: {}, pulsados: new Set(), leido: Date.now(), fase: "conectado"});
    // Las reglas guardadas pueden ser de otro grupo o de otro día: no actúan hasta que alguien las active.
    const conReglas = actuadoresConReglas().length;
    est.parado = conReglas > 0;
    const s = elementos.filter(e => e.tipo === "S").length;
    est.nombrePlaca = info.nombre;
    est.titulo = enlace.titulo || `${mira ? "Solo mirar" : "Conectado"}: ${NOMBRES[placa]}${info.nombre ? ` · ${info.nombre}` : ""}`;
    pintaEstado("conectado", est.titulo);
    anotaEvento(est.titulo);
    mensaje((enlace.cuenta ? `${enlace.cuenta} ` : "") + `${info.nombre ? `Placa «${info.nombre}». ` : ""}Inventario recibido: ${s} ${s === 1 ? "sensor" : "sensores"} y ${elementos.length - s} ${elementos.length - s === 1 ? "actuador" : "actuadores"}.`
      + (info.version ? "" : " El programa de la placa es anterior a la versión 1.1: funciona, pero puede perder pulsaciones cortas.")
      + (mira ? " Solo miras: los mandos y las reglas están desactivados." + (!info.version || anteriorA12(info.version) ? " El programa de esta placa es anterior al 1.2: mientras miras, los motores no se paran solos si falla el otro equipo, y puede perder pulsaciones cortas." : "") : "")
      + (sigue ? ` Se conservan las medidas anteriores: ${lecturas()}.` : "") + (conReglas ? ` ${textoReglas(conReglas)}` : "")
      + (avisos.length ? ` Atención: ${avisos.join("; ")}.` : ""), avisos.length || conReglas || mira ? "aviso" : "");
    pintaInventario(); bloquea(); pideDespierta();
    muestrea(sesion);
  } catch (e) {
    if (sesion !== est.sesion) return;
    await desconectar(e instanceof ErrorPanel ? e.message : via
      ? (enlace.sinPrograma ? "La placa contesta, pero el programa del panel no está en marcha. Súbelo de nuevo en modo Subir y mira si la pantalla muestra «Panel IoT»."
        : "La placa no contesta. Comprueba que tiene cargado el programa del panel y que has elegido el microcontrolador correcto.") + enlace.detalle()
      : "No se llega a la placa. Comprueba la dirección IP y que este equipo está en la misma WiFi. En un móvil o tablet, desactiva los datos móviles.", "mal");
  }
}
/* Tras un corte de Bluetooth, la placa ya elegida se puede llamar otra vez sin volver a pedir permiso. */
async function vuelveBluetooth(aparato, placa, clave) {
  const sesion = est.sesion, sigue = () => sesion === est.sesion && $("placa").value === placa && $("modo").value === "ble";
  for (const espera of [1500, 3000, 5000, 10000, 15000, 20000]) {
    await pausa(espera);
    if (!sigue()) return;
    try { await conLimite(aparato.gatt.connect(), 15000); } catch (e) { if (sesion === est.sesion) aparato.gatt.disconnect(); continue; }
    if (sigue()) return conectar(creaBluetooth(aparato, placa, clave), "ble");
    // Si mientras tanto se ha conectado otra vez a mano, ese enlace usa el mismo aparato y no se toca.
    if (sesion === est.sesion) aparato.gatt.disconnect();
    return;
  }
}
const textoReglas = n => `Hay reglas guardadas en ${n} ${n === 1 ? "actuador" : "actuadores"}. Revísalas y pulsa «Activar las reglas».`;

async function muestrea(sesion) {
  while (sesion === est.sesion && est.fase === "conectado") {
    const inicio = performance.now(), toca = est.enlace.avanza ? est.enlace.avanza(inicio - est.ritmo) : inicio - est.ritmo >= periodo() - 60;
    if (toca) est.ritmo = inicio;
    const cambios = est.pendientes;
    est.pendientes = {}; est.enVuelo = cambios;
    try {
      let texto = "", rechazo = "";
      for (const p of est.mira ? ["datos?mira=1"] : peticiones(cambios)) {
        texto = await est.enlace.pide(p);
        if (texto === "ERROR=CLAVE") throw new ErrorPanel("La placa ya no acepta la clave. Vuelve a conectar.");
        if (texto.startsWith("ERROR=") && p !== "datos" && !est.mira) rechazo = [...new URLSearchParams(p.slice(6)).keys()].join(", ");
      }
      // Un cambio rechazado no se repite: se avisa y se siguen leyendo los sensores.
      if (rechazo && texto.startsWith("ERROR=")) texto = await est.enlace.pide("datos");
      if (texto.startsWith("ERROR=")) throw new Error(`La placa ha respondido ${texto}`);
      if (sesion !== est.sesion) return;
      est.enVuelo = {};
      if (rechazo) anotaEvento(`La placa ha rechazado el cambio de ${rechazo}`);
      if (rechazo) mensaje(`La placa ha rechazado el cambio de ${rechazo}. Revisa su programa.`, "aviso");
      est.crudos = leeValores(texto); calibraTodo();
      est.leido = Date.now();
      for (const c in est.valores) if (est.valores[c] !== "") est.conDato[c] = est.leido;
      // La placa cuenta cada pulsación corta una sola vez. Si llega en una lectura que no se registra, pasa a la siguiente.
      for (const e of est.elementos) if (e.tipo === "S" && e.clase === "d" && est.valores[e.codigo] === "1") est.pulsados.add(e.codigo);
      if (toca) {
        const v = {...est.crudos};
        for (const c of est.pulsados) v[c] = "1";
        est.pulsados.clear();
        const {corte, marca} = est.enlace.fila || {};
        est.registros.push({t: horaDato(), ...(corte ? {v: {}, nota: CORTE} : {v}), ...(marca ? {marca} : {})});
        est.sinBajar = true; recorta();
      }
      if (est.fallos) { pintaEstado("conectado", est.titulo); mensaje("La placa vuelve a contestar."); anotaEvento("La placa vuelve a contestar"); }
      est.fallos = 0;
      anotaAlertas();
      aplicaReglas(cambios, toca);
      pintaValores();
    } catch (e) {
      if (sesion !== est.sesion) return;
      // Los cambios que no han llegado se envían de nuevo, salvo que ya haya otros más recientes.
      est.pendientes = {...cambios, ...est.pendientes}; est.enVuelo = {};
      if (e instanceof ErrorCable) {
        const placa = est.placa;
        const aparato = est.enlace.aparato, clave = est.enlace.clave;
        await desconectar(aparato ? "Se ha perdido la conexión Bluetooth. Las medidas siguen aquí. La página intenta recuperarla; si no lo consigue, acerca la placa y pulsa Conectar."
          : "Se ha perdido la conexión USB. Las medidas siguen aquí. Vuelve a enchufar la placa y, si no se conecta sola, pulsa Conectar.", "mal");
        if (aparato) vuelveBluetooth(aparato, placa, clave); else est.cable = placa;
        return;
      }
      if (e instanceof ErrorPanel) { await desconectar(e.message, "mal"); return; }
      if (!est.fallos++) { anotaCorte(Date.now() - Math.round(performance.now() - inicio)); anotaEvento("La placa no contesta"); }
      pintaAntiguos();
      if (est.fallos === 3) { pintaEstado("fallo", "La placa no contesta"); mensaje("La placa ha dejado de contestar. La página sigue intentándolo.", "aviso"); }
    }
    const resto = est.enlace?.pausado ? 500 : periodo() - (performance.now() - est.ritmo);
    if (!est.prisa) await Promise.race([pausa(Math.max(50, resto)), new Promise(r => { est.suelta = r; })]);
    // Al mover un deslizador hay muchos cambios seguidos: entre dos peticiones pasan al menos 150 ms.
    const falta = 150 - (performance.now() - inicio);
    if (est.prisa && falta > 0) await pausa(falta);
    est.prisa = false; est.suelta = null;
  }
}

function recorta() {
  const max = numRegistros();
  if (est.registros.length > max) est.registros.splice(0, est.registros.length - max);
}
const numRegistros = () => Math.min(5000, Math.max(10, Math.round(+$("registros").value) || 1000));

async function desconectar(texto = "Desconectado de la placa.", clase = "") {
  est.sesion++;
  if (est.fase === "conectado") anotaEvento("Desconectado", clase === "mal" ? texto.split(". ")[0] : "");
  Object.assign(est, {fase: "desconectado", pendientes: {}, enVuelo: {}, parado: false});
  const enlace = est.enlace; est.enlace = null;
  pintaEstado(clase === "mal" ? "fallo" : "", "Desconectado");
  mensaje(texto, clase);
  if (est.elementos.length) $("s2").hidden = $("s3").hidden = false;
  bloquea(); sueltaDespierta();
  if (enlace) await enlace.cerrar();
}

/* Con una placa real conectada, la pantalla no se apaga. El permiso se pierde al ocultar la página: se pide de nuevo al volver. */
let despiertaPantalla = null;
async function pideDespierta() {
  if (est.fase !== "conectado" || est.simulado || despiertaPantalla || document.hidden || !navigator.wakeLock) return;
  try {
    const d = await navigator.wakeLock.request("screen");
    if (est.fase !== "conectado") { d.release(); return; }
    despiertaPantalla = d; d.addEventListener("release", () => { if (despiertaPantalla === d) despiertaPantalla = null; });
  } catch (e) { /* sin batería suficiente, el equipo puede negarse */ }
}
function sueltaDespierta() { despiertaPantalla?.release(); despiertaPantalla = null; }

