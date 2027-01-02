/* Hace las capturas de la guía visual con el simulador de panel-iot.html.
   Uso: node docs/fuente/capturas.js   (necesita Playwright con Chromium) */
const {chromium} = require("playwright");
const {execFileSync} = require("child_process");
const fs = require("fs"), path = require("path");
const RAIZ = path.resolve(__dirname, "../.."), SALIDA = path.join(RAIZ, "docs/imagenes/guia-visual");
const EMPIEZA = Date.now();   // solo se comprimen las capturas de esta vez
const PAGINA = "file://" + path.join(RAIZ, "panel-iot.html");

(async () => {
  const nav = await chromium.launch();
  const abre = async (ancho = 1100, alto = 1500, extra = {}) => {
    const c = await nav.newContext({viewport: {width: ancho, height: alto}, deviceScaleFactor: 2, locale: "es-ES", timezoneId: "Europe/Madrid", acceptDownloads: true, ...extra});
    const p = await c.newPage();
    p.on("pageerror", e => console.error("ERROR EN LA PÁGINA:", e.message));
    // Una placa inventada en 192.168.4.1 y otra con clave en 192.168.4.27. Las demás direcciones no contestan.
    await p.route(/^http:\/\/192\.168\./, r => {
      const u = new URL(r.request().url()), h = {"Access-Control-Allow-Origin": "*"};
      if (u.pathname === "/info" && ["192.168.4.1", "192.168.4.27"].includes(u.hostname)) return r.fulfill({headers: h, body: `NOMBRE=Grupo%20${u.hostname.endsWith("27") ? 3 : 1},VERSION=1.2.0`});
      if (u.hostname === "192.168.4.27" && u.searchParams.get("clave") !== "1234") return r.fulfill({headers: h, body: "ERROR=CLAVE"});
      if (["192.168.4.1", "192.168.4.27"].includes(u.hostname)) return r.fulfill({headers: h, body: u.pathname === "/inventario" ? "ATEMP1,ALUZA1,ALEDM1" : "ATEMP1=21.5,ALUZA1=430,ALEDM1=0"});
      return r.abort();
    });
    // Chromium para Linux no ofrece Bluetooth: se declara para que la página se vea como en Chrome normal.
    await p.addInitScript(() => { if (!navigator.bluetooth) Object.defineProperty(navigator, "bluetooth", {value: {getAvailability: async () => true}}); });
    await p.goto(PAGINA);
    await p.addStyleTag({content: `.gv{position:absolute;z-index:99;display:grid;place-items:center;width:26px;height:26px;border-radius:50%;background:#b3261e;color:#fff;font:700 14px/1 Inter,sans-serif;box-shadow:0 0 0 2px #fff;pointer-events:none}`});
    return p;
  };
  // Foto de la zona que ocupan los selectores. marcas: selectores numerados en orden, en su esquina superior derecha; [selector, dx, dy] mide desde la izquierda.
  const foto = async (p, nombre, sel, {marcas = [], margen = 14} = {}) => {
    const lista = [].concat(sel);
    const caja = await p.evaluate(({lista, marcas, margen}) => {
      const busca = s => { const e = document.querySelector(s); if (!e) throw new Error("No está: " + s); return e; };
      const d = document.querySelector("dialog[open]"), base = d ? d.getBoundingClientRect() : null;
      marcas.forEach((m, i) => {
        const der = typeof m === "string", s = der ? m : m[0], r = busca(s).getBoundingClientRect(), dx = der ? r.width - 14 : m[1], dy = der ? -12 : m[2], b = document.createElement("div");
        b.className = "gv"; b.textContent = i + 1;
        b.style.left = (base ? r.left - base.left + d.scrollLeft : r.left + scrollX) + dx + "px";
        b.style.top = (base ? r.top - base.top + d.scrollTop : r.top + scrollY) + dy + "px";
        (d || document.body).append(b);
      });
      if (d) { scrollTo(0, 0); margen = 8; }
      const rs = lista.map(s => busca(s).getBoundingClientRect());
      const x = Math.max(0, Math.min(...rs.map(r => r.left)) + scrollX - margen), y = Math.max(0, Math.min(...rs.map(r => r.top)) + scrollY - margen);
      return {x, y, width: Math.min(innerWidth, Math.max(...rs.map(r => r.right)) + scrollX + margen) - x, height: Math.max(...rs.map(r => r.bottom)) + scrollY + margen - y};
    }, {lista, marcas, margen});
    const hayVentana = await p.evaluate(() => { const d = document.querySelector("dialog[open]"); if (d) scrollTo(0, 0); return !!d; });
    await p.screenshot({path: path.join(SALIDA, nombre + ".png"), clip: caja, fullPage: !hayVentana});
    await p.evaluate(() => document.querySelectorAll(".gv").forEach(e => e.remove()));
  };
  const S1 = "section[aria-labelledby=t1]", T = c => `.tarjeta[data-c=${c}]`;
  const conecta = async (p, placa, kit) => {
    await p.selectOption("#placa", placa); await p.selectOption("#modo", "sim");
    if (kit) await p.selectOption("#kit", kit);
    await p.selectOption("#muestreo", "1");
    await p.click("#conectar"); await p.waitForFunction(() => est.registros.length > 0);
  };
  // Fija el valor de algunos sensores del simulador, para que las capturas cuenten siempre lo mismo.
  const fija = (p, v) => p.evaluate(v => { const e = est.enlace, o = e.valor; e.valor = function (c, k) { return c in v ? v[c] : o.call(this, c, k); }; }, v);
  const lee = async p => { const n = await p.evaluate(() => est.registros.at(-1)?.t); await p.waitForFunction(n => est.registros.at(-1)?.t !== n, n); await p.waitForTimeout(350); };
  const ver = (p, codigos) => p.evaluate(cs => { for (const e of est.elementos) cs.includes(e.codigo) ? est.ocultos.delete(e.codigo) : est.ocultos.add(e.codigo); pintaInventario(); pintaValores(); }, codigos);
  const quieto = p => p.mouse.move(2, 2);

  const demo = ["ATEMP1", "AHUME1", "ALUZA1", "ALEDM1", "ALEDV1", "AZACT1"];
  const principal = async () => {
    /* ---------- 1. Conexión ---------- */
    const p = await abre();
    await foto(p, "01-inicio", ["header", "footer"], {margen: 0, marcas: [["header h1", 230, -2], ["#estado", -34, 0], S1, ["footer .ancho", 24, 6]]});
    await foto(p, "02-conexion-red", S1, {marcas: ["#placa", "#modo", "#ip", "#clave", "#muestreo", "#registros", "#nivel", ["#busqueda summary", 268, 0], ["#casillaMira", 560, 0], "#conectar", "#desconectar", "#cargarControl", "#bajarControl", "#bajarDatos", "#hojaQr", "#deCero", "#mensaje"]});
    await p.selectOption("#modo", "usb"); await foto(p, "03-conexion-usb", S1);
    await p.selectOption("#placa", "C"); await p.selectOption("#modo", "sim"); await foto(p, "05-conexion-simulador", S1);
    await p.selectOption("#placa", "A"); await p.selectOption("#modo", "red");
    await p.click("#busqueda summary"); await p.fill("#prefijo", "192.168.4"); await p.click("#buscar");
    await p.waitForSelector("#hallazgos button"); await quieto(p);
    await foto(p, "06-buscar-ip", S1, {marcas: ["#prefijo", "#buscar", ["#avance", 112, -4], "#hallazgos button"]});
    await p.click("#busqueda summary");
    await p.fill("#ip", "192.168.4.27"); await p.fill("#clave", "9999"); await p.click("#conectar"); await p.waitForSelector("#mensaje.mal"); await quieto(p);
    await foto(p, "07-clave-incorrecta", ["header", S1], {margen: 0});
    await p.fill("#ip", "192.168.4.99"); await p.click("#conectar"); await p.waitForFunction(() => $("mensaje").textContent.startsWith("No se llega")); await quieto(p);
    await foto(p, "08-no-se-llega", ["header", S1], {margen: 0});

    await p.selectOption("#modo", "usb");
    await p.click("#conectar"); await p.waitForSelector("#todosPuertos:visible"); await quieto(p); await foto(p, "04-usb-sin-puerto", S1);

    /* ---------- 2. Inventario ---------- */
    await p.selectOption("#modo", "sim"); await p.click("#conectar"); await p.waitForTimeout(120); await quieto(p);
    await foto(p, "09-conectando", ["header", S1], {margen: 0});
    await p.waitForFunction(() => est.registros.length > 0); await p.selectOption("#muestreo", "1");
    await foto(p, "10-conectado", ["header", S1], {margen: 0});
    await foto(p, "11-inventario", "#s2", {marcas: ["#filtros", "#marcar", "#desmarcar", ["#s2 thead", 420, 8], ["#lista tr:first-child .ver input", 26, -2], ["#pie", 640, -2], ["#s2 .plegar", -20, 8]]});
    await p.click("#filtros [data-f=A]"); await p.click("[data-orden=nombre]"); await quieto(p); await foto(p, "12-inventario-filtrado", "#s2");
    await p.click("#filtros [data-f='']"); await p.click("[data-orden=nombre]"); await p.click("[data-orden=nombre]");
    await p.click("#desmarcar"); await quieto(p); await p.waitForTimeout(300); await foto(p, "13-sin-tarjetas", "#s3");

    /* ---------- 3. Tarjetas de sensores ---------- */
    await fija(p, {ALUZA1: "180", ATEMP1: "27.4", APULS1: "1", APOTE1: "640"});
    await ver(p, demo); await lee(p);
    await p.click("#s2 .plegar"); await p.waitForTimeout(400); await quieto(p);
    await foto(p, "14-plegado", ["#s2", "#barra3"]);
    await foto(p, "15-tarjetas", "#s3", {marcas: ["#parar", T("ATEMP1"), T("ALEDM1")]});
    await foto(p, "16-tarjeta-sensor", T("ATEMP1"), {marcas: [[T("ATEMP1") + " .t-nombre", 180, 2], [T("ATEMP1") + " .t-cod", 62, 0], T("ATEMP1") + " .t-amplia", T("ATEMP1") + " .t-pinta", T("ATEMP1") + " select", T("ATEMP1") + " .t-alerta", [T("ATEMP1") + " .t-vista", 0, 50], T("ATEMP1") + " .t-sim", [T("ATEMP1") + " .t-pie", 190, 26]]});
    await p.click(T("ATEMP1") + " .t-nombre"); await p.fill(T("ATEMP1") + " .t-id input", "Calor en clase"); await foto(p, "17-cambiar-nombre", T("ATEMP1"));
    await p.click("#t3"); await foto(p, "18-nombre-cambiado", T("ATEMP1"));
    await p.click(T("AHUME1") + " .t-pinta"); await quieto(p); await foto(p, "19-color", "#ventana");
    await p.click("[data-color='#dcebfb']"); await p.click("[data-cierra]"); await foto(p, "20-color-cambiado", T("AHUME1"));
    // Alertas
    await p.click(T("ATEMP1") + " .t-alerta");
    await p.selectOption("#reglas .op", ">"); await p.fill("#reglas .val", "26"); await p.check("#reglas [value=sol]", {force: true}); await p.fill("#reglas .txt", "Hace mucho calor");
    await quieto(p);
    await foto(p, "21-alertas", "#ventana", {marcas: ["#reglas .op", "#reglas .val", "#reglas .iconos", "#reglas .txt", "#reglas .quitar", "#otraAlerta", "#escMin", "#ventana .botones .principal"]});
    await p.fill("#reglas .val", ""); await p.click("#ventana .botones .principal"); await foto(p, "22-alerta-error", "#ventana");
    await p.fill("#reglas .val", "26"); await p.click("#ventana .botones .principal"); await quieto(p); await p.waitForTimeout(200);
    await foto(p, "23-alerta-activa", T("ATEMP1"));

    /* ---------- 4. Actuadores y reglas ---------- */
    await p.click(T("ALEDM1") + " .interruptor input"); await lee(p); await lee(p); await quieto(p);
    await foto(p, "24-tarjeta-actuador", T("ALEDM1"), {marcas: [T("ALEDM1") + " .t-alerta", [T("ALEDM1") + " .t-vista", 0, 50], T("ALEDM1") + " [data-modo=manual]", T("ALEDM1") + " [data-modo=reglas]", T("ALEDM1") + " .control", [T("ALEDM1") + " .t-pie", 190, 26]]});
    await p.click(T("ALEDM1") + " .t-alerta");
    await p.selectOption("#reglas .sensor", "ALUZA1"); await p.selectOption("#reglas .op", "<"); await p.fill("#reglas .val", "200");
    const no = "#envios fieldset:nth-of-type(2)"; await p.selectOption(no + " select", "fijo"); await p.selectOption(no + " .val", "0"); await quieto(p);
    await foto(p, "25-reglas", "#ventana", {marcas: ["#reglas .sensor", "#reglas .op", "#reglas .val", "#otraRegla", "#envios fieldset select", no + " select", "#ventana .botones .principal"]});
    await p.click("#ventana .botones .principal"); await lee(p); await lee(p); await quieto(p); await foto(p, "26-regla-activa", T("ALEDM1"));
    await p.click(T("AZACT1") + " .t-alerta");
    const pon = async (i, s, op, v, u) => { const d = `#reglas > div:nth-child(${i}) `; if (u) await p.selectOption(d + ".union", u); await p.selectOption(d + ".sensor", s); await p.selectOption(d + ".op", op); await p.fill(d + ".val", v); };
    await pon(1, "ATEMP1", ">", "26"); await p.click("#otraRegla"); await pon(2, "AHUME1", "<", "30", "Y"); await p.click("#otraRegla"); await pon(3, "ALUZA1", ">", "900", "O"); await quieto(p);
    await foto(p, "27-tres-reglas", "#ventana"); await p.click("#ventana .botones .principal"); await lee(p); await quieto(p); await foto(p, "28-tres-reglas-tarjeta", T("AZACT1"));
    await p.click(T("ALEDV1") + " .t-alerta"); await p.click("#reglas .quitar"); await p.selectOption("#envios fieldset select", "sensor"); await p.selectOption("#envios fieldset:first-of-type .regla select", "ALUZA1"); await quieto(p);
    await foto(p, "29-seguir-sensor", "#ventana"); await p.click("#ventana .botones .principal"); await lee(p); await lee(p); await quieto(p); await foto(p, "30-seguir-sensor-tarjeta", T("ALEDV1"));
    await foto(p, "44-botones-de-parada", "#barra3", {marcas: ["#parar", "#pausar"]});
    await p.click("#parar"); await lee(p); await lee(p); await quieto(p); await foto(p, "31-parada", "#s3");
    await p.click("#pausar"); await lee(p); await quieto(p);

    /* ---------- 5. Archivos ---------- */
    const baja = async (b, f) => { const [d] = await Promise.all([p.waitForEvent("download"), p.click(b)]); await d.saveAs(f); console.log(d.suggestedFilename()); };
    await p.click("#bajarDatos"); await quieto(p); await foto(p, "45-formatos", "#ventana");
    await baja("#ventana .principal", "/tmp/datos.csv"); await baja("#bajarControl", "/tmp/control.json");
    await p.setInputFiles("#archivo", "/tmp/control.json"); await quieto(p); await foto(p, "32-control-cargado", S1);
    await p.click("#deCero"); await quieto(p); await foto(p, "46-empezar-de-cero", "#ventana"); await p.keyboard.press("Escape");
    await p.click("#desconectar"); await p.waitForFunction(() => est.fase === "desconectado"); await quieto(p); await foto(p, "33-desconectado", ["header", "#barra3"], {margen: 0});
    await p.click("#conectar"); await p.waitForFunction(() => est.fase === "conectado"); await lee(p); await quieto(p); await foto(p, "48-reglas-en-espera", ["header", S1], {margen: 0}); await foto(p, "49-activar-reglas", "#barra3");
    await p.click("#desconectar"); await p.waitForFunction(() => est.fase === "desconectado"); await p.evaluate(() => { est.sinBajar = false; });
    await p.selectOption("#placa", "M"); await p.click("#conectar"); await p.waitForFunction(() => est.placa === "M" && est.registros.length > 0);
    await p.setInputFiles("#archivo", "/tmp/control.json"); await quieto(p); await foto(p, "34-control-de-otra-placa", S1);
    /* ---------- 6. Pie ---------- */
    await foto(p, "35-pie", "footer", {margen: 0});
    for (const [n, i] of [["36-acerca", "acerca"], ["37-terminos", "terminos"], ["38-licencia", "licencia"]]) { await p.click(`[data-info=${i}]`); await quieto(p); await foto(p, n, "#ventana"); await p.click("#ventana .botones button"); }
    await p.context().close();
  };

  const vistas = async () => {
    /* ---------- 7. Vistas y dibujos ---------- */
    const p = await abre(); await conecta(p, "A");
    await p.evaluate(() => { const o = est.enlace.valor, t0 = performance.now(); est.enlace.valor = function (c, k) { return c === "ATEMP1" ? (23 + 3 * Math.sin((performance.now() - t0) / 2500)).toFixed(1) : o.call(this, c, k); }; });
    await p.selectOption("#muestreo", "0.5"); await p.waitForTimeout(12000);
    for (const v of ["icono", "medidor", "grafica", "historial"]) { await p.selectOption(T("ATEMP1") + " select", v); await quieto(p); await p.waitForTimeout(300); await foto(p, "40-vista-" + v, T("ATEMP1"), {margen: 4}); }
    await p.selectOption(T("ATEMP1") + " select", "grafica"); await p.hover(T("ATEMP1") + " .t-vista"); await p.waitForTimeout(300); await foto(p, "41-lupa", T("ATEMP1"), {margen: 4});
    await p.selectOption(T("APULS1") + " select", "grafica"); await quieto(p); await p.waitForTimeout(300); await foto(p, "42-grafica-digital", T("APULS1"), {margen: 4});
    for (const [c, v] of [["ATEMP1", "medidor"], ["AHUME1", "icono"], ["ALUZA1", "grafica"]]) await p.selectOption(T(c) + " select", v);
    await p.click("#s2 .plegar"); await ver(p, demo); await p.evaluate(() => { manda("ALEDM1", "1"); manda("ALEDV1", "60"); }); await lee(p); await lee(p); await quieto(p);
    await foto(p, "../panel", ["header", "footer"], {margen: 0});
    await p.evaluate(() => { est.enlace.pide = async () => { throw new Error("sin respuesta"); }; }); await p.waitForFunction(() => est.fallos >= 3); await foto(p, "43-no-contesta", ["header", S1], {margen: 0});
    await p.waitForSelector("#tarjetas.antiguo"); await p.waitForTimeout(4000); await quieto(p); await foto(p, "47-dato-antiguo", T("ATEMP1"), {margen: 4});
    await p.context().close();
  };

  const galeria = async (placa, kit, valores, sensores, accion) => {
    const p = await abre(); await conecta(p, placa, kit); await fija(p, valores);
    await p.evaluate(a => { for (const [c, v] of Object.entries(a)) manda(c, v); }, accion);
    await lee(p); await lee(p); await lee(p);
    for (const c of [...sensores, ...Object.keys(accion)].filter(c => c !== "CANIL1")) if (await p.$(T(c))) await foto(p, "5-" + c, T(c), {margen: 4}); else console.error("falta", c);
    await p.context().close();
  };
  const movil = async () => {
    /* ---------- 8. Móvil ---------- */
    const p = await abre(390, 844, {isMobile: true, hasTouch: true});
    await p.screenshot({path: path.join(SALIDA, "60-movil-conexion.png")});
    await conecta(p, "A"); await fija(p, {ALUZA1: "180"}); await ver(p, demo); await lee(p); await lee(p);
    await p.evaluate(() => $("s2").scrollIntoView()); await p.waitForTimeout(200); await p.screenshot({path: path.join(SALIDA, "61-movil-inventario.png")});
    await p.evaluate(() => $("s3").scrollIntoView()); await p.waitForTimeout(200); await p.screenshot({path: path.join(SALIDA, "62-movil-tarjetas.png")});
    await p.context().close();
  };

  /* ---------- 9. Lo nuevo de la 1.2 ---------- */
  const avanzado = p => p.selectOption("#nivel", "avanzado"), guardaVentana = p => p.click("#ventana .botones .principal");
  const conexiones = async () => {
    const p = await abre();
    await p.selectOption("#modo", "ble"); await quieto(p); await foto(p, "70-conexion-bluetooth", S1);
    await p.selectOption("#modo", "red"); await p.fill("#ip", "192.168.4.1"); await p.check("#mira"); await p.click("#conectar");
    await p.waitForFunction(() => est.registros.length > 1); await quieto(p); await foto(p, "71-solo-mirar", ["header", S1], {margen: 0});
    await p.context().close();
  };
  const simulador = async () => {
    const p = await abre(); await conecta(p, "A"); await ver(p, ["ALUZA1"]);
    await p.locator(T("ALUZA1") + " .t-sim input").fill("180"); await lee(p); await quieto(p);
    await foto(p, "73-mover-sensor", T("ALUZA1"), {margen: 4}); await foto(p, "74-averias", "#barraSim", {marcas: [["#barraSim label:nth-of-type(1)", -4, -14], ["#barraSim label:nth-of-type(2)", -4, -14], "#automatico"]});
    await p.click("#desconectar"); await p.waitForFunction(() => est.fase === "desconectado"); await p.evaluate(() => { est.sinBajar = false; est.ocultos.clear(); });
    await p.selectOption("#escenario", "huerto"); await p.selectOption("#muestreo", "0.5"); await p.click("#conectar"); await p.waitForFunction(() => est.elementos.some(e => e.codigo === "AADIG1") && est.fase === "conectado");
    await ver(p, ["ASANA1", "AADIG1"]);
    await p.click(T("AADIG1") + " .t-alerta"); await p.selectOption("#reglas .op", "<"); await p.fill("#reglas .val", "540");
    const no = "#envios fieldset:nth-of-type(2)"; await p.selectOption(no + " select", "fijo"); await p.selectOption(no + " .val", "0"); await guardaVentana(p);
    await p.selectOption(T("ASANA1") + " select", "grafica"); await p.waitForTimeout(24000); await quieto(p); await foto(p, "75-escenario", "#s3");
    await p.evaluate(() => { est.sinBajar = false; });
    // Un archivo de datos para reproducir
    const filas = Array.from({length: 40}, (_, i) => `02/01/2027 10:${String(Math.floor(i / 30)).padStart(2, "0")}:${String(i * 2 % 60).padStart(2, "0")};${(22 + i / 6).toFixed(1).replace(".", ",")};${400 - i * 6}`);
    fs.writeFileSync("/tmp/datos-clase.csv", "\uFEFFFecha y hora;ATEMP1;ALUZA1\r\n" + filas.join("\r\n") + "\r\n");
    await p.click("#desconectar"); await p.waitForFunction(() => est.fase === "desconectado"); await p.evaluate(() => { est.sinBajar = false; });
    await p.selectOption("#modo", "csv"); await p.setInputFiles("#archivoDatos", "/tmp/datos-clase.csv"); await p.waitForFunction(() => est.fase === "conectado" && !$("barraCsv").hidden);
    for (let i = 0; i < 6; i++) await p.click("#unPaso"); await quieto(p);
    await foto(p, "76-reproducir", "#barraCsv", {marcas: ["#reproduce", "#unPaso", "#otraVez", "#velocidad", ["#dondeVa", 330, -2]]});
    await p.context().close();
  };
  const avanzadas = async () => {
    const p = await abre(); await conecta(p, "A"); await avanzado(p); await fija(p, {ATEMP1: "27.6", ASANA1: "500"}); await ver(p, ["ASANA1", "ATEMP1", "APULS1", "AAANA1", "ALEDM1"]); await lee(p);
    await p.click(T("ASANA1") + " .t-calibra"); const lee2 = p.locator("#ventana .lee"), es = p.locator("#ventana .es");
    await lee2.nth(0).fill("200"); await es.nth(0).fill("0"); await lee2.nth(1).fill("800"); await es.nth(1).fill("100"); await p.fill("#unidad", "%"); await quieto(p);
    await foto(p, "77-calibrar", "#ventana", {marcas: ["#ventana .lee", "#ventana .es", "#ventana .usa", "#unidad"]}); await guardaVentana(p); await lee(p); await quieto(p); await foto(p, "78-calibrada", T("ASANA1"), {margen: 4});
    await p.click(T("AAANA1") + " .t-alerta"); await p.selectOption("#reglas .sensor", "ATEMP1"); await p.selectOption("#reglas .op", ">"); await p.fill("#reglas .val", "27"); await p.fill("#reglas .suelta", "24"); await p.fill("#espera", "5"); await p.fill("#envios fieldset .val", "60");
    const no = "#envios fieldset:nth-of-type(2)"; await p.selectOption(no + " select", "fijo"); await p.fill(no + " .val", "0"); await quieto(p);
    await foto(p, "79-regla-avanzada", "#ventana", {marcas: ["#reglas .suelta", "#espera", "#dura"]}); await guardaVentana(p);
    await p.click(T("ALEDM1") + " .t-alerta"); await p.selectOption("#reglas .sensor", "APULS1"); await p.selectOption("#reglas .op", "activa"); await p.selectOption("#envios fieldset select", "cambia"); await quieto(p);
    await foto(p, "80-interruptor", "#ventana"); await guardaVentana(p); await p.context().close();
  };
  const graficas = async () => {
    const p = await abre(); await conecta(p, "A"); await ver(p, ["ATEMP1", "ATBMP1", "AHUME1", "ALEDM1"]);
    await p.evaluate(() => { const o = est.enlace.valor, t0 = performance.now(), s = d => Math.sin((performance.now() - t0) / 3500 + d); est.enlace.valor = function (c, k) { return c === "ATEMP1" ? (24 + 2 * s(0)).toFixed(1) : c === "ATBMP1" ? (22.5 + 1.2 * s(-.6)).toFixed(1) : o.call(this, c, k); }; });
    await p.click("#deCero"); await p.click("#ventana button:has-text('Borrar solo las medidas')");
    await p.selectOption("#muestreo", "0.5"); await p.selectOption(T("ATEMP1") + " select", "grafica"); await p.waitForTimeout(7000);
    await p.click("#marcaAhora"); await p.fill("#textoMarca", "Abrimos la ventana"); await quieto(p); await foto(p, "81-marcar", "#ventana"); await guardaVentana(p);
    await p.click(T("ALEDM1") + " .interruptor input"); await p.waitForTimeout(6000);
    await foto(p, "82-barra-graficas", "#barraGraf", {marcas: ["#intervalo", "#pausaGrafica", "#marcaAhora", "#compara", "#verEventos", "#ordena"]});
    await foto(p, "83-grafica", T("ATEMP1"), {marcas: [[T("ATEMP1") + " .t-datos", 126, -10], T("ATEMP1") + " .t-imagen"]});
    await p.click("#compara"); for (const c of ["ATEMP1", "ATBMP1", "ALEDM1"]) await p.check(`#ventana [value=${c}]`); await quieto(p); await foto(p, "84-elegir-comparar", "#ventana"); await guardaVentana(p); await quieto(p); await foto(p, "85-comparacion", "#comparada");
    await p.click("#parar"); await lee(p); await p.click("#verEventos"); await quieto(p); await foto(p, "86-eventos", "#ventana"); await p.context().close();
  };
  const aula = async () => {
    const p = await abre(); await conecta(p, "A"); await ver(p, demo); await fija(p, {ALUZA1: "180", ATEMP1: "27.4"}); await lee(p); await p.click("#ordena"); await p.click(T("ALUZA1") + " .fija"); await p.waitForTimeout(300); await quieto(p);
    const O = T("ALUZA1") + " .t-orden ", D = T("ATEMP1") + " .t-orden ";
    await foto(p, "87-ordenar", [T("ALUZA1"), T("ATEMP1")], {marcas: [D + ".t-asa", D + ".antes", D + ".despues", O + ".fija"]}); await p.click("#ordena");
    await p.evaluate(() => { const o = est.enlace.valor, t0 = performance.now(); est.enlace.valor = function (c, k) { return c === "ATEMP1" ? (25 + 2.5 * Math.sin((performance.now() - t0) / 3000)).toFixed(1) : o.call(this, c, k); }; });
    await p.click("#deCero"); await p.click("#ventana button:has-text('Borrar solo las medidas')"); await p.selectOption("#muestreo", "0.5"); await p.waitForTimeout(9000);
    await p.setViewportSize({width: 1280, height: 720}); await p.click(T("ATEMP1") + " .t-amplia"); await p.waitForTimeout(800); await p.screenshot({path: path.join(SALIDA, "88-proyector.png")}); await p.click("#cierraAmpliada"); await p.context().close();
    const q = await abre(); await q.evaluate(() => { print = () => {}; }); await q.fill("#ip", "192.168.4.1"); await q.fill("#clave", "abcd"); await q.click("#hojaQr");
    await q.fill("#hNombre", "Grupo 3"); await q.fill("#hRed", "Grupo-3"); await q.fill("#hContrasena", "invernadero"); await quieto(q); await foto(q, "89-hoja-datos", "#ventana"); await guardaVentana(q);
    await q.setViewportSize({width: 794, height: 760}); await q.emulateMedia({media: "print"}); await q.screenshot({path: path.join(SALIDA, "90-hoja-impresa.png")}); await q.context().close();
  };

  // Con nombres de sección, solo esas: node docs/fuente/capturas.js graficas aula
  const TODAS = {principal, vistas, conexiones, simulador, avanzadas, graficas, aula, movil,
    galerias: async () => {
      await galeria("A", null, {}, [], {AOLED1: "Hola|clase"});
      await galeria("C", "b", {CCOLN1: "verde", CDIST1: "42", CJARR1: "1"}, ["CDIST1", "CCOLN1", "CLINE1", "CCABE1", "CBOTA1", "CSONI1"], {CLEDT1: "1F63D6", CMENC1: "80", CSERV1: "120", CBOMB1: "60"});
      await galeria("C", "d", {CHSUE1: "35"}, ["CHSUE1", "CJOYX1", "CLLAM1", "CIMAN1"], {CTSEI1: "D92D20", CNSEI1: "4", CANIL1: "23994B", CNANI1: "8", CATON1: "440"});
      await galeria("M", null, {MTNTC1: "22.5"}, ["MTNTC1", "MMOVI1"], {MMICO1: "corazon", MDISP1: "1234", MSEMV1: "1", MRELE1: "1", MLCDT1: "Riego|activado", MMOTO1: "50"});
    }};
  const pedidas = process.argv.slice(2);
  await Promise.all((pedidas.length ? pedidas : Object.keys(TODAS)).map(n => TODAS[n]().catch(e => { console.error("FALLA " + n, e); process.exitCode = 1; })));
  await nav.close();
  // Con 256 colores ocupan una cuarta parte y no se nota.
  execFileSync("mogrify", ["-strip", "-colors", "256", "-define", "png:compression-level=9", ...[...fs.readdirSync(SALIDA).map(f => path.join(SALIDA, f)), path.join(SALIDA, "../panel.png")].filter(f => fs.statSync(f).mtimeMs >= EMPIEZA)]);
})().catch(e => { console.error(e); process.exit(1); });
