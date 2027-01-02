const test = require("node:test"), ok = require("node:assert/strict");
const {carga, plano} = require("./carga.js");
const p = carga();
const regla = (sensor, op, valor, union = "Y") => ({union, sensor, op, valor});

test("compara números, textos y datos que faltan", () => {
  for (const [a, op, b, r] of [["21.5", ">", "21", true], ["21,5", ">", "21", true], ["9", "<", "10", true], ["5", "<=", "5", true], ["5", ">=", "5.01", false], ["5", "==", "5.0", true], ["5", "!=", "5", false],
    ["Rojo", "==", "rojo", true], ["red", "==", "rojo", true], ["azul", "!=", "rojo", true], ["rojo", ">", "5", false], ["", "!=", "5", false], [undefined, "<", "5", false]])
    ok.equal(p.compara(a, op, b), r, `${a} ${op} ${b}`);
});

test("las reglas se leen de izquierda a derecha: (1 y 2) o 3", () => {
  const v = (a, b, c) => ({ATEMP1: a, ALUZA1: b, APULS1: c});
  const yo = [regla("ATEMP1", ">", "25"), regla("ALUZA1", "<", "200"), regla("APULS1", "==", "1", "O")];
  ok.equal(p.evalua(yo, v("30", "100", "0")).cumple, true);
  ok.equal(p.evalua(yo, v("30", "500", "0")).cumple, false);
  ok.equal(p.evalua(yo, v("10", "500", "1")).cumple, true);
  const oy = [regla("ATEMP1", ">", "25"), regla("ALUZA1", "<", "200", "O"), regla("APULS1", "==", "1", "Y")];
  ok.equal(p.evalua(oy, v("30", "500", "0")).cumple, false);
  ok.equal(p.evalua([], {}).cumple, true);
});

test("sin el dato de un sensor, la regla queda en duda", () => {
  const r = p.evalua([regla("ATEMP1", ">", "25"), regla("ALUZA1", "<", "200")], {ATEMP1: "30", ALUZA1: ""});
  ok.deepEqual(plano(r.cada), [true, null]);
  ok.equal(r.falta, true);
});

test("un sensor está perdido tras tres lecturas sin dato y 5 segundos", () => {
  const reglas = [regla("ATEMP1", ">", "25")];
  let m;
  const pasa = (t, temp) => { const r = p.evalua(reglas, {ATEMP1: temp}); m = p.recuerda(m, r, t, p.faltaDato(r, null, {})); return p.sensorPerdido(m, t); };
  ok.deepEqual([pasa(0, ""), pasa(500, ""), pasa(1000, ""), pasa(4500, ""), pasa(5000, "")], [false, false, false, false, true]);
  ok.equal(pasa(6000, "20"), false);
  ok.deepEqual([pasa(20000, ""), pasa(30000, ""), pasa(40000, "")], [false, false, true]);
  ok.equal(p.faltaDato(p.evalua([], {}), {tipo: "sensor", sensor: "APOTE1"}, {APOTE1: ""}), true, "también cuenta el sensor que se envía");
});

test("la memoria guarda desde cuándo se cumple cada condición", () => {
  const reglas = [regla("ATEMP1", ">", "25"), regla("APULS1", "==", "1", "O")];
  let m;
  const lee = (t, temp, puls) => plano(m = p.recuerda(m, p.evalua(reglas, {ATEMP1: temp, APULS1: puls}), t));
  ok.deepEqual(lee(1000, "20", "0"), {cada: [{cumple: false, desde: 1000}, {cumple: false, desde: 1000}], total: {cumple: false, desde: 1000}, callado: null});
  ok.deepEqual(lee(2000, "26", "0"), {cada: [{cumple: true, desde: 2000}, {cumple: false, desde: 1000}], total: {cumple: true, desde: 2000}, callado: null});
  ok.deepEqual(lee(3000, "27", "1"), {cada: [{cumple: true, desde: 2000}, {cumple: true, desde: 3000}], total: {cumple: true, desde: 2000}, callado: null});
  ok.deepEqual(lee(4000, "", "1").total, {cumple: null, desde: 4000});
  ok.deepEqual(lee(5000, "27", "1").cada[0], {cumple: true, desde: 5000});
});

test("cada valor se ajusta a los límites y al formato del actuador", () => {
  const n = (c, v) => p.normaliza(p.describe(c), v);
  ok.equal(n("ALEDM1", "3"), "1"); ok.equal(n("ALEDM1", "-3"), "0"); ok.equal(n("ALEDM1", "x"), "0");
  ok.equal(n("CMOTO1", "150"), "100"); ok.equal(n("CMOTO1", "-150"), "-100"); ok.equal(n("CSERV1", "45,6"), "46"); ok.equal(n("CSERV1", "x"), null);
  ok.equal(n("CLEDR1", "#ff0a00"), "FF0A00"); ok.equal(n("CLEDR1", "rojo"), null);
  ok.ok(encodeURIComponent(n("AOLED1", "ñ".repeat(100))).length <= 150);
});

test("un actuador puede recibir el valor de un sensor", () => {
  const e = (c, envio, v) => p.calculaEnvio(p.describe(c), envio, v);
  ok.equal(e("ALEDV1", {tipo: "fijo", valor: "40"}, {}), "40");
  ok.equal(e("ALEDV1", {tipo: "sensor", sensor: "APOTE1", ajusta: true, delante: ""}, {APOTE1: "1023"}), "100");
  ok.equal(e("ALEDV1", {tipo: "sensor", sensor: "APOTE1", ajusta: false, delante: ""}, {APOTE1: "55"}), "55");
  ok.equal(e("AOLED1", {tipo: "sensor", sensor: "ATEMP1", ajusta: false, delante: "Temp:"}, {ATEMP1: "21.5"}), "Temp: 21.5");
  ok.equal(e("CLEDR1", {tipo: "sensor", sensor: "CCOLN1", ajusta: false, delante: ""}, {CCOLN1: "negro"}), "111111");
  ok.equal(e("ALEDV1", {tipo: "sensor", sensor: "APOTE1", ajusta: true, delante: ""}, {APOTE1: ""}), null);
});

test("solo se envía lo que cambia, y nada si falta el dato", () => {
  const q = carga(), {est} = q;
  Object.assign(est, {fase: "conectado", placa: "A", elementos: ["ATEMP1", "ALEDM1"].map(q.describe)});
  est.tarjetas.ALEDM1 = q.limpiaTarjeta({modo: "reglas", reglas: [regla("ATEMP1", ">", "25")], si: {tipo: "fijo", valor: "1"}, no: {tipo: "fijo", valor: "0"}});
  let t = 0, led = "0";
  const lectura = temp => {
    const cambios = plano(est.pendientes); est.pendientes = {};
    led = cambios.ALEDM1 ?? led;
    est.valores = {ATEMP1: temp, ALEDM1: led}; est.leido = t += 1000;
    q.aplicaReglas(cambios);
    return plano(est.pendientes);
  };
  ok.deepEqual(lectura("20"), {ALEDM1: "0"});
  ok.deepEqual(lectura("21"), {});
  ok.deepEqual(lectura("26"), {ALEDM1: "1"});
  ok.deepEqual(lectura("27"), {});
  ok.deepEqual(lectura(""), {});
  ok.deepEqual(lectura("20"), {ALEDM1: "0"});
  lectura("20");
  ok.deepEqual(plano(est.memoria.ALEDM1.total), {cumple: false, desde: 6000});
  q.olvida("ALEDM1");
  ok.deepEqual(plano(est.memoria), {});
  ok.deepEqual(lectura("20"), {ALEDM1: "0"}, "al olvidar, se vuelve a enviar");
  est.parado = true; q.olvida();
  ok.deepEqual(lectura("30"), {}, "en pausa no se envía nada");
});

test("el catálogo describe los códigos de las tres placas", () => {
  for (const clave of p.CATALOGO.keys()) ok.match(clave + "1", /^[ACM][A-Z]{4}1$/);
  ok.equal(p.describe("CMENC2").nombre, "Motor con encoder: velocidad (EM2)");
  ok.equal(p.describe("AXXXX1").tipo, "S");
  ok.ok(p.describe("AXXXX1").raro);
});
