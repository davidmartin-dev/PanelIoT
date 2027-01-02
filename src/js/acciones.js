/* =====================================================================
   9. ACCIONES
   ===================================================================== */
const FABRICANTE = {A: [0x2341, 0x2a03], C: [0x1a86], M: [0x0d28]};
async function conectarUsb(todos) {
  const placa = $("placa").value;
  let puerto;
  try {
    puerto = await navigator.serial.requestPort(todos ? {} : {filters: FABRICANTE[placa].map(usbVendorId => ({usbVendorId}))});
  } catch (e) {
    mensaje("No se ha elegido ningún puerto. Si la lista sale vacía, revisa el cable o mira todos los puertos."
      + (/Android/.test(navigator.userAgent) ? " En una tableta o un móvil, el USB necesita Android 17 o posterior y que el aparato lo permita. Si no, usa la WiFi." : ""), "aviso");
    $("todosPuertos").textContent = "Ver todos los puertos USB"; $("todosPuertos").hidden = false;
    return;
  }
  conectar(placa === "C" ? new EnlaceCyberPi(puerto) : new EnlaceUsb(puerto), "usb");
}
async function conectarBluetooth(todos) {
  const placa = $("placa").value;
  let aparato;
  try { aparato = await navigator.bluetooth.requestDevice({...(todos ? {acceptAllDevices: true} : {filters: BUSCA_BLUETOOTH[placa]}), optionalServices: [SERVICIO_UART, SERVICIO_MAKEBLOCK]}); }
  catch (e) {
    const hay = await navigator.bluetooth.getAvailability?.().catch(() => true);
    mensaje(hay === false ? "El Bluetooth de este equipo está apagado o no existe. Actívalo y vuelve a pulsar Conectar."
      : "No se ha elegido ninguna placa. Si no aparece en la lista, comprueba que su programa lleva Bluetooth y que no está conectada a otra página, o mira todos los aparatos.", "aviso");
    $("todosPuertos").textContent = "Ver todos los aparatos Bluetooth"; $("todosPuertos").hidden = hay === false;
    return;
  }
  if (est.fase !== "desconectado") return;
  // El CyberPi puede tardar más de medio segundo en contestar por Bluetooth.
  if (placa === "C" && +$("muestreo").value < 1) { $("muestreo").value = 1; pintaCapacidad(); guarda(); }
  conectar(creaBluetooth(aparato, placa, $("clave").value), "ble");
}
$("conectar").onclick = () => {
  guarda();
  const modo = $("modo").value;
  if (modo === "sim") conectar(new EnlaceSimulado($("placa").value, $("kit").value, $("escenario").value));
  else if (modo === "csv") $("archivoDatos").click();
  else if (modo === "usb") conectarUsb(false);
  else if (modo === "ble") conectarBluetooth(false);
  else {
    const ip = $("ip").value.trim().replace(/^https?:\/\//, "").replace(/\/.*$/, "");
    if (!/^[\w.-]+(:\d+)?$/.test(ip)) { mensaje("Escribe la dirección IP de la placa.", "mal"); $("ip").focus(); return; }
    conectar(new EnlaceRed(ip, $("clave").value));
  }
};
$("todosPuertos").onclick = () => $("modo").value === "ble" ? conectarBluetooth(true) : conectarUsb(true);
$("desconectar").onclick = despide;
$("bajarDatos").onclick = abreDatos;
$("bajarControl").onclick = bajaControl;
$("deCero").onclick = empiezaDeCero;
$("cargarControl").onclick = () => $("archivo").click();
$("archivo").onchange = async () => {
  const f = $("archivo").files[0];
  $("archivo").value = "";
  if (!f) return;
  try {
    if (f.size > 1e6) throw new ErrorPanel("El archivo es demasiado grande para ser un control del panel.");
    aplicaControl(leeControl(await f.text()));
  } catch (e) {
    if (!(e instanceof ErrorPanel)) throw e;
    mensaje(e.message, "mal");
  }
};
$("archivoDatos").onchange = async () => {
  const f = $("archivoDatos").files[0];
  $("archivoDatos").value = "";
  if (!f) return;
  try { await abreArchivoDatos(f); } catch (e) { if (!(e instanceof ErrorPanel)) throw e; mensaje(e.message, "mal"); }
};
$("reproduce").onclick = () => { const x = est.enlace; x.pausado = !x.pausado; if (!x.pausado) x.paso = true; pintaBarraSimulador(); despierta(); };
$("unPaso").onclick = () => { est.enlace.pausado = true; est.enlace.paso = true; pintaBarraSimulador(); despierta(); };
$("velocidad").onchange = () => { if (est.enlace?.filas) est.enlace.velocidad = +$("velocidad").value; despierta(); };
$("otraVez").onclick = repiteArchivo;
$("muda").onchange = $("ruido").onchange = ev => { est.enlace.averias[ev.target.id] = ev.target.checked; };
$("automatico").onclick = () => { est.enlace.mano = {}; est.enlace.averias = {sinDato: new Set(), muda: false, ruido: false}; pintaBarraSimulador(); despierta(); actualizaTarjetas(); };
$("parar").onclick = () => { est.parado = est.parado || actuadoresConReglas().length > 0; para(actuadores()); anotaEvento("Parar todo", "A mano"); pintaParada(); actualizaTarjetas(); };
$("pausar").onclick = () => {
  est.parado = !est.parado;
  anotaEvento(est.parado ? "Reglas en pausa" : "Reglas activadas", "A mano");
  if (!est.parado) { olvida(); despierta(); }
  pintaParada(); actualizaTarjetas();
};
$("placa").onchange = $("modo").onchange = $("kit").onchange = $("escenario").onchange = () => { adapta(); guarda(); };
$("ip").onchange = $("prefijo").onchange = guarda;
$("nivel").onchange = () => { guarda(); for (const c of est.cartas.values()) rotula(c); actualizaTarjetas(); };
$("intervalo").onchange = () => { guarda(); actualizaTarjetas(); };
$("pausaGrafica").onclick = () => { est.foto = est.foto ? null : [...est.registros]; pintaBarraGraficas(); actualizaTarjetas(); };
$("marcaAhora").onclick = abreMarca;
$("compara").onclick = $("cambiaComparar").onclick = abreComparar;
$("quitaComparar").onclick = () => { est.comparar = est.comparar.filter(c => c[0] !== est.placa); guarda(); pintaComparacion(); $("compara").focus(); };
$("imagenComparar").onclick = imagenComparacion;
$("verEventos").onclick = abreEventos;
$("ordena").onclick = () => { est.ordenando = !est.ordenando; pintaOrden(); };
$("hojaQr").onclick = abreHoja;
$("cierraAmpliada").onclick = () => $("ampliada").close();
$("ampliada").onclose = () => { if (document.fullscreenElement) document.exitFullscreen(); ampliada.carta = null; ampliada.vista?.replaceChildren(); };
// La primera pulsación de Escape solo quita la pantalla completa: se cierra también la tarjeta.
addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && $("ampliada").open) $("ampliada").close(); });
$("muestreo").onchange = () => { pintaCapacidad(); guarda(); };
$("registros").onchange = () => { $("registros").value = numRegistros(); recorta(); pintaCapacidad(); if (est.elementos.length) pintaPie(); guarda(); };
$("filtros").onclick = e => { if (e.target.dataset.f !== undefined) { est.filtro = e.target.dataset.f; filtra(); } };
$("marcar").onclick = () => marca(true);
$("desmarcar").onclick = () => marca(false);
$("lista").onchange = e => {
  const c = e.target.closest("tr").dataset.c;
  if (!e.target.checked) paraOculto(c);
  e.target.checked ? est.ocultos.delete(c) : est.ocultos.add(c);
  pintaPie(); guarda();
};

for (const b of document.querySelectorAll(".plegar")) b.onclick = () => { pliega(b, b.getAttribute("aria-expanded") === "false"); actualizaTarjetas(); guarda(); };
// Primer clic: ascendente. Segundo: descendente. Tercero: orden original.
for (const b of document.querySelectorAll("[data-orden]")) b.onclick = () => {
  const o = est.orden, c = b.dataset.orden;
  est.orden = o.campo !== c ? {campo: c, sentido: 1} : o.sentido === 1 ? {campo: c, sentido: -1} : {campo: "", sentido: 1};
  ordena();
};

/* Busca placas llamando a las 254 direcciones de la red. */
$("buscar").onclick = async () => {
  const m = /^(\d{1,3}\.\d{1,3}\.\d{1,3})(\.\d{0,3})?$/.exec($("prefijo").value.trim());
  if (!m) { $("avance").textContent = "Escribe tres números separados por puntos, por ejemplo 192.168.4."; return; }
  $("buscar").disabled = $("conectar").disabled = true;
  $("hallazgos").textContent = "";
  const clave = $("clave").value, vistas = new Map();
  for (const plazo of [2500, 5000]) {
    const cola = Array.from({length: 254}, (_, i) => `${m[1]}.${i + 1}`), total = cola.length;
    await Promise.all(Array.from({length: 50}, async () => {
      while (cola.length) {
        const ip = cola.shift();
        try {
          const r = await new EnlaceRed(ip, clave).pide("inventario", plazo);
          if (r !== "ERROR=CLAVE" && !FORMATO.test(r.split(",")[0])) continue;
          vistas.set(ip, {r, nombre: analizaInfo(await new EnlaceRed(ip, "").pide("info", plazo).catch(() => "")).nombre});
        } catch (e) { /* ahí no hay ninguna placa */ }
        $("avance").textContent = `Buscando: ${total - cola.length} de ${total} direcciones.`;
      }
    }));
    if (vistas.size) break;
  }
  bloquea();
  $("avance").textContent = vistas.size ? "Elige tu placa:" : "No aparece ninguna placa. Comprueba que está encendida y que este equipo está en la misma WiFi.";
  for (const [ip, {r, nombre}] of vistas) {
    const b = document.createElement("button"), otra = r === "ERROR=CLAVE";
    b.type = "button"; b.textContent = `${nombre ? nombre + " · " : ""}${ip} · ${otra ? "tiene otra clave" : NOMBRES[r[0]]}`;
    b.onclick = () => { if (est.fase !== "desconectado") return; $("ip").value = ip; if (!otra) $("placa").value = r[0]; adapta(); guarda(); mensaje(`Dirección elegida: ${ip}. Pulsa Conectar.`); };
    $("hallazgos").append(b);
  }
};

/* La gráfica se dibuja a la medida de la tarjeta. */
let anchoPrevio = innerWidth;
addEventListener("resize", () => { if (innerWidth !== anchoPrevio) { anchoPrevio = innerWidth; actualizaTarjetas(); } else pintaAmpliada(); });

/* El aviso de datos antiguos cuenta los segundos aunque la placa calle. */
setInterval(() => { if (est.fase === "conectado") pintaAntiguos(); }, 1000);
addEventListener("visibilitychange", () => { if (!document.hidden) pideDespierta(); });
addEventListener("beforeunload", ev => { if (hayMedidas()) ev.preventDefault(); });
/* Si se soltó el cable y se vuelve a enchufar la misma placa, se conecta sola. */
navigator.serial?.addEventListener("connect", ev => {
  const placa = est.cable, puerto = ev.target;
  if (!placa || est.fase !== "desconectado" || $("placa").value !== placa || $("modo").value !== "usb" || !puerto.getInfo || !FABRICANTE[placa].includes(puerto.getInfo().usbVendorId)) return;
  conectar(placa === "C" ? new EnlaceCyberPi(puerto) : new EnlaceUsb(puerto), "usb");
});

/* Inicio */
$("version").textContent = "v" + VERSION;
/* Ventanas del pie: Acerca de, Términos de uso y Licencia. */
for (const b of document.querySelectorAll("[data-info]")) b.onclick = () => {
  const v = $("ventana"), caja = document.createElement("div");
  caja.className = "info";
  caja.append($("info-" + b.dataset.info).content.cloneNode(true));
  caja.insertAdjacentHTML("beforeend", `<div class="botones"><button type="button" class="principal">Cerrar</button></div>`);
  for (const x of caja.querySelectorAll(".version")) x.textContent = VERSION;
  caja.querySelector(".botones button").onclick = () => v.close();
  v.replaceChildren(caja);
  v.showModal();
  // El foco va al título: así la ventana se abre por el principio.
  $("tv").focus(); v.scrollTop = 0;
};
$("muestreo").add(new Option("0,5 segundos", "0.5"));
for (let i = 1; i <= 10; i++) $("muestreo").add(new Option(i === 1 ? "1 segundo" : `${i} segundos`, i));
$("muestreo").value = 2;
recupera(); bloquea();
mensaje("Elige tu placa y pulsa Conectar. Si no tienes ninguna a mano, usa el simulador.");
$("escenario").title = "Con un escenario, la placa simulada tiene pocos elementos y los actuadores cambian las medidas";
