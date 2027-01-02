const test = require("node:test"), ok = require("node:assert/strict");
const {carga, plano} = require("./carga.js");
const T = Date.UTC(2026, 11, 31, 9, 35, 12);

test("estadística: valores conocidos, huecos y tiempo activo", () => {
  const p = carga(), s = p.estadistica([2, 4, 4, 4, 5, 5, 7, 9].map((y, i) => ({t: i * 1000, y})));
  ok.deepEqual([s.n, s.min, s.max, s.media, s.mediana, s.desviacion], [8, 2, 9, 5, 4.5, 2]);
  ok.equal(p.estadistica([{t: 0, y: null}]), null);
  // 2 s en 1 y 2 s en 0; el hueco no cuenta.
  ok.equal(p.estadistica([[0, 1], [2, 0], [4, 0], [5, null], [100, 1]].map(([t, y]) => ({t: t * 1000, y}))).activo, .5);
  ok.equal(p.estadistica([{t: 0, y: 1}]).activo, null);
});

test("intervalo y pausa: qué registros se ven", () => {
  const p = carga(), {est} = p;
  est.registros = Array.from({length: 100}, (_, i) => ({t: T + i * 2000, v: {}}));
  ok.equal(p.registrosVistos().length, 100);
  p.campos.intervalo.value = "60";
  ok.equal(p.registrosVistos().length, 31); ok.equal(p.registrosVistos().at(-1).t, T + 198000);
  est.foto = est.registros.slice(0, 50);
  ok.equal(p.registrosVistos().at(-1).t, T + 98000, "en pausa, el minuto es el de la pausa");
});

test("comparación: la misma unidad comparte eje y lo que no vale se descarta", () => {
  const p = carga(), e = c => ({e: p.describe(c)});
  ok.deepEqual(plano(p.agrupa(["ATEMP1", "ATEMP2", "AHUME1", "APULS1", "APULS2"].map(e)).map(g => g.length)), [2, 1, 1, 1]);
  p.est.tarjetas.ALUZA1 = p.limpiaTarjeta({calibra: {puntos: [[0, 0], [1, 1]], unidad: "%"}});
  ok.equal(p.agrupa(["ALUZA1", "AHUME1"].map(e)).length, 1, "cuenta la unidad de la calibración");
  ok.deepEqual(plano(p.limpiaComparar(["ATEMP1", "ATEMP1", "AOLED1", 5, "nada", "AHUME1", "APULS1", "APULS2", "ALEDM1", "MTEMI1"])), ["ATEMP1", "AHUME1", "APULS1", "APULS2", "MTEMI1"]);
  ok.deepEqual(plano(p.limpiaComparar("x")), []);
});

test("marcas: salen en dos formatos, el normal no cambia, y se recuperan al reproducir", () => {
  const p = carga(), {est} = p;
  est.elementos = [p.describe("ATEMP1")];
  est.registros = [{t: T, v: {ATEMP1: "21.5"}, marca: "Ventana; abierta"}, {t: T + 2000, v: {}, nota: "Corte de comunicación", marca: "=cable"}, {t: T + 4000, v: {ATEMP1: "22"}, marca: "-uno"}];
  ok.equal(p.creaCsv(), "\uFEFFFecha y hora;ATEMP1\r\n31/12/2026 10:35:12;21,5\r\n31/12/2026 10:35:14;\r\n31/12/2026 10:35:16;22\r\n");
  ok.match(p.creaCsv("nombres"), /21,5;"Ventana; abierta"\r\n.*;;Corte de comunicación · =cable\r\n.*;22;'-uno\r\n/);
  for (const f of ["nombres", "tecnico"]) {
    const filas = plano(p.leeDatos(p.creaCsv(f)).filas);
    ok.deepEqual(filas.map(x => [x.corte, x.marca]), [[false, "Ventana; abierta"], [true, "=cable"], [false, "-uno"]]);
  }
});

test("eventos: reglas, alertas, deslizadores y límite", () => {
  const p = carga(), {est} = p, ultimo = () => est.eventos.at(-1);
  Object.assign(est, {fase: "conectado", elementos: ["ATEMP1", "ALEDM1"].map(p.describe)});
  est.tarjetas.ATEMP1 = p.limpiaTarjeta({alertas: [{op: ">", valor: "30", icono: "aviso", texto: "Mucho calor"}]});
  est.tarjetas.ALEDM1 = p.limpiaTarjeta({modo: "reglas", reglas: [{union: "Y", sensor: "ATEMP1", op: ">", valor: "25"}], si: {tipo: "fijo", valor: "1"}, no: {tipo: "fijo", valor: "0"}});
  const lee = (t, l) => { est.valores = {ATEMP1: t, ALEDM1: l}; p.anotaAlertas(); p.aplicaReglas({}); };
  lee("20", "0"); ok.equal(est.eventos.length, 0, "nada ha cambiado");
  lee("28", "0"); ok.match(ultimo().que, /LED.*» pasa a encendido/); ok.match(ultimo().porque, /^Se cumple: .*mayor que 25 °C \(ahora 28 °C\)/);
  lee("29", "1"); ok.equal(est.eventos.length, 1, "sin cambios no se anota");
  lee("31", "1"); ok.match(ultimo().que, /^Alerta .*Mucho calor/);
  lee("", "1"); ok.equal(est.eventos.length, 2, "sin dato no termina la alerta");
  lee("20", "1"); ok.match(est.eventos[2].que, /^Termina la alerta/); ok.match(ultimo().porque, /^No se cumple/);
  ok.match(p.creaCsvEventos(), /^\uFEFFFecha y hora;Evento;Motivo\r\n\d\d\/\d\d\/\d{4} \d\d:\d\d:\d\d;/);
  for (const v of ["1", "2", "3"]) p.anotaEvento("Motor: " + v, "A mano", "mano AMOTO1");
  ok.equal(est.eventos.length, 5); ok.equal(ultimo().que, "Motor: 3");
  for (let i = 0; i < 600; i++) p.anotaEvento("x" + i);
  ok.equal(est.eventos.length, 500); ok.equal(ultimo().que, "x599");
});
