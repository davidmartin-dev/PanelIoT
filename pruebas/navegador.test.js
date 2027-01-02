/* Recorrido completo con el simulador y placas de mentira en Chromium. Necesita Playwright. */
const test = require("node:test"), ok = require("node:assert/strict"), fs = require("fs"), path = require("path");
const {chromium} = require("playwright");
const PAGINA = "file://" + path.resolve(path.join(__dirname, "../panel-iot.html"));

let nav;
test.before(async () => { nav = await chromium.launch(); });
test.after(() => nav.close());

/* Cada prueba usa una ventana limpia y falla si la página da un error o intenta salir a la red. */
const prueba = (nombre, hace, opciones = {}) => test(nombre, opciones, async () => {
  const c = await nav.newContext({locale: "es-ES", timezoneId: "Europe/Madrid", acceptDownloads: true, viewport: {width: 1100, height: 900}});
  const p = await c.newPage(), fallos = [];
  p.setDefaultTimeout(8000);
  p.on("pageerror", e => fallos.push(e.message));
  p.on("request", r => { if (!/^(file|blob|data):|^http:\/\/192\.168\.4\./.test(r.url())) fallos.push("petición a " + r.url()); });
  try { await p.goto(PAGINA); await hace(p); ok.deepEqual(fallos, []); } finally { await c.close(); }
});
async function conecta(p, placa = "A", kit) {
  await p.selectOption("#placa", placa); await p.selectOption("#modo", "sim");
  if (kit) await p.selectOption("#kit", kit);
  await p.selectOption("#muestreo", "0.5"); await p.click("#conectar");
  await p.waitForFunction(() => est.registros.length > 0);
}
const carta = (p, codigo) => p.locator(`.tarjeta[data-c=${codigo}]`);
async function descarga(p, boton) {
  const [d] = await Promise.all([p.waitForEvent("download"), (async () => { await p.click(boton); if (boton === "#bajarDatos") await p.click("#ventana .principal"); })()]);
  return fs.readFileSync(await d.path(), "utf8");
}

for (const [placa, kit] of [["A"], ["C", "b"], ["C", "d"], ["M"]]) prueba(`conecta y dibuja todas las tarjetas: ${placa}${kit || ""}`, async p => {
  await conecta(p, placa, kit);
  const n = await p.evaluate(() => est.elementos.length);
  ok.equal(await p.locator(".tarjeta").count(), n); ok.equal(await p.locator("#lista tr").count(), n);
  for (const vista of ["medidor", "grafica", "historial"]) await p.evaluate(v => document.querySelectorAll(".t-ctrl select").forEach(s => { if ([...s.options].some(o => o.value === v)) { s.value = v; s.onchange({target: s}); } }), vista);
  await p.click("#desconectar");
  ok.equal(await p.textContent("#estado"), "Desconectado");
});

prueba("un actuador se maneja a mano, con una regla y se para", async p => {
  await conecta(p);
  const led = carta(p, "ALEDM1"), vale = v => p.waitForFunction(v => est.valores.ALEDM1 === v, v);
  await led.locator("[role=switch]").check(); await vale("1");
  await led.locator("[role=switch]").uncheck(); await vale("0");
  // Regla que se cumple siempre: la temperatura del simulador no baja de 19.
  await led.locator(".t-alerta").click();
  await p.selectOption("#ventana .sensor", "ATEMP1"); await p.selectOption("#ventana .op", ">");
  await p.fill("#ventana input.val", ""); await p.click("#ventana .principal");
  ok.match(await p.textContent("#ventana .error"), /valor de la regla 1/);
  await p.fill("#ventana input.val", "5"); await p.click("#ventana .principal");
  await vale("1");
  ok.match(await led.locator(".frase").textContent(), /Temperatura|temperatura/);
  await p.click("#parar"); await vale("0");
  ok.match(await led.locator(".frase").textContent(), /En pausa/);
  await p.click("#pausar"); await vale("1");
  // Pausar las reglas no toca el actuador.
  await p.click("#pausar"); await p.waitForTimeout(700);
  ok.equal(await p.evaluate(() => est.valores.ALEDM1), "1");
  ok.match(await led.locator(".frase").textContent(), /En pausa/);
});

prueba("nombre, color y alerta se guardan al recargar la página", async p => {
  await conecta(p);
  const t = carta(p, "ATEMP1");
  await t.locator(".t-nombre").click(); await p.keyboard.type("Aula"); await p.click("#t3");
  await t.locator(".t-pinta").click(); await p.click("#ventana [data-color='#dcebfb']"); await p.click("#ventana [data-cierra]");
  await t.locator(".t-alerta").click(); await p.selectOption("#ventana .op", ">"); await p.fill("#ventana input.val", "5"); await p.fill("#ventana .txt", "Aviso de prueba"); await p.click("#ventana .principal");
  await t.getByText("Aviso de prueba").waitFor();
  await p.reload(); await conecta(p);
  ok.equal(await carta(p, "ATEMP1").locator(".t-nombre").textContent(), "Aula");
  await carta(p, "ATEMP1").getByText("Aviso de prueba").waitFor();
});

prueba("los datos y el control se descargan, y el control se vuelve a cargar", async p => {
  await conecta(p); await p.waitForFunction(() => est.registros.length > 2);
  const csv = await descarga(p, "#bajarDatos");
  ok.match(csv, /^\uFEFFFecha y hora;ARSSI1;/); ok.ok(csv.split("\r\n").length > 3);
  await p.locator("#lista tr[data-c=ATEMP1] input").uncheck();
  const control = await descarga(p, "#bajarControl");
  ok.equal(JSON.parse(control).elementos.ATEMP1, false);
  await p.locator("#lista tr[data-c=ATEMP1] input").check();
  await p.setInputFiles("#archivo", {name: "c.json", mimeType: "application/json", buffer: Buffer.from(control)});
  await p.getByText("Control cargado").waitFor();
  ok.equal(await carta(p, "ATEMP1").count(), 0);
  await p.setInputFiles("#archivo", path.join(__dirname, "datos/control-1.0.0.json"));
  await carta(p, "ATEMP1").getByText("Aula de Tecnología").waitFor();
  await p.setInputFiles("#archivo", {name: "c.json", mimeType: "application/json", buffer: Buffer.from("{")});
  await p.getByText("El archivo no se puede leer").waitFor();
});

prueba("un sensor sin dato y una placa que no contesta se ven en la página", async p => {
  await conecta(p); await p.waitForFunction(() => est.registros.length > 2);
  await p.evaluate(() => { const t = ajustes("ATEMP1"); t.vista = "grafica"; est.enlace.averias.sinDato.add("AHUME1"); });
  await carta(p, "AHUME1").locator("strong").getByText("sin dato").waitFor();
  await carta(p, "AHUME1").getByText(/El último dato llegó hace/).waitFor();
  ok.equal(await p.locator("#tarjetas.antiguo").count(), 0, "un solo sensor no apaga las demás tarjetas");
  await p.evaluate(() => { est.enlace.averias.muda = true; });
  await carta(p, "ATEMP1").getByText(/Dato de hace \d+ segundo/).waitFor();
  await p.getByText("La placa ha dejado de contestar").waitFor();
  await p.evaluate(() => { est.enlace.averias.muda = false; });
  await p.getByText("La placa vuelve a contestar").waitFor();
  await p.waitForFunction(() => est.registros.filter(r => r.nota).length === 1 && !est.registros.at(-1).nota);
  ok.equal(await p.locator("#tarjetas.antiguo").count(), 0);
  await p.waitForFunction(() => document.querySelector("[data-c=ATEMP1] .linea").getAttribute("d").split("M").length === 3);
  const csv = await descarga(p, "#bajarDatos");
  ok.ok(csv.split("\r\n").some(l => /^[\d/]+ [\d:,]+;+$/.test(l)), "el corte sale en el CSV");
});

prueba("Intro y Escape cierran el recuadro del nombre", async p => {
  await conecta(p);
  const t = carta(p, "ATEMP1");
  await t.locator(".t-nombre").click(); await p.keyboard.type("Aula"); await p.keyboard.press("Enter");
  ok.equal(await t.locator(".t-id input").count(), 0); ok.equal(await t.locator(".t-nombre").textContent(), "Aula");
  await p.keyboard.press("Enter"); await p.keyboard.type("Otro"); await p.keyboard.press("Escape");
  ok.equal(await t.locator(".t-id input").count(), 0); ok.equal(await t.locator(".t-nombre").textContent(), "Aula");
});

prueba("con el teclado, el foco no se pierde al conectar ni al desconectar", async p => {
  const foco = () => p.evaluate(() => document.activeElement.id);
  await p.selectOption("#modo", "sim"); await p.focus("#conectar"); await p.keyboard.press("Enter");
  await p.waitForFunction(() => est.registros.length > 0); ok.equal(await foco(), "desconectar");
  ok.equal(await p.getByRole("article", {name: "DHT11: temperatura"}).count(), 1);
  await p.keyboard.press("Enter"); await p.waitForFunction(() => est.fase === "desconectado"); ok.equal(await foco(), "conectar");
});

const regla = (sensor, valor) => ({modo: "reglas", reglas: [{union: "Y", sensor, op: ">=", valor}], si: {tipo: "fijo", valor: "1"}, no: {tipo: "fijo", valor: "0"}});
const guardado = (p, d) => p.evaluate(d => localStorage.setItem("panel-iot-escolar", JSON.stringify({version: 2, modo: "sim", muestreo: "0.5", ...d})), d);

prueba("las reglas guardadas esperan en pausa al conectar y al cargar un control", async p => {
  await guardado(p, {placa: "A", tarjetas: {ALEDM1: regla("ATEMP1", "0")}}); await p.reload(); await conecta(p);
  await p.getByText("Hay reglas guardadas en 1 actuador.").waitFor();
  await p.waitForFunction(() => est.registros.length > 2);
  ok.equal(await p.evaluate(() => est.valores.ALEDM1), "0");
  await p.click("#pausar"); await p.waitForFunction(() => est.valores.ALEDM1 === "1");
  const control = await descarga(p, "#bajarControl");
  await p.setInputFiles("#archivo", {name: "c.json", mimeType: "application/json", buffer: Buffer.from(control)});
  await p.waitForFunction(() => $("pausar").textContent === "Activar las reglas");   // el archivo se lee sin esperar
});

prueba("si falla el sensor, el motor se para, el LED sigue y todo vuelve con el dato", async p => {
  await guardado(p, {placa: "C", tarjetas: {CMOTO1: regla("CLUZI1", "0"), CLEDR1: {...regla("CLUZI1", "0"), si: {tipo: "fijo", valor: "FF0000"}}}}); await p.reload(); await conecta(p, "C", "b");
  await p.click("#pausar"); await p.waitForFunction(() => est.valores.CMOTO1 === "1" && est.valores.CLEDR1 === "FF0000");
  await p.evaluate(() => { est.enlace.averias.sinDato.add("CLUZI1"); });
  await p.waitForFunction(() => est.valores.CMOTO1 === "0");
  await carta(p, "CMOTO1").getByText("Parado: el sensor no da dato").waitFor();
  ok.equal(await p.evaluate(() => est.valores.CLEDR1), "FF0000");
  await p.evaluate(() => { est.enlace.averias.sinDato.clear(); });
  await p.waitForFunction(() => est.valores.CMOTO1 === "1");
});

prueba("un cambio a mano llega al momento, sin llenar el registro ni saturar la placa", async p => {
  await conecta(p); await p.selectOption("#muestreo", "10"); await p.waitForTimeout(700);
  const r = await p.evaluate(async () => {
    const horas = [], pide = est.enlace.pide.bind(est.enlace), antes = est.registros.length;
    est.enlace.pide = o => { horas.push(performance.now()); return pide(o); };
    const i = document.querySelector("[data-c=ALEDV1] input[type=range]"), t0 = performance.now();
    for (let n = 1; n <= 40; n++) { i.value = n * 2; i.oninput(); await new Promise(r => setTimeout(r, 20)); }
    while (est.valores.ALEDV1 !== "80") await new Promise(r => setTimeout(r, 10));
    return {tarda: performance.now() - t0, hueco: Math.min(...horas.slice(1).map((h, k) => h - horas[k])), nuevos: est.registros.length - antes};
  });
  ok.ok(r.tarda < 1600, `${r.tarda} ms`); ok.ok(r.hueco >= 145, `${r.hueco} ms`); ok.ok(r.nuevos <= 1, `${r.nuevos} registros`);
});

prueba("el registro avisa antes de llenarse, y parte de 1000", async p => {
  ok.equal(await p.inputValue("#registros"), "1000"); ok.match(await p.textContent("#duracion"), /33 minutos/);
  await conecta(p); await p.fill("#registros", "10"); await p.locator("#registros").blur();
  await p.getByText("El registro está casi lleno").waitFor(); await p.getByText("El registro está lleno").waitFor();
  await guardado(p, {version: undefined, registros: "100"}); await p.reload(); ok.equal(await p.inputValue("#registros"), "1000");
  await guardado(p, {registros: "100"}); await p.reload(); ok.equal(await p.inputValue("#registros"), "100");
});

/* Una placa de mentira en la red: 192.168.4.1. */
async function conRed(p, inventario) {
  await p.route("http://192.168.4.1/**", r => r.fulfill({headers: {"Access-Control-Allow-Origin": "*"}, body: r.request().url().includes("info") && inventario.info ? inventario.info : r.request().url().includes("inventario") ? inventario.lista : inventario.lista.split(",").map(c => c + "=1").join(",")}));
  await p.selectOption("#modo", "red"); await p.selectOption("#muestreo", "0.5"); await p.fill("#ip", "192.168.4.1");
  await p.click("#conectar"); await p.waitForFunction(() => est.registros.length > 1);
}
prueba("al reconectar se conservan las medidas, y con otra placa se pregunta", async p => {
  const inv = {lista: "ATEMP1,ALEDM1"};
  await conRed(p, inv); await p.click("#desconectar");
  const n = await p.evaluate(() => est.registros.length);
  await p.click("#conectar"); await p.getByText("Se conservan las medidas anteriores").waitFor();
  await p.waitForFunction(n => est.registros.length > n + 1 && est.registros[n].nota, n);
  await p.click("#desconectar"); inv.lista = "ATEMP1,ALUZA1";
  await p.click("#conectar"); await p.getByText("Hay medidas sin descargar").waitFor(); await p.click("#ventana [data-que='']");
  await p.getByText("Conexión cancelada").waitFor(); ok.ok(await p.evaluate(n => est.registros.length > n && est.elementos[1].codigo === "ALEDM1", n));
  await p.click("#conectar");
  const [d] = await Promise.all([p.waitForEvent("download"), p.click("#ventana [data-que=bajar]")]);
  ok.match(fs.readFileSync(await d.path(), "utf8"), /ATEMP1;ALEDM1/);
  await p.waitForFunction(() => est.fase === "conectado" && est.elementos[1].codigo === "ALUZA1" && est.registros.length > 0 && !est.registros.some(r => r.nota));
  // Al cerrar la página con medidas sin descargar, el navegador pregunta.
  const aviso = p.waitForEvent("dialog"); p.close({runBeforeUnload: true}).catch(() => {});
  const a = await aviso; ok.equal(a.type(), "beforeunload"); await a.dismiss();
});

prueba("se ve el nombre de la placa, y una pulsación corta llega al registro", async p => {
  const inv = {lista: "APULS1,ALEDM1", info: "NOMBRE=Grupo%203,VERSION=1.1.0"};
  await conRed(p, inv);
  await p.getByText("Conectado: Arduino UNO R4 WiFi · Grupo 3").waitFor();
  ok.equal(await p.getByText("anterior a la versión 1.1").count(), 0);
  // La placa da el 1 una sola vez, en una lectura adelantada por un cambio a mano.
  await p.selectOption("#muestreo", "2"); await p.waitForTimeout(600);
  const r = await p.evaluate(async () => {
    const pide = est.enlace.pide.bind(est.enlace), n = est.registros.length; let veces = 0;
    est.enlace.pide = async o => { await pide(o); return `APULS1=${veces++ ? 0 : 1},ALEDM1=0`; };
    est.ritmo = performance.now(); despierta();
    while (est.registros.length === n) await new Promise(r => setTimeout(r, 20));
    return {veces, v: est.registros.at(-1).v.APULS1, ahora: est.valores.APULS1};
  });
  ok.ok(r.veces >= 2); ok.equal(r.v, "1"); ok.equal(r.ahora, "0");
  await p.click("#desconectar"); delete inv.info; await p.click("#conectar");
  await p.getByText("anterior a la versión 1.1").waitFor();
});

prueba("empezar de cero borra las medidas o todo", async p => {
  await guardado(p, {placa: "A", tarjetas: {ATEMP1: {nombre: "De otro grupo"}}}); await p.reload(); await conecta(p); await p.waitForFunction(() => est.registros.length > 2);
  await p.click("#deCero"); await p.click("#ventana [data-que=medidas]"); await p.getByText("Medidas y eventos borrados").waitFor();
  ok.ok(await p.evaluate(() => est.registros.length < 3)); ok.equal(await carta(p, "ATEMP1").locator(".t-nombre").textContent(), "De otro grupo");
  await p.click("#deCero"); await Promise.all([p.waitForEvent("load"), p.click("#ventana [data-que=todo]")]);
  ok.equal(await p.evaluate(() => localStorage.getItem("panel-iot-escolar")), null); ok.equal(await p.inputValue("#muestreo"), "2");
  await conecta(p); ok.equal(await carta(p, "ATEMP1").locator(".t-nombre").textContent(), "DHT11: temperatura");
});

prueba("sigue midiendo aunque el navegador frene los temporizadores de la página", async p => {
  await p.addInitScript(() => { const s = window.setTimeout; window.setTimeout = (f, ms, ...a) => s(f, Math.max(60000, ms || 0), ...a); });
  await p.reload();
  await p.evaluate(() => { $("modo").value = "sim"; $("muestreo").value = "0.5"; $("conectar").click(); });
  // Se espera desde fuera: los temporizadores de la página, también los de Playwright, están frenados.
  for (let n = 0; n < 40 && await p.evaluate(() => est.registros.length) < 4; n++) await new Promise(r => setTimeout(r, 100));
  ok.ok(await p.evaluate(() => est.registros.length) >= 4);
});

prueba("si se suelta el cable USB, la placa se conecta sola al volver y siguen las medidas", async p => {
  await p.addInitScript(() => {
    const puerto = new EventTarget(), serie = new EventTarget(); let c;
    Object.assign(puerto, {getInfo: () => ({usbVendorId: 0x2341}), setSignals: async () => {}, close: async () => {}, open: async () => {
      puerto.readable = new ReadableStream({start(x) { c = x; }});
      puerto.writable = new WritableStream({write(d) { const o = new TextDecoder().decode(d); c.enqueue(new TextEncoder().encode(o.startsWith("inv") ? "ATEMP1,ALEDM1\n" : "ATEMP1=20,ALEDM1=0\n")); }});
    }});
    serie.requestPort = async () => puerto;
    Object.defineProperty(navigator, "serial", {value: serie, configurable: true});
    window.suelta = () => c.error(new Error("cable"));
    window.enchufa = () => { const e = new Event("connect"); Object.defineProperty(e, "target", {value: puerto}); serie.dispatchEvent(e); };
  });
  await p.reload(); await p.selectOption("#modo", "usb"); await p.selectOption("#muestreo", "0.5"); await p.click("#conectar");
  await p.waitForFunction(() => est.registros.length > 2);
  await p.evaluate(() => suelta()); await p.getByText("Se ha perdido la conexión USB").waitFor();
  const n = await p.evaluate(() => est.registros.length);
  await p.evaluate(() => enchufa()); await p.waitForFunction(n => est.fase === "conectado" && est.registros.length > n + 1 && est.registros.some(r => r.nota), n);
});

/* Un Arduino de mentira por Bluetooth. window.ble permite cortar la conexión y dejar la placa fuera de alcance. */
const falsoBluetooth = () => {
  const valores = {ATEMP1: "21.5", ALEDM1: "0"}, d = new EventTarget(); let junto = "", llega;
  window.ble = {ordenes: [], lejos: false, veces: 0, filtros: [], corta() { d.gatt.connected = false; d.dispatchEvent(new Event("gattserverdisconnected")); }};
  const avisa = t => { for (let i = 0; i < t.length; i += 20) { const b = new TextEncoder().encode(t.slice(i, i + 20)); llega?.({target: {value: new DataView(b.buffer)}}); } };
  const sale = {uuid: "6e400002", properties: {write: true}, writeValueWithResponse: async x => {
    if (!d.gatt.connected) throw new Error("GATT Server is disconnected");
    junto += new TextDecoder().decode(x); if (!junto.endsWith("\n")) return;
    const orden = junto.trim(); junto = ""; ble.ordenes.push(orden);
    const u = new URLSearchParams(orden.split("?")[1]);
    if (orden === "info") return avisa("NOMBRE=Grupo%203,VERSION=1.1.0\n");
    if (u.get("clave") !== "1234") return avisa("ERROR=CLAVE\n");
    for (const [k, v] of u) if (k in valores) valores[k] = v;
    avisa((orden.startsWith("inventario") ? Object.keys(valores).join() : Object.entries(valores).map(x => x.join("=")).join()) + "\n");
  }};
  const entra = {uuid: "6e400003", properties: {notify: true}, addEventListener: (_, f) => { llega = f; }, removeEventListener() { llega = null; }, startNotifications: async () => {}};
  d.gatt = {connected: false, connect: async () => { ble.veces++; if (ble.lejos) throw new Error("fuera de alcance"); d.gatt.connected = true; return {getPrimaryService: async () => ({getCharacteristics: async () => [entra, sale]})}; }, disconnect() { d.gatt.connected = false; }};
  Object.defineProperty(navigator, "bluetooth", {configurable: true, value: {getAvailability: async () => true, requestDevice: async o => { ble.filtros.push(o); if (o.filters && ble.nadie) throw Object.assign(new Error("cancelado"), {name: "NotFoundError"}); return d; }}});
};
prueba("Bluetooth: conecta, maneja un LED, y vuelve solo después de un corte", async p => {
  await p.addInitScript(falsoBluetooth); await p.reload();
  await p.selectOption("#modo", "ble");
  ok.equal(await p.isVisible("#clave"), true); ok.equal(await p.isVisible("#ip"), false);
  await p.evaluate(() => { ble.nadie = true; }); await p.click("#conectar");
  await p.getByText("Ver todos los aparatos Bluetooth").click();
  await p.getByText("La clave no es correcta").waitFor();
  await p.fill("#clave", "1234"); await p.evaluate(() => { ble.nadie = false; });
  await p.selectOption("#muestreo", "0.5"); await p.click("#conectar");
  await p.waitForFunction(() => est.registros.length > 1);
  ok.match(await p.textContent("#estado"), /Arduino UNO R4 WiFi · Grupo 3/);
  await carta(p, "ALEDM1").locator("[role=switch]").check(); await p.waitForFunction(() => est.valores.ALEDM1 === "1");
  const antes = await p.evaluate(() => { ble.corta(); return est.registros.length; });
  await p.getByText("Se ha perdido la conexión Bluetooth").waitFor();
  await p.waitForFunction(n => est.fase === "conectado" && est.registros.length > n + 1, antes);
  ok.ok(await p.evaluate(() => est.registros.some(r => r.nota)), "el corte queda anotado");
  // Si se desconecta a mano, no vuelve sola.
  await p.click("#desconectar"); const v = await p.evaluate(() => ble.veces); await p.waitForTimeout(1800);
  ok.equal(await p.evaluate(() => ble.veces), v); ok.equal(await p.textContent("#estado"), "Desconectado");
  // micro:bit y CyberPi no piden clave por Bluetooth.
  await p.selectOption("#placa", "M"); ok.equal(await p.inputValue("#modo"), "ble"); ok.equal(await p.isVisible("#clave"), false);
});

/* Sensores del simulador con el valor que diga la prueba. */
const mueve = (p, valores) => p.evaluate(v => {
  if (!window.fijos) { window.fijos = {}; const antes = EnlaceSimulado.prototype.valor; EnlaceSimulado.prototype.valor = function (c, k) { return window.fijos[c] ?? antes.call(this, c, k); }; }
  Object.assign(window.fijos, v);
}, valores);
const espera = (p, codigo, valor) => p.waitForFunction(([c, v]) => est.valores[c] === v, [codigo, valor]);

prueba("el nivel básico no enseña lo avanzado, salvo lo que ya se usa", async p => {
  await mueve(p, {ATEMP1: "20"}); await conecta(p);
  const led = carta(p, "ALEDM1"), opciones = () => p.$$eval("#ventana .op option", l => l.map(o => o.value));
  ok.equal(await p.inputValue("#nivel"), "basico");
  ok.equal(await p.locator(".t-calibra:visible").count(), 0);
  await led.locator(".t-alerta").click(); await p.selectOption("#ventana .sensor", "ATEMP1");
  ok.deepEqual(await opciones(), ["<", "<=", ">", ">=", "==", "!=", "entre", "fuera"]);
  ok.equal(await p.locator("#tiempos").isVisible(), false); ok.equal(await p.locator("#ventana .suelta").count(), 0);
  await p.click("#ventana [data-cierra]");
  await p.selectOption("#nivel", "avanzado");
  ok.ok(await p.locator(".t-calibra:visible").count() > 3);
  await led.locator(".t-alerta").click(); await p.selectOption("#ventana .sensor", "ATEMP1");
  ok.ok((await opciones()).includes("sube"));
  await p.selectOption("#ventana .op", ">="); await p.fill("#ventana input.val", "27"); await p.fill("#ventana .suelta", "30");
  await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /menor que el primero/);
  await p.fill("#ventana .suelta", "24"); await p.selectOption("#envios fieldset:last-child select", "fijo"); await p.selectOption("#envios fieldset:last-child .val", "0");
  await p.click("#ventana .principal");
  await led.getByText("hasta que baje a 24 °C · ahora 20 °C").waitFor();
  await mueve(p, {ATEMP1: "27"}); await espera(p, "ALEDM1", "1"); await led.getByText(/Último cambio: .*encendido/).waitFor();
  await mueve(p, {ATEMP1: "25"}); await espera(p, "ATEMP1", "25"); await p.waitForTimeout(700); await espera(p, "ALEDM1", "1");
  await mueve(p, {ATEMP1: "24"}); await espera(p, "ALEDM1", "0");
  await p.selectOption("#nivel", "basico"); await led.locator(".t-alerta").click();
  ok.equal(await p.inputValue("#ventana .suelta"), "24"); ok.equal(await p.locator("#tiempos").isVisible(), false);
});

prueba("un botón enciende durante un tiempo, y otro enciende y apaga", async p => {
  await mueve(p, {MBOTA1: "0"}); await p.selectOption("#nivel", "avanzado"); await conecta(p, "M");
  const pulsa = async () => { await mueve(p, {MBOTA1: "1"}); await espera(p, "MBOTA1", "1"); await mueve(p, {MBOTA1: "0"}); await espera(p, "MBOTA1", "0"); };
  const led = carta(p, "MLEDM1"); await led.locator(".t-alerta").click();
  await p.selectOption("#ventana .sensor", "MBOTA1"); await p.selectOption("#ventana .op", "activa");
  ok.equal(await p.locator("#ventana .cv").count(), 0); ok.equal(await p.locator("#espera").isVisible(), false);
  const no = "#envios fieldset:last-child";
  await p.fill("#dura", "2"); await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /al terminar/);
  await p.selectOption(no + " select", "fijo"); await p.selectOption(no + " .val", "0"); await p.fill("#dura", "");
  ok.ok(await p.locator("#avisoCambio").isVisible()); await p.fill("#dura", "2"); ok.equal(await p.locator("#avisoCambio").isVisible(), false);
  await p.click("#ventana .principal"); await led.getByText("pasa a pulsado").waitFor(); await p.waitForFunction(() => est.memoria.MLEDM1?.antes);
  const t = await p.evaluate(() => performance.now()); await pulsa(); await espera(p, "MLEDM1", "1"); await espera(p, "MLEDM1", "0");
  const duro = await p.evaluate(t => performance.now() - t, t); ok.ok(duro > 1800 && duro < 4500, String(duro));
  await led.locator(".t-alerta").click(); ok.equal(await p.inputValue("#dura"), "2");
  await p.selectOption("#envios fieldset:first-child select", "cambia");
  ok.equal(await p.locator(no).isVisible(), false); ok.equal(await p.locator("#dura").isVisible(), false);
  await p.click("#ventana .principal"); await p.waitForTimeout(600);
  await pulsa(); await espera(p, "MLEDM1", "1"); await p.waitForTimeout(700); await espera(p, "MLEDM1", "1"); await pulsa(); await espera(p, "MLEDM1", "0");
});

prueba("calibrar cambia la tarjeta, avisa y deja las reglas en pausa", async p => {
  await mueve(p, {MHSUE1: "200"}); await p.selectOption("#nivel", "avanzado"); await conecta(p, "M");
  await carta(p, "MBOMB1").locator(".t-alerta").click(); await p.selectOption("#ventana .sensor", "MHSUE1"); await p.selectOption("#ventana .op", "<"); await p.fill("#ventana input.val", "300");
  await p.fill("#envios fieldset:first-child .val", "50"); await p.click("#ventana .principal"); await espera(p, "MBOMB1", "50");
  const suelo = carta(p, "MHSUE1"); await suelo.locator(".t-calibra").click();
  await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /cuatro casillas/);
  await p.click("#ventana fieldset:nth-of-type(1) .usa"); ok.equal(await p.inputValue("#ventana fieldset:nth-of-type(1) .lee"), "200");
  await p.fill("#ventana fieldset:nth-of-type(1) .es", "0"); await p.fill("#ventana fieldset:nth-of-type(2) .lee", "800"); await p.fill("#ventana fieldset:nth-of-type(2) .es", "100"); await p.fill("#unidad", "%");
  await p.click("#ventana .principal"); await p.getByText(/reglas de «Bomba de agua/).waitFor(); await p.click("#ventana [data-que=si]");
  await espera(p, "MHSUE1", "0"); ok.equal(await p.evaluate(() => est.parado), true); ok.equal(await p.locator("#pausar").textContent(), "Activar las reglas");
  await mueve(p, {MHSUE1: "500"}); await suelo.locator("strong").getByText("50 %").waitFor();
  ok.equal(await p.evaluate(() => est.registros.at(-1).v.MHSUE1), "500"); ok.match(await suelo.locator(".t-escala").textContent(), /Mín. 0Máx. 100/);
  await suelo.locator(".t-alerta").click(); await p.selectOption("#ventana .op", "entre"); await p.fill("#ventana .val", "60"); await p.fill("#ventana .val2", "40");
  await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /mayor que el primero/);
  await p.fill("#ventana .val", "40"); await p.fill("#ventana .val2", "60"); await p.fill("#ventana .txt", "Riego correcto"); await p.click("#ventana .principal"); await suelo.getByText("Riego correcto").waitFor();
  await suelo.locator(".t-ctrl select").selectOption("grafica"); await suelo.locator(".umbral").nth(1).waitFor({state: "attached"});
  await p.reload(); await mueve(p, {MHSUE1: "500"}); await conecta(p, "M"); await suelo.locator("strong").getByText("50 %").waitFor();
});

prueba("simulador: un sensor se mueve a mano, se queda sin dato y la placa se calla", async p => {
  await conecta(p); const t = carta(p, "ATEMP1"), b = n => t.locator(".t-sim button").getByText(n);
  ok.equal(await b("Automático").getAttribute("aria-pressed"), "true");
  await t.locator(".t-sim input").fill("40"); await espera(p, "ATEMP1", "40"); ok.equal(await b("A mano").getAttribute("aria-pressed"), "true");
  await b("Sin dato").click(); await espera(p, "ATEMP1", ""); await b("Sin dato").click(); await espera(p, "ATEMP1", "40");
  await carta(p, "APULS1").locator(".t-sim input").check(); await espera(p, "APULS1", "1");
  await p.check("#muda"); await p.waitForFunction(() => est.fallos >= 2); await p.click("#automatico"); await p.waitForFunction(() => !est.fallos && est.valores.ATEMP1 !== "40");
  ok.equal(await p.locator("#muda").isChecked(), false);
  await p.click("#desconectar"); ok.equal(await p.locator(".t-sim:visible").count(), 0); ok.equal(await p.locator("#barraSim").isVisible(), false);
});

prueba("escenario: con una regla, la bomba riega el huerto", async p => {
  await p.selectOption("#placa", "C"); await p.selectOption("#modo", "sim"); ok.ok(await p.locator("#kit").isVisible());
  await p.selectOption("#escenario", "huerto"); ok.equal(await p.locator("#kit").isVisible(), false);
  await conecta(p, "C"); ok.equal(await p.locator(".tarjeta").count(), 4); ok.match(await p.textContent("#mensaje"), /la bomba la riega/);
  await p.evaluate(() => { est.enlace.modelo.humedad = 30.2; est.tarjetas.CBOMB1 = limpiaTarjeta({modo: "reglas", reglas: [{union: "Y", sensor: "CHSUE1", op: "<", valor: "30", suelta: "33"}], si: {tipo: "fijo", valor: "100"}, no: {tipo: "fijo", valor: "0"}}); olvida(); });
  await espera(p, "CBOMB1", "100"); await espera(p, "CBOMB1", "0"); ok.ok(await p.evaluate(() => +est.valores.CHSUE1 >= 33));
  await p.click("#desconectar"); await p.selectOption("#placa", "A"); await p.selectOption("#escenario", "robot"); await conecta(p);
  ok.equal(await carta(p, "AAANA1").locator(".t-nombre").textContent(), "Motor"); ok.match(await carta(p, "AAANA1").locator(".t-cod").textContent(), /genérico/);
});

prueba("un CSV se reproduce a su ritmo y las reglas usan su hora", async p => {
  const t0 = new Date(2026, 11, 31, 10, 0, 0).getTime(), csv = "fecha,segundos,ATEMP1,ALEDM1,nota\n" + Array.from({length: 12}, (_, i) => `${new Date(t0 + i * 2000).toISOString()},${i * 2},${i < 4 ? 20 : 30},0,`).join("\n");
  await p.evaluate(() => { est.tarjetas.ALEDM1 = limpiaTarjeta({modo: "reglas", reglas: [{union: "Y", sensor: "ATEMP1", op: ">", valor: "25"}], si: {tipo: "fijo", valor: "1"}, no: {tipo: "fijo", valor: "0"}, espera: 4}); });
  await p.selectOption("#modo", "csv"); ok.equal(await p.locator("#placa").isVisible(), false);
  const abre = async (name, texto) => { const [f] = await Promise.all([p.waitForEvent("filechooser"), p.click("#conectar")]); await f.setFiles({name, mimeType: "text/csv", buffer: Buffer.from(texto)}); };
  await abre("malo.csv", "a;b\n1;2"); await p.getByText(/no tiene datos del panel/).waitFor();
  await abre("aula.csv", csv); await p.getByText("Reproduciendo: aula.csv").waitFor(); await p.getByText("Medida 1 de 12").waitFor();
  ok.equal(await p.locator(".t-sim:visible").count(), 0);
  await p.click("#pausar"); await p.click("#unPaso"); await p.getByText("Medida 2 de 12").waitFor(); await p.waitForTimeout(700); ok.equal(await p.evaluate(() => est.registros.length), 2);
  await p.selectOption("#velocidad", "10"); await p.click("#reproduce"); await p.getByText("fin del archivo").waitFor();
  // Se cumple desde la medida 5 (8 s) y espera 4 segundos del archivo.
  ok.deepEqual(await p.evaluate(t0 => [est.registros.length, (est.ultimo.ALEDM1.t - t0) / 1000, est.registros.at(-1).t - t0], t0), [12, 12, 22000]);
  await espera(p, "ALEDM1", "1"); ok.ok(await p.locator("#reproduce").isDisabled());
  await p.click("#otraVez"); await p.getByText("Medida 1 de 12").waitFor(); ok.equal(await p.evaluate(() => est.registros.length), 1);
});

prueba("gráficas: estadística, intervalo, pausa, marca, comparación e imagen", async p => {
  await conecta(p);
  await p.evaluate(() => { est.registros = [...Array.from({length: 80}, (_, i) => ({t: Date.now() - 400000 + i * 4500, v: {...est.registros[0].v, ATEMP1: String(20 + i % 5)}})), ...est.registros]; });
  const t = carta(p, "ATEMP1"), medidas = async () => +/Medidas ([\d.]+)/.exec(await t.locator(".t-datos").textContent())[1];
  await t.locator(".t-ctrl select").selectOption("grafica");
  ok.match(await t.locator(".t-datos").textContent(), /Mín\. \d.*Máx\. \d.*Media \d/); ok.ok(await medidas() > 80);
  ok.doesNotMatch(await t.locator(".t-datos").textContent(), /Mediana/);
  await p.selectOption("#nivel", "avanzado"); ok.match(await t.locator(".t-datos").textContent(), /Mediana.*Desv\. típica/);
  await p.selectOption("#intervalo", "60"); ok.ok(await medidas() < 40);
  await p.click("#pausaGrafica");
  const n = await medidas(), total = await p.evaluate(() => est.registros.length);
  await p.waitForFunction(x => est.registros.length > x + 1, total); ok.equal(await medidas(), n, "en pausa no cambia, aunque se siga midiendo");
  await p.click("#pausaGrafica"); await p.waitForFunction(() => !est.foto);
  await p.click("#marcaAhora"); await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /Escribe/);
  await p.fill("#textoMarca", "<b>Abrimos</b>"); await p.keyboard.press("Enter");
  await t.locator(".senal").waitFor({state: "attached"}); ok.match(await t.locator(".senala").textContent(), /<b>Abrimos/);
  await p.click("#compara");
  for (const c of ["ATEMP1", "AHUME1", "APULS1", "ALEDM1"]) await p.check(`#ventana [value=${c}]`);
  ok.ok(await p.locator("#ventana [value=ALUZA1], #ventana .elige input:not(:checked)").first().isDisabled());
  await p.click("#ventana .principal");
  ok.equal(await p.locator("#comparada .nombre").count(), 4);
  await p.locator("#comparada svg").focus(); await p.keyboard.press("ArrowLeft"); await p.keyboard.press("ArrowLeft");
  ok.match(await p.textContent("#comparada .momento"), /\d:\d\d:\d\d/);
  for (const boton of ["#imagenComparar", ".tarjeta[data-c=ATEMP1] .t-imagen"]) {
    const [d] = await Promise.all([p.waitForEvent("download"), p.click(boton)]), b = fs.readFileSync(await d.path());
    ok.match(d.suggestedFilename(), /^(comparacion|grafica-ATEMP1)-arduino-.*\.png$/); ok.equal(b.toString("latin1", 1, 4), "PNG"); ok.equal(b.readUInt32BE(16), 1520);
    if (process.env.CAPTURAS) fs.copyFileSync(await d.path(), `${process.env.CAPTURAS}/${d.suggestedFilename().split("-arduino")[0]}.png`);
  }
  if (process.env.CAPTURAS) { await p.locator("#s3").screenshot({path: process.env.CAPTURAS + "/s3.png", clip: undefined}); await p.setViewportSize({width: 375, height: 800}); await p.waitForTimeout(700); await p.locator("#comparada").screenshot({path: process.env.CAPTURAS + "/movil.png"}); ok.ok(await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)); }
  // La elección se recuerda al volver a abrir la página.
  await p.evaluate(() => { est.sinBajar = false; }); await p.reload(); await conecta(p); await p.waitForFunction(() => est.registros.length > 1);
  await p.locator("#comparada .nombre").first().waitFor(); ok.equal(await p.locator("#comparada .nombre").count(), 4); ok.equal(await p.inputValue("#intervalo"), "60");
  await p.click("#quitaComparar"); ok.ok(await p.locator("#comparada").isHidden());
});

prueba("eventos: a mano, parada y descarga", async p => {
  await conecta(p);
  await carta(p, "ALEDM1").locator("[role=switch]").check(); await p.click("#parar");
  await p.click("#verEventos");
  const texto = await p.textContent("#ventana tbody");
  ok.match(texto, /Parar todo.*encendido.*A mano.*Conectado|Parar todo.*encendido.*A mano/s);
  const [d] = await Promise.all([p.waitForEvent("download"), p.click("#bajaEventos")]);
  ok.match(d.suggestedFilename(), /^eventos-arduino/); ok.match(fs.readFileSync(await d.path(), "utf8"), /;Parar todo;A mano\r\n/);
  if (process.env.CAPTURAS) await p.locator("#ventana").screenshot({path: process.env.CAPTURAS + "/eventos.png"});
});

prueba("ordenar las tarjetas: botones, fijar y arrastrar, y el orden se recuerda", async p => {
  await conecta(p);
  const orden = () => p.evaluate(() => [...document.querySelectorAll("#tarjetas > .tarjeta")].map(x => x.dataset.c));
  const [a, b, c, d] = await orden();
  ok.ok(await carta(p, a).locator(".t-orden").isHidden()); await p.click("#ordena");
  if (process.env.CAPTURAS) await carta(p, a).screenshot({path: process.env.CAPTURAS + "/orden.png"});
  await carta(p, a).locator(".despues").click(); ok.deepEqual((await orden()).slice(0, 3), [b, a, c]);
  ok.ok(await carta(p, a).locator(".despues").evaluate(x => x === document.activeElement)); ok.match(await p.textContent("#textoGraf"), /puesto 2 de/);
  await carta(p, c).locator(".fija").click(); ok.deepEqual((await orden()).slice(0, 3), [c, b, a]);
  ok.ok(await carta(p, b).locator(".antes").isDisabled(), "no pasa por delante de una fijada");
  await p.setViewportSize({width: 1100, height: 1700});
  await carta(p, b).scrollIntoViewIfNeeded();
  const asa = await carta(p, d).locator(".t-asa").boundingBox(), fin = await carta(p, b).boundingBox();
  await p.mouse.move(asa.x + 20, asa.y + 20); await p.mouse.down(); await p.mouse.move(fin.x + 60, fin.y + 60, {steps: 12}); await p.mouse.up();
  ok.deepEqual((await orden()).slice(0, 4), [c, d, b, a]);
  const todo = await orden(); await p.evaluate(() => { est.sinBajar = false; }); await p.reload(); await conecta(p); ok.deepEqual(await orden(), todo);
});

prueba("proyector: valor, gráfica y alerta a pantalla completa, y Escape", async p => {
  await guardado(p, {placa: "A", tarjetas: {ATEMP1: {alertas: [{op: ">", valor: "1", icono: "aviso", texto: "Por encima"}]}}}); await p.reload(); await conecta(p);
  await p.waitForFunction(() => est.registros.length > 4);
  await carta(p, "ATEMP1").locator(".t-amplia").click(); await p.locator("#ampliada .linea").waitFor();
  ok.match(await p.textContent("#va"), /°C/); ok.match(await p.textContent("#ampliada .t-alertas"), /Por encima/);
  ok.ok(await p.evaluate(() => $("ampliada").scrollHeight <= innerHeight + 1 && $("ampliada").scrollWidth <= innerWidth), "cabe sin desplazar");
  if (process.env.CAPTURAS) await p.screenshot({path: process.env.CAPTURAS + "/proyector.png"});
  await p.evaluate(() => { if (document.fullscreenElement) document.exitFullscreen(); else $("ampliada").close(); });
  await p.waitForFunction(() => !$("ampliada").open);
  for (const c of ["ALEDM1", "AOLED1", "AMICO1"]) { await carta(p, c).locator(".t-amplia").click(); await p.locator("#ampliada .act").waitFor(); if (process.env.CAPTURAS) await p.screenshot({path: `${process.env.CAPTURAS}/proy-${c}.png`}); await p.click("#cierraAmpliada"); await p.waitForFunction(() => !$("ampliada").open && !document.fullscreenElement); }
});

prueba("hoja con QR: se imprime sola y no guarda la contraseña", async p => {
  await p.clock.install(); await p.reload();
  await p.evaluate(() => { window.print = () => { window.impreso = document.body.className; }; });
  await p.selectOption("#placa", "C"); await p.fill("#ip", "192.168.4.1"); await p.fill("#clave", "abcd");
  await p.click("#hojaQr"); await p.click("#ventana .principal"); ok.match(await p.textContent("#ventana .error"), /nombre de la WiFi/);
  await p.fill("#hNombre", "Grupo <3>"); await p.fill("#hRed", "CyberPi-01"); await p.fill("#hContrasena", "1234"); await p.click("#ventana .principal");
  ok.match(await p.textContent("#ventana .error"), /8 letras/);
  await p.fill("#hContrasena", "secreta-88"); await p.locator("#ventana .muestraQr svg").waitFor();
  if (process.env.CAPTURAS) await p.locator("#ventana").screenshot({path: process.env.CAPTURAS + "/hoja-ventana.png"});
  await p.click("#ventana .principal"); ok.equal(await p.evaluate(() => window.impreso), "imprime");
  await p.emulateMedia({media: "print"});
  const texto = await p.locator("body").innerText(); ok.match(texto, /Grupo <3>/); ok.match(texto, /secreta-88/); ok.match(texto, /192\.168\.4\.1/); ok.doesNotMatch(texto, /Inventario|Conectar\n/);
  if (process.env.CAPTURAS) { await p.setViewportSize({width: 680, height: 960}); await p.screenshot({path: process.env.CAPTURAS + "/hoja.png"}); }
  ok.equal(await p.evaluate(() => getComputedStyle($("hoja")).padding), "37.7953px");
  const pdf = await p.pdf({format: "A4", preferCSSPageSize: true}); if (process.env.CAPTURAS) require("fs").writeFileSync(process.env.CAPTURAS + "/hoja.pdf", pdf);
  const hojas = pdf.toString("latin1").match(/\/Type\s*\/Page\b/g).length; ok.equal(hojas, 1);
  await p.clock.fastForward(61000); ok.equal(await p.textContent("#hoja"), "");
  ok.doesNotMatch(await p.evaluate(() => JSON.stringify(localStorage)), /secreta/);
  await p.emulateMedia({media: null}); await p.selectOption("#placa", "M"); ok.ok(await p.locator("#hojaQr").isHidden(), "la micro:bit no tiene WiFi");
});

prueba("solo mirar: pide los datos con mira=1, sin mandos, y avisa con programas anteriores", async p => {
  const pedidas = []; p.on("request", r => { if (r.url().startsWith("http")) pedidas.push(new URL(r.url()).search); });
  await guardado(p, {placa: "A", modo: "red", ip: "192.168.4.1", tarjetas: {ALEDM1: {modo: "reglas", si: {tipo: "fijo", valor: "1"}}}}); await p.reload();
  await p.check("#mira"); const inv = {lista: "APULS1,ALEDM1", info: "NOMBRE=Grupo%203,VERSION=1.2.0"}; await conRed(p, inv);
  await p.getByText("Solo mirar: Arduino UNO R4 WiFi · Grupo 3").waitFor(); ok.ok(await p.getByText("Solo mirar: la placa la maneja otro equipo").isVisible());
  await p.waitForFunction(() => est.registros.length > 1);
  ok.ok(await p.locator("#parar").isHidden()); ok.ok(await p.locator("#pausar").isHidden()); ok.ok(await carta(p, "ALEDM1").locator("[data-modo=manual]").isDisabled());
  ok.doesNotMatch(await p.textContent("#mensaje"), /anterior al 1\.2/);
  await p.click("#desconectar"); ok.ok(pedidas.filter(Boolean).every(x => x.includes("mira=1"))); ok.ok(pedidas.some(x => x === "?mira=1")); ok.ok(!pedidas.some(x => x.includes("ALEDM1")));
  inv.info = "NOMBRE=,VERSION=1.1.0"; await p.click("#conectar"); await p.getByText("anterior al 1.2").waitFor();
  await p.click("#desconectar"); await p.selectOption("#modo", "sim"); ok.ok(await p.locator("#casillaMira").isHidden());
});
