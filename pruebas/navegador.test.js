/* Recorrido completo con el simulador en Chromium. Necesita Playwright.
   Con la variable PAGINA se puede probar otro archivo, como el de una versión anterior. */
const test = require("node:test"), ok = require("node:assert/strict"), fs = require("fs"), path = require("path");
const {chromium} = require("playwright");
const PAGINA = "file://" + path.resolve(process.env.PAGINA || path.join(__dirname, "../panel-iot.html"));

let nav;
test.before(async () => { nav = await chromium.launch(); });
test.after(() => nav.close());

/* Cada prueba usa una ventana limpia y falla si la página da un error o intenta salir a la red. */
const prueba = (nombre, hace, opciones = {}) => test(nombre, opciones, async () => {
  const c = await nav.newContext({locale: "es-ES", timezoneId: "Europe/Madrid", acceptDownloads: true, viewport: {width: 1100, height: 900}});
  const p = await c.newPage(), fallos = [];
  p.setDefaultTimeout(8000);
  p.on("pageerror", e => fallos.push(e.message));
  p.on("request", r => { if (!/^(file|blob|data):/.test(r.url())) fallos.push("petición a " + r.url()); });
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
  const [d] = await Promise.all([p.waitForEvent("download"), p.click(boton)]);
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
  await p.click("#parar"); await vale("1");
});

prueba("nombre, color y alerta se guardan al recargar la página", async p => {
  await conecta(p);
  const t = carta(p, "ATEMP1");
  await t.locator(".t-nombre").click(); await p.keyboard.type("Aula"); await p.click("#t3");
  await t.locator(".t-color").click(); await p.click("#ventana [data-color='#dcebfb']"); await p.click("#ventana [data-cierra]");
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

const sinAverias = process.env.PAGINA ? "esta página no es la del repositorio" : false;
prueba("un sensor sin dato y una placa que no contesta se ven en la página", async p => {
  await conecta(p);
  await p.evaluate(() => { est.enlace.averias.sinDato.add("ATEMP1"); });
  await carta(p, "ATEMP1").locator(".t-pie").getByText("sin dato").waitFor();
  await p.evaluate(() => { est.enlace.averias.muda = true; });
  await p.getByText("La placa ha dejado de contestar").waitFor();
  await p.evaluate(() => { est.enlace.averias.muda = false; });
  await p.getByText("La placa vuelve a contestar").waitFor();
}, {skip: sinAverias});
