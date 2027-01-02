/* Los programas de las placas, ejecutados en el ordenador con placas de mentira. Arduino necesita g++, y CyberPi, python3. */
const test = require("node:test"), ok = require("node:assert/strict"), fs = require("fs"), os = require("os"), path = require("path"), vm = require("vm");
const {execFileSync, spawnSync} = require("child_process");
const aqui = n => path.join(__dirname, n), falta = (...o) => spawnSync(...o).error ? "no está instalado" : false;
const lineas = t => t.trimEnd().split("\n");

test("Arduino: nombre, pulsaciones cortas, clave larga y parada a los 15 segundos", {skip: falta("g++", ["--version"])}, () => {
  const sale = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "panel-")), "placa"), lib = aqui("../arduino/PanelIoT/src");
  execFileSync("g++", ["-std=c++17", "-I", aqui("placas"), "-I", lib, aqui("placas/arduino.cpp"), path.join(lib, "PanelIoT.cpp"), "-o", sale]);
  const orden = ["pide info", "pin 2 1", "pin 2 0", "pide inventario", "pide datos", "pin 2 1", "pin 2 0", "pin 3 0", "pin 3 1", "pide datos", "pide datos",
    "pide datos?AZACT1=1&ALEDM1=1&AAANA1=100&AADIG1=1&AADIG2=1", "espera 14800", "propio .", "espera 400", "propio .", "pide datos", "clave info", "clave datos?clave=otra&ALEDM1=0", "clave datos?clave=1234&ALEDM1=0", "pide nada",
    "pide inventario?mira=1", "pide datos?AZACT1=1", "espera 10000", "pin 2 1", "pin 2 0", "pide datos?mira=1&AZACT1=0", "pide datos?mira=1", "espera 5200", "propio .", "pide datos?mira=10"];
  const d = (p, s, z, l, a, g, h) => `APULS1=${p},ASDIG1=${s},AZACT1=${z},ALEDM1=${l},AAANA1=${a},AADIG1=${g},AADIG2=${h}`;
  ok.deepEqual(lineas(execFileSync(sale, {input: orden.join("\n") + "\n", encoding: "utf8"})), ["NOMBRE=Grupo%203,VERSION=1.2.0", "APULS1,ASDIG1,AZACT1,ALEDM1,AAANA1,AADIG1,AADIG2",
    d(0, 0, 0, 0, 0, 0, 0), d(1, 1, 0, 0, 0, 0, 0), d(0, 0, 0, 0, 0, 0, 0), d(0, 0, 1, 1, 100, 1, 1), "1112551", "00101", d(0, 0, 0, 1, 0, 0, 1),
    "NOMBRE=Grupo%203,VERSION=1.2.0", "ERROR=CLAVE", d(0, 0, 0, 0, 0, 0, 1), "ERROR=ORDEN", "APULS1,ASDIG1,AZACT1,ALEDM1,AAANA1,AADIG1,AADIG2",
    // Quien mira no cambia nada, no retrasa la parada y no gasta la pulsación: la ve después el otro equipo.
    d(0, 0, 1, 0, 0, 0, 1), d(1, 0, 1, 0, 0, 0, 1), d(0, 0, 1, 0, 0, 0, 1), "00001", d(1, 0, 0, 0, 0, 0, 1)]);
});

/* El programa que escribiría mBlock con los bloques de la extensión, sin «empezar», que no termina nunca. */
function conBloques() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "panel-"));
  execFileSync("python3", ["-c", "import sys, zipfile; zipfile.ZipFile(sys.argv[1]).extractall(sys.argv[2])", aqui("../cyberpi/extension-mblock/panel_iot_escolar.mext"), dir]);
  const m = {}, v = {MbApi: {getExtResPath: x => x}, __web_worker_rpc: {create: async () => ({})}};
  new Function("exports", "module", "define", "window", fs.readFileSync(path.join(dir, "index.js"), "utf8")).call({}, m, {}, undefined, v);
  const bloques = Object.fromEntries(new m.default().getInfo().categories[0].blocks.map(b => [b.opcode, b.codes.python]));
  const pon = (op, datos = {}) => bloques[op].code.replace(/\{(\w+)\}/g, (_, a) => datos[a]);
  const pasos = [pon("placa", {ELEMENTO: "IOT.BOTON_A"}), pon("placa", {ELEMENTO: '"IOT.LEDS"'}), pon("placa", {ELEMENTO: "IOT.TONO"}), ...[1, 2].map(n => pon("mbot2", {ELEMENTO: "IOT.MOTOR", NUMERO: n})),
    pon("clave", {CLAVE: '"1234"'}), pon("nombre", {NOMBRE: '"Año 3"'}), pon("no_parar", {ELEMENTO: "IOT.MOTOR", NUMERO: '"2"'})];
  const archivo = path.join(dir, "programa.py");
  fs.writeFileSync(archivo, bloques.empezar.sections.lib + pasos.join("\n") + "\n");
  return archivo;
}
const CYBERPI = {"cyberpi_mbot2.py": () => aqui("../cyberpi/cyberpi_mbot2.py"), "cyberpi_mbuild.py": () => aqui("../cyberpi/cyberpi_mbuild.py"), "la extensión de mBlock": conBloques};
for (const [n, programa] of Object.entries(CYBERPI)) test(`CyberPi: lo mismo con ${n}`, {skip: falta("python3", ["--version"])}, () => {
  const orden = ["pide info", "boton 1", "boton 0", "pide inventario", "pide datos", "boton 1", "boton 0", "pide datos", "pide datos", "pide datos?CLEDT1=FF0000&CTONO1=440&CMOTO1=50&CMOTO2=60", "hecho .", "espera 14900", "hecho .",
    "espera 400", "hecho .", "pide datos", "clave info", "clave datos", "clave datos?clave=1234",
    "hecho .", "pide datos?CMOTO1=50", "espera 10000", "boton 1", "boton 0", "clave datos?clave=1234&mira=1&CMOTO1=0", "pide datos?mira=1", "espera 5200", "hecho .", "pide datos"];
  const d = (b, l, t, m, k) => `CBOTA1=${b},CLEDT1=${l},CTONO1=${t},CMOTO1=${m},CMOTO2=${k}`, fin = d(0, "FF0000", 0, 0, 60);
  ok.deepEqual(lineas(execFileSync("python3", [aqui("placas/cyberpi.py"), programa()], {input: orden.join("\n") + "\n", encoding: "utf8"})), ["NOMBRE=A%C3%B1o%203,VERSION=1.2.0", "CBOTA1,CLEDT1,CTONO1,CMOTO1,CMOTO2",
    d(0, "000000", 0, 0, 0), d(1, "000000", 0, 0, 0), d(0, "000000", 0, 0, 0), d(0, "FF0000", 440, 50, 60), "led:255,0,0,all tono:440 motor:50,M1 motor:60,M2", "", "calla: motor:0,M1", fin, "NOMBRE=A%C3%B1o%203,VERSION=1.2.0", "ERROR=CLAVE", fin,
    "", d(0, "FF0000", 0, 50, 60), d(1, "FF0000", 0, 50, 60), d(0, "FF0000", 0, 50, 60), "motor:50,M1 motor:0,M1", d(1, "FF0000", 0, 0, 60)]);
});

test("micro:bit: nombre, pulsaciones cortas, parada a los 15 segundos y Bluetooth", () => {
  const ts = ["panel-iot.ts", "panel-iot-bluetooth.ts"].map(n => fs.readFileSync(aqui("../microbit/extension/" + n), "utf8")).join("\n")
    .replace(/\n\}\n+\/\*\*[^/]*?\*\/\nnamespace panelIoT \{\n/, "\n");   // los dos archivos forman un solo espacio de nombres
  const quita = require("node:module").stripTypeScriptTypes, js = quita(ts, {mode: "transform"});
  let reloj = 0, botonA = false, recibe, recibeBt, linea, toques = 0; const fondo = [], sale = [], bt = [], pines = {};
  const fijo = new Proxy({}, {get: (_, k) => k});
  const c = vm.createContext({Button: fijo, Dimension: fijo, Rotation: fijo, DigitalPin: fijo, AnalogPin: fijo, Delimiters: fijo, BaudRate: fijo, NumberFormat: fijo, PinPullMode: fijo, PulseValue: fijo,
    input: {runningTime: () => reloj, buttonIsPressed: b => b === "A" && botonA}, basic: {pause() { throw "pausa"; }},
    control: {inBackground: f => fondo.push(f), runInParallel: f => f(), waitMicros() {}}, WaveShape: fijo, SoundExpressionEffect: fijo, InterpolationCurve: fijo,
    // Sin ringTone ni stopAllSounds: con Bluetooth reinician la placa.
    music: {PlaybackMode: fijo, createSoundExpression: (_, n) => n, play: n => { pines.tono = n; toques++; }, __stopSoundExpressions: () => { pines.tono = 0; }, setVolume() {}},
    pins: {digitalWritePin: (p, v) => { pines[p] = v; }, analogWritePin: (p, v) => { pines[p] = v; }},
    serial: {delimiters: x => x, redirectToUSB() {}, setBaudRate() {}, setRxBufferSize() {}, setTxBufferSize() {}, onDataReceived: (_, f) => { recibe = f; }, readUntil: () => linea, writeLine: t => sale.push(t)},
    bluetooth: {startUartService() {}, onUartDataReceived: (_, f) => { recibeBt = f; }, uartReadUntil: () => linea, uartWriteString: t => bt.push(t)}});
  vm.runInContext("Math.constrain = (v, a, b) => Math.min(b, Math.max(a, v)); Math.idiv = (a, b) => Math.trunc(a / b);", c);
  vm.runInContext(js + ";panelIoT.ponNombre('Grupo 3'); panelIoT.anadeIntegrado(panelIoT.Integrado.BotonA); panelIoT.anadeAltavoz(); panelIoT.anadeEncendido(panelIoT.Encendido.Rele, 'P8'); panelIoT.anadeEncendido(panelIoT.Encendido.LedBlanco, 'P12'); panelIoT.anadeEncendido(panelIoT.Encendido.Generico, 'P9'); panelIoT.mantiene('MADIG1'); panelIoT.empiezaBluetooth()", c);
  const vuelta = () => { for (const f of fondo) try { f(); } catch (e) { if (e !== "pausa") throw e; } };
  const pide = t => { linea = t; recibe(); return sale.pop(); };
  ok.equal(pide("info"), "NOMBRE=Grupo%203,VERSION=1.2.0");
  botonA = true; vuelta(); botonA = false;
  ok.equal(pide("inventario"), "MBOTA1,MTONO1,MVOLU1,MRELE1,MLEDM1,MADIG1");
  ok.match(pide("datos"), /MBOTA1=0/);
  botonA = true; vuelta(); botonA = false; vuelta();
  ok.match(pide("datos"), /MBOTA1=1/); ok.match(pide("datos"), /MBOTA1=0/);
  pide("datos?MTONO1=440&MRELE1=1&MLEDM1=1&MADIG1=1");
  reloj = 5000; vuelta(); ok.equal(toques, 1); reloj = 9000; vuelta(); ok.equal(toques, 1, "no se repite sin motivo"); reloj = 14950; vuelta(); ok.equal(toques, 2, "el tono largo continúa"); ok.deepEqual({...pines}, {P8: 1, P12: 1, P9: 1, tono: 440});
  reloj = 15100; vuelta(); vuelta(); ok.deepEqual({...pines}, {P8: 0, P12: 1, P9: 1, tono: 0});
  ok.equal(pide("datos"), "MBOTA1=0,MTONO1=0,MVOLU1=128,MRELE1=0,MLEDM1=1,MADIG1=1");
  // Quien mira no cambia nada, no retrasa la parada y no gasta la pulsación del otro equipo.
  pide("datos?MRELE1=1"); reloj += 10000; botonA = true; vuelta(); botonA = false; vuelta();
  ok.match(pide("datos?mira=1&MRELE1=0"), /MBOTA1=1.*MRELE1=1/); ok.match(pide("datos?mira=1"), /MBOTA1=0/);
  reloj += 5100; vuelta(); ok.equal(pines.P8, 0); ok.match(pide("datos"), /MBOTA1=1.*MRELE1=0/);
  linea = "inventario"; recibeBt();
  ok.equal(bt.join(""), "MBOTA1,MTONO1,MVOLU1,MRELE1,MLEDM1,MADIG1\n"); ok.ok(bt.every(t => t.length <= 20));
});
