const test = require("node:test"), ok = require("node:assert/strict");
const {carga, plano} = require("./carga.js");
const p = carga();
const bytes = t => new TextEncoder().encode(t);

/* Un puerto serie de mentira: contesta(petición) devuelve los trozos que llegan por el cable. */
function puerto(contesta) {
  let da; const cola = [];
  const llega = x => { if (da) { da({value: x, done: false}); da = null; } else cola.push(x); };
  return {
    open: async () => {}, close: async () => {}, setSignals: async () => {}, llega,
    readable: {getReader: () => ({read: () => cola.length ? Promise.resolve({value: cola.shift(), done: false}) : new Promise(r => { da = r; }), cancel: async () => { if (da) da({done: true}); }, releaseLock() {}})},
    writable: {getWriter: () => ({write: async d => { for (const x of contesta(d) || []) llega(typeof x === "string" ? bytes(x) : x); }, releaseLock() {}})}
  };
}
async function conUsb(contesta, usa) {
  const e = new p.EnlaceUsb(puerto(d => contesta(new TextDecoder().decode(d))));
  await e.abrir();
  try { return await usa(e); } finally { await e.cerrar(); }
}

test("USB: respuesta normal, cortada en trozos y con líneas de información", async () => {
  await conUsb(() => ["ATEMP1,ALEDM1\n"], async e => ok.equal(await e.pide("inventario", 300), "ATEMP1,ALEDM1"));
  await conUsb(() => ["# IP 192", ".168.4.1\r\nATE", "MP1=21.5,ALE", "DM1=0\r\n"], async e => ok.equal(await e.pide("datos", 300), "ATEMP1=21.5,ALEDM1=0"));
});
test("USB: una respuesta repetida o tardía de otra orden no se confunde", async () => {
  await conUsb(() => ["ATEMP1,ALEDM1\n", "ATEMP1,ALEDM1\n", "ATEMP1=20,ALEDM1=1\n"], async e => ok.equal(await e.pide("datos", 300), "ATEMP1=20,ALEDM1=1"));
});
test("USB: los errores de la placa llegan tal cual", async () => {
  await conUsb(() => ["ERROR=ORDEN\n"], async e => ok.equal(await e.pide("datos", 300), "ERROR=ORDEN"));
});
test("USB: una respuesta vacía o sin terminar acaba en fallo", async () => {
  for (const r of [[], ["\n"], ["ATEMP1=21"], ["basura\n"]]) await conUsb(() => r, e => ok.rejects(e.pide("datos", 60), /no contesta/));
});
test("USB: un cable suelto se avisa al momento", async () => {
  const pt = puerto(() => []), e = new p.EnlaceUsb(pt);
  await e.abrir(); await e.lector.cancel(); await new Promise(r => setTimeout(r, 5));
  await ok.rejects(e.pide("datos", 1000), /Se ha perdido la conexión USB/);
});

/* Respuesta del CyberPi: F3, cabecera, 28 01, número, longitud, texto, suma y F4. */
function tramaCyberPi(n, texto) {
  const g = bytes(texto), c = [0x28, 0x01, n & 255, n >> 8, g.length & 255, g.length >> 8, ...g], lo = c.length & 255, hi = c.length >> 8;
  return new Uint8Array([0xF3, (0xF3 + lo + hi) & 255, lo, hi, ...c, c.reduce((a, b) => a + b, 0) & 255, 0xF4]);
}
test("CyberPi: la trama enviada y la recibida tienen el formato de Makeblock", async () => {
  const vistas = [];
  const pt = puerto(d => {
    const n = d[6] | d[7] << 8, largo = d[8] | d[9] << 8;
    vistas.push(new TextDecoder().decode(d.slice(10, 10 + largo)));
    ok.deepEqual([...d], [...tramaCyberPi(n, vistas.at(-1))]);
    const r = tramaCyberPi(n, '{"ret":"CBATE1=80"}');
    return ["ruido", tramaCyberPi(n + 1, '{"ret":"OTRA"}'), r.slice(0, 9), r.slice(9)];
  });
  const e = new p.EnlaceCyberPi(pt);
  await p.EnlaceUsb.prototype.abrir.call(e);   // sin los 2 segundos de arranque de la placa
  ok.equal(await e.pide("datos", 300), "CBATE1=80");
  ok.match(vistas[0], /^getattr\(__import__\("cyberpi"\),"panel",str\)\("datos"\)$/);
  await e.pide("datos", 300);
  ok.equal(vistas[1], '__import__("cyberpi").panel("datos")');
  await e.cerrar();
});

/* Un aparato Bluetooth de mentira. contesta(todo lo recibido) devuelve los trozos del aviso, o nada si falta texto. */
function aparato(contesta, {uuids = ["6e400002", "6e400003"], conRespuesta = true} = {}) {
  const oyentes = {}, trozos = []; let llega, junto = [];
  const escribe = async d => { trozos.push(d.length); junto.push(...d); const r = contesta(new Uint8Array(junto)); if (r) { junto = []; for (const x of r) { const b = typeof x === "string" ? bytes(x) : x; llega({target: {value: new DataView(b.buffer, b.byteOffset, b.byteLength)}}); } } };
  const sale = {uuid: uuids[0], properties: {write: conRespuesta, writeWithoutResponse: true}, writeValueWithResponse: escribe, writeValueWithoutResponse: escribe};
  const entra = {uuid: uuids[1], properties: {notify: true}, addEventListener: (_, f) => { llega = f; }, removeEventListener() {}, startNotifications: async () => {}};
  const a = {trozos, pedido: null, vacia() { junto = []; }, addEventListener: (n, f) => { oyentes[n] = f; }, removeEventListener: n => { delete oyentes[n]; }, cae() { a.gatt.connected = false; oyentes.gattserverdisconnected?.(); },
    gatt: {connected: false, connect: async () => { a.gatt.connected = true; return {getPrimaryService: async s => { a.pedido = s; return {getCharacteristics: async () => [entra, sale]}; }}; }, disconnect() { a.gatt.connected = false; }}};
  return a;
}
test("Bluetooth: Arduino recibe la clave y trozos de 20 letras; la respuesta llega partida", async () => {
  const ordenes = [], a = aparato(d => { const t = new TextDecoder().decode(d); if (!t.endsWith("\n")) return null; ordenes.push(t); return t.startsWith("info") ? ["NOMBRE=Grupo%203,VERS", "ION=1.1.0\n"] : ["ATEMP1=21.5,ALEDM1", "=1\n"]; });
  const e = p.creaBluetooth(a, "A", "a&b"); await e.abrir();
  ok.match(a.pedido, /^6e400001/);
  ok.equal(await e.pide("datos?ALEDM1=1", 300), "ATEMP1=21.5,ALEDM1=1");
  ok.equal(await e.pide("datos", 300), "ATEMP1=21.5,ALEDM1=1");
  ok.equal(await e.pide("info", 300), "NOMBRE=Grupo%203,VERSION=1.1.0");
  ok.deepEqual(ordenes, ["datos?clave=a%26b&ALEDM1=1\n", "datos?clave=a%26b\n", "info\n"]);
  ok.ok(a.trozos.every(n => n <= 20));
  await e.cerrar(); ok.equal(a.gatt.connected, false);
});
test("Bluetooth: micro:bit no lleva clave, y un corte se avisa al momento", async () => {
  const ordenes = [], a = aparato(d => { ordenes.push(new TextDecoder().decode(d)); return ordenes.length > 1 ? [] : ["MBOTA1=0\n"]; }, {conRespuesta: false});
  const e = p.creaBluetooth(a, "M", "1234"); await e.abrir();
  ok.equal(await e.pide("datos", 300), "MBOTA1=0"); ok.deepEqual(ordenes, ["datos\n"]);
  setTimeout(a.cae, 30);
  await ok.rejects(e.pide("datos", 2000), /Se ha perdido la conexión Bluetooth/);
});
test("Bluetooth: CyberPi usa las mismas tramas que por USB", async () => {
  const a = aparato(d => d.at(-1) === 0xF4 && d.length === 10 + (d[8] | d[9] << 8) + 2 ? [tramaCyberPi(d[6] | d[7] << 8, '{"ret":"CBATE1=80"}').slice(0, 20), tramaCyberPi(d[6] | d[7] << 8, '{"ret":"CBATE1=80"}').slice(20)] : null, {uuids: ["0000ffe3", "0000ffe2"]});
  const e = p.creaBluetooth(a, "C", "1234"); await e.abrir();
  ok.equal(a.pedido, 0xffe1); ok.equal(await e.pide("datos", 300), "CBATE1=80"); ok.equal(await e.pide("datos", 300), "CBATE1=80");
  const mayor = Math.max(...a.trozos); ok.ok(mayor > 20 && mayor <= 64, `${mayor} letras`);
});
test("Bluetooth: si el CyberPi no admite trozos grandes, se vuelve a los de 20", async () => {
  let n = 0;
  for (const falla of ["error", "silencio"]) {
    const a = aparato(d => d.at(-1) === 0xF4 ? [tramaCyberPi(d[6] | d[7] << 8, '{"ret":"CBATE1=80"}')] : null, {uuids: ["0000ffe3", "0000ffe2"]});
    const e = p.creaBluetooth(a, "C", ""); await e.abrir();
    const escribe = e.sale.writeValueWithResponse;
    e.sale.writeValueWithResponse = async d => { if (d.length > 20) { n++; if (falla === "error") throw new Error("GATT Error: invalid attribute length."); return; } return escribe(d); };
    await ok.rejects(e.pide("inventario", 60));
    e.sale.writeValueWithResponse = async d => { ok.ok(d.length <= 20); return escribe(d); };
    a.vacia(); ok.equal(await e.pide("inventario", 300), "CBATE1=80");
  }
  ok.ok(n >= 2);
});
test("Bluetooth: otro aparato da un aviso que se entiende", async () => {
  const a = aparato(() => null); a.gatt.connect = async () => ({getPrimaryService: async () => { throw Object.assign(new Error("No Services"), {name: "NotFoundError"}); }});
  await ok.rejects(p.creaBluetooth(a, "A", "").abrir(), /no tiene el panel por Bluetooth/);
});

test("WiFi: la clave y los cambios van en la dirección", async () => {
  let url;
  const q = carga({fetch: async u => { url = u; return {text: async () => " ALEDM1=1\n"}; }});
  const e = new q.EnlaceRed("192.168.4.1", "a&b");
  ok.equal(await e.pide("datos?ALEDM1=1"), "ALEDM1=1");
  ok.equal(url, "http://192.168.4.1/datos?clave=a%26b&ALEDM1=1");
});

test("los cambios se reparten en peticiones que la placa puede recibir", () => {
  const cambios = {AOLED1: "ñ".repeat(20), ALEDM1: "1", ALEDV1: "50", AMTEX1: "a".repeat(140)};
  const lista = plano(p.peticiones(cambios));
  ok.ok(lista.length > 1);
  for (const x of lista) ok.ok(x.length <= p.MAX_PETICION, `${x.length} letras`);
  const llegan = Object.assign({}, ...lista.map(x => Object.fromEntries(new URLSearchParams(x.split("?")[1]))));
  ok.deepEqual(llegan, cambios);
  ok.deepEqual(plano(p.peticiones({})), ["datos"]);
});

test("los valores se descodifican y lo que no es un dato se ignora", () => {
  ok.deepEqual(plano(p.leeValores("ATEMP1=21.5,AOLED1=Hola%2C%20a%C3%B1o,ALUZA1=,basura,X=1,CCOLN1=red")), {ATEMP1: "21.5", AOLED1: "Hola, año", ALUZA1: "", CCOLN1: "rojo"});
  ok.deepEqual(plano(p.leeValores("AOLED1=100%")), {AOLED1: "100%"});
});

test("el inventario avisa de los códigos raros y repetidos", () => {
  const {elementos, avisos} = p.analizaInventario("ATEMP1, ALEDM1,ATEMP1,temp,CBATE1,", "A");
  ok.deepEqual(plano(elementos.map(e => e.codigo)), ["ATEMP1", "ALEDM1", "CBATE1"]);
  ok.equal(avisos.length, 3);
});

test("el simulador ofrece cada kit y guarda los cambios", async () => {
  for (const [placa, kit] of [["A", "b"], ["C", "b"], ["C", "d"], ["M", "b"]]) {
    const s = new p.EnlaceSimulado(placa, kit), inv = (await s.pide("inventario")).split(",");
    ok.equal(new Set(inv).size, inv.length);
    ok.deepEqual(Object.keys(plano(p.leeValores(await s.pide("datos")))), inv);
  }
  const s = new p.EnlaceSimulado("A");
  ok.equal(p.leeValores(await s.pide("datos?ALEDM1=1")).ALEDM1, "1");
});

test("averías del simulador: un sensor sin dato y una placa que no contesta", async () => {
  const s = new p.EnlaceSimulado("A");
  s.averias.sinDato.add("ATEMP1");
  const v = p.leeValores(await s.pide("datos"));
  ok.equal(v.ATEMP1, ""); ok.notEqual(v.AHUME1, "");
  s.averias.muda = true;
  await ok.rejects(s.pide("datos?ALEDM1=1"), /no contesta/);
  s.averias.muda = false;
  ok.equal(p.leeValores(await s.pide("datos")).ALEDM1, "0", "la orden perdida no llegó");
});

test("info: nombre y versión, y los programas anteriores a la 1.1", async () => {
  await conUsb(() => ["ATEMP1,ALEDM1\n", "NOMBRE=Grupo%203,VERSION=1.1.0\r\n"], async e => ok.deepEqual(plano(p.analizaInfo(await e.pide("info", 300))), {nombre: "Grupo 3", version: "1.1.0"}));
  await conUsb(() => ["ERROR=ORDEN\n"], async e => ok.deepEqual(plano(p.analizaInfo(await e.pide("info", 300))), {nombre: "", version: ""}));
  ok.deepEqual(plano(p.analizaInfo("NOMBRE=%E0%A4,VERSION=1.1.0")), {nombre: "%E0%A4", version: "1.1.0"});
});
