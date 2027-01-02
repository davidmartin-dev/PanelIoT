const test = require("node:test"), ok = require("node:assert/strict"), fs = require("fs"), path = require("path");
const {carga, plano} = require("./carga.js");

test("CSV: formato para la hoja de cálculo en español", () => {
  const p = carga(), {est} = p;
  est.elementos = ["ATEMP1", "APULS1", "CLEDR1", "AOLED1", "AHUME1"].map(p.describe); est.ocultos.add("AHUME1");
  const t = Date.UTC(2026, 11, 31, 9, 35, 12);
  est.registros = [{t, v: {ATEMP1: "21.5", APULS1: "1", CLEDR1: "001E10", AOLED1: 'di "hola"; ya', AHUME1: "50"}}, {t: t + 2000, v: {ATEMP1: "", APULS1: "0", CLEDR1: "", AOLED1: "=1+1"}}];
  ok.equal(p.creaCsv(), "\uFEFFFecha y hora;ATEMP1;APULS1;CLEDR1;AOLED1\r\n31/12/2026 10:35:12;21,5;1;#001E10;\"di \"\"hola\"\"; ya\"\r\n31/12/2026 10:35:14;;0;;'=1+1\r\n");
  est.registros[1].t = t + 500;
  ok.match(p.creaCsv(), /10:35:12,0;.*\r\n.*10:35:12,5;/, "con medio segundo de muestreo se escriben las décimas");
});

test("CSV: con nombres, técnico y con cortes", () => {
  const p = carga(), {est} = p, t = Date.UTC(2026, 11, 31, 9, 35, 12);
  est.elementos = ["ATEMP1", "CLEDR1", "AOLED1"].map(p.describe);
  est.tarjetas.ATEMP1 = p.limpiaTarjeta({nombre: "Aula; planta 1"});
  est.registros = [{t, v: {ATEMP1: "21.5", CLEDR1: "001E10", AOLED1: "a, b"}}, {t: t + 2000, v: {}, nota: "Corte de comunicación"}, {t: t + 2500, v: {ATEMP1: "22", CLEDR1: "000000", AOLED1: ""}}];
  ok.deepEqual(p.creaCsv().split("\r\n"), ["\uFEFFFecha y hora;ATEMP1;CLEDR1;AOLED1", "31/12/2026 10:35:12;21,5;#001E10;a, b", "31/12/2026 10:35:14;;;", "31/12/2026 10:35:14;22;#000000;", ""]);
  const n = p.creaCsv("nombres").split("\r\n");
  ok.equal(n[0], '\uFEFFFecha y hora;"Aula; planta 1 (°C) · ATEMP1";LED RGB 1 · CLEDR1;Pantalla OLED 128×64 · AOLED1;Notas');
  ok.equal(n[2], "31/12/2026 10:35:14;;;;Corte de comunicación");
  ok.deepEqual(p.creaCsv("tecnico").split("\r\n"), ["fecha,segundos,ATEMP1,CLEDR1,AOLED1,nota", '2026-12-31T10:35:12+01:00,0,21.5,#001E10,"a, b",', "2026-12-31T10:35:14+01:00,2,,,,Corte de comunicación", "2026-12-31T10:35:14+01:00,2.5,22,#000000,,", ""]);
});

for (const version of ["1.0.0", "1.0.1"]) test(`un control guardado con la ${version} se abre completo`, () => {
  const p = carga(), texto = fs.readFileSync(path.join(__dirname, `datos/control-${version}.json`), "utf8"), d = plano(p.leeControl(texto)), original = JSON.parse(texto);
  ok.equal(d.placa, "A"); ok.equal(d.muestreo, "0.5"); ok.equal(d.registros, 300);
  ok.deepEqual(Object.fromEntries(d.elementos), original.elementos);
  const tarjetas = Object.fromEntries(d.tarjetas);
  for (const c of ["ATEMP1", "ALEDM1", "AOLED1"]) ok.deepEqual(tarjetas[c], original.tarjetas[c]);
});

test("lo que se guarda se vuelve a leer igual", () => {
  const p = carga(), {est} = p;
  est.placa = "A"; est.elementos = ["ATEMP1", "ALEDM1"].map(p.describe); est.ocultos.add("ATEMP1");
  est.tarjetas.ALEDM1 = p.limpiaTarjeta({nombre: "Luz", modo: "reglas", reglas: [{union: "Y", sensor: "ATEMP1", op: ">", valor: "25"}], si: {tipo: "fijo", valor: "1"}});
  const d = plano(p.leeControl(JSON.stringify(p.creaControl())));
  ok.deepEqual(d.elementos, [["ATEMP1", false], ["ALEDM1", true]]);
  ok.deepEqual(d.tarjetas, [["ALEDM1", plano(est.tarjetas.ALEDM1)]]);
});

test("un archivo que no vale se rechaza, y lo que no se entiende se descarta", () => {
  const p = carga(), lee = x => p.leeControl(typeof x === "string" ? x : JSON.stringify(x)), base = {formato: "panel-iot-escolar", version: 1, placa: "A"};
  for (const malo of ["", "{", "null", {}, {...base, formato: "otro"}, {...base, placa: "Z"}]) ok.throws(() => lee(malo), p.ErrorPanel);
  ok.throws(() => lee({...base, version: 2}), /versión más nueva/);
  const d = plano(lee({...base, muestreo: 77, registros: 1e9, elementos: {ATEMP1: true, CBATE1: true, "<b>": true},
    tarjetas: {ALEDM1: {nombre: 5, color: "red", vista: "nada", alertas: "x", reglas: [{sensor: "ATEMP1", op: "¿?", valor: "1"}], modo: "reglas"}}}));
  ok.equal(d.muestreo, null); ok.equal(d.registros, 5000); ok.deepEqual(d.elementos, [["ATEMP1", true]]);
  ok.deepEqual(d.tarjetas[0][1], plano(p.limpiaTarjeta()));
});
