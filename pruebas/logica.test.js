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

/* Pasa una lista de lecturas [segundo, valor del sensor] y devuelve lo que se decide en cada una. */
function decisiones(d, sensor, lecturas) {
  let m;
  return lecturas.map(([s, v, toca]) => (m = p.decide(p.limpiaTarjeta({modo: "reglas", si: {tipo: "fijo", valor: "1"}, no: {tipo: "fijo", valor: "0"}, ...d}), m, {[sensor]: v}, s * 1000, toca)).envia);
}
const cada = (valores, paso = 1) => valores.map((v, i) => [i * paso, v]);

test("intervalos: los extremos cuentan como dentro", () => {
  for (const [v, r] of [["19.9", false], ["20", true], ["25", true], ["30", true], ["30.1", false]]) { ok.equal(p.compara(v, "entre", "20", "30"), r, v); ok.equal(p.compara(v, "fuera", "20", "30"), !r, v); }
  for (const op of ["entre", "fuera"]) { ok.equal(p.compara("", op, "1", "2"), false); ok.equal(p.compara("rojo", op, "1", "2"), false); }
});

test("histéresis: se enciende con 27 y no se apaga hasta 24", () => {
  const d = {reglas: [{...regla("ATEMP1", ">=", "27"), suelta: "24"}]};
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["24", "26", "27", "25", "24", "23"])), ["no", "no", "si", "si", "no", "no"]);
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["27", "", "25", "24"])), ["si", null, "si", "no"], "un dato suelto que falta no la borra");
  const baja = {reglas: [{...regla("AHUME1", "<", "30"), suelta: "60"}]};
  ok.deepEqual(decisiones(baja, "AHUME1", cada(["40", "29", "50", "60", "40"])), ["no", "si", "si", "no", "no"]);
});

test("espera: todo ese tiempo seguido, y un dato que falta la reinicia", () => {
  const d = {reglas: [regla("ATEMP1", ">", "25")], espera: 4};
  ok.deepEqual(decisiones(d, "ATEMP1", [[0, "20"], [2, "26"], [4, "26"], [5.95, "26"], [8, "20"]]), ["no", "no", "no", "si", "no"]);
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["26", "26", "", "26", "26", "26"], 2)), ["no", "no", null, "no", "no", "si"]);
});

test("duración: termina a su hora, aunque falte el dato, y no se repite sola", () => {
  const d = {reglas: [regla("ATEMP1", ">", "25")], dura: 4};
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["20", "26", "26", "26", "26", "26", "20", "26"])), ["no", "si", "si", "si", "si", "no", "no", "si"]);
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["26", "20", "", "", "", "", "26", "26"])), ["si", "si", "si", "si", "no", "no", "si", "si"]);
  ok.deepEqual(decisiones(d, "ATEMP1", cada(["26", "26", "", "26", "26", "26"])), ["si", "si", "si", "si", "no", "no"], "un hueco no la vuelve a empezar");
});

test("cambios: al pulsar, al soltar y al subir o bajar desde la lectura anterior", () => {
  const con = (op, valor, lecturas, s = "APULS1") => decisiones({reglas: [regla(s, op, valor)]}, s, lecturas);
  ok.deepEqual(con("activa", "", cada(["1", "0", "1", "1", "", "1", "0"])), ["no", "no", "si", "no", null, "no", "no"]);
  ok.deepEqual(con("desactiva", "", cada(["0", "1", "0", "0"])), ["no", "no", "si", "no"]);
  ok.deepEqual(con("sube", "2", cada(["20.3", "22.3", "24.4", "20"]), "ATEMP1"), ["no", "no", "si", "no"]);
  ok.deepEqual(con("baja", "2", cada(["20", "19", "16"]), "ATEMP1"), ["no", "no", "si"]);
  ok.deepEqual(con("sube", "2", [[0, "20"], [1, "23", false], [2, "23"], [3, "23"]], "ATEMP1"), ["no", "no", "si", "no"], "las lecturas adelantadas no cuentan como anteriores");
  ok.deepEqual(decisiones({reglas: [regla("APULS1", "activa", "")], dura: 3}, "APULS1", cada(["0", "1", "0", "1", "0", "0", "0"])), ["no", "si", "si", "si", "si", "si", "no"], "otra pulsación alarga el tiempo");
});

test("un botón enciende y apaga", () => {
  for (const [codigo, valor, apagado] of [["ALEDM1", "1", "0"], ["ALEDV1", "60", "0"], ["CLEDR1", "00FF00", "000000"]]) for (const [op, v] of [["activa", ""], ["==", "1"]]) {
    const q = carga(), {est} = q;
    Object.assign(est, {fase: "conectado", placa: "A", elementos: ["APULS1", codigo].map(q.describe)});
    est.tarjetas[codigo] = q.limpiaTarjeta({modo: "reglas", reglas: [regla("APULS1", op, v)], si: {tipo: "cambia", valor}});
    let ahora = apagado, t = 0;
    const lee = b => { const c = plano(est.pendientes); est.pendientes = {}; ahora = c[codigo] ?? ahora; est.valores = {APULS1: b, [codigo]: ahora}; est.leido = t += 1000; q.aplicaReglas(c); return est.pendientes[codigo]; };
    ok.deepEqual(["1", "0", "1", "1", "0", "0", "1", "0", "1"].map(lee), [undefined, undefined, valor, undefined, undefined, undefined, apagado, undefined, valor], codigo + op);
  }
});
