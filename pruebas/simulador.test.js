const test = require("node:test"), ok = require("node:assert/strict");
const {carga, plano} = require("./carga.js");

test("sensores a mano y averías: cada uno va por su cuenta", () => {
  const p = carga(), s = new p.EnlaceSimulado("M"), v = c => s.valor(c, s.codigos.indexOf(c));
  s.mano.MPOTE1 = "700"; s.mano.MBOTA1 = "1"; ok.equal(v("MPOTE1"), "700"); ok.equal(v("MBOTA1"), "1");
  s.averias.sinDato.add("MPOTE1"); ok.equal(v("MPOTE1"), ""); s.averias.sinDato.clear();
  s.averias.ruido = true;
  const n = Array.from({length: 200}, () => +v("MPOTE1"));
  ok.ok(Math.min(...n) < 695 && Math.max(...n) > 705 && n.every(x => x >= 660 && x <= 740)); ok.equal(v("MBOTA1"), "1");
  s.mano.MPOTE1 = "1023"; ok.ok(Array.from({length: 50}, () => +v("MPOTE1")).every(x => x <= 1023));
});

test("escenarios: el actuador cambia el sensor principal en las tres placas", () => {
  const p = carga(), tiene = {A: {huerto: "1", aula: "100", invernadero: "100", robot: "100"}, M: {huerto: "100", aula: "100", invernadero: "100", robot: "100"}, C: {huerto: "100", aula: "FFFFFF", invernadero: "100", robot: "200"}};
  for (const placa of "AMC") for (const cual of ["huerto", "aula", "invernadero", "robot"]) {
    const s = new p.EnlaceSimulado(placa, "b", cual), yo = `${placa} ${cual}`, v = () => +s.valor(s.codigos[0], 0), act = s.codigos.filter(c => p.describe(c).tipo === "A");
    for (const c of s.codigos) ok.equal(p.describe(c).raro, "", c);
    ok.equal(p.describe(s.codigos[0]).tipo, "S"); ok.ok(act.length, yo);
    const inicio = v(); s.avanzaModelo(10); const solo = v();
    for (const c of act) s.act[c] = tiene[placa][cual];
    s.avanzaModelo(.5); const antes = cual === "aula" ? (s.act = {}, s.avanzaModelo(.25), v()) : v();
    for (const c of act) s.act[c] = tiene[placa][cual];
    s.avanzaModelo(cual === "aula" ? .25 : 8); const luego = v();
    if (cual === "huerto") ok.ok(solo < inicio && luego > antes, yo);
    if (cual === "aula") ok.ok(luego > antes + p.describe(s.codigos[0]).max * .2, yo);
    if (cual === "invernadero") ok.ok(solo > inicio && luego < antes, yo);
    if (cual === "robot") { ok.ok(solo === inicio && luego < antes, yo); s.act = {}; s.avanzaModelo(10.5); ok.equal(v(), 100, yo + " se despeja"); }
  }
});

test("reproducir: los tres formatos vuelven a dar las mismas medidas", () => {
  const p = carga(), {est} = p, t = new Date(2026, 11, 31, 9, 35, 12).getTime();
  est.elementos = ["MHSUE1", "MBOTA1", "MLRGB1", "MLCDT1"].map(p.describe);
  est.registros = [{t, v: {MHSUE1: "230.5", MBOTA1: "1", MLRGB1: "001E10", MLCDT1: '=a; "b"\nc'}}, {t: t + 2000, v: {}, nota: "Corte de comunicación"}, {t: t + 4500, v: {MHSUE1: "300", MBOTA1: "0", MLRGB1: "000000", MLCDT1: ""}}];
  const espera = est.registros.map(r => ({t: r.t - (r.t % 1000), v: {MHSUE1: "", MBOTA1: "", MLRGB1: "", MLCDT1: "", ...r.v}, corte: !!r.nota}));
  for (const f of ["normal", "nombres", "tecnico"]) { const d = plano(p.leeDatos(p.creaCsv(f))); ok.deepEqual(d.filas, espera, f); ok.equal(d.placa, "M"); ok.equal(d.crudo, f === "tecnico"); ok.equal(d.malas, 0); }
  est.tarjetas.MHSUE1 = p.limpiaTarjeta({nombre: "Tierra · huerto", calibra: {puntos: [[200, 0], [800, 100]], unidad: "%"}});
  ok.equal(p.leeDatos(p.creaCsv("tecnico")).filas[0].v.MHSUE1, "230.5", "la lectura de la placa");
  ok.equal(p.leeDatos(p.creaCsv("nombres")).filas[0].v.MHSUE1, "5.083", "el valor ya calibrado");
});

test("reproducir: archivos tocados por una hoja de cálculo y archivos que no valen", () => {
  const p = carga(), d = plano(p.leeDatos("Fecha y hora;ATEMP1;CBATE1\n31/12/2026 10:35;21,5;3\n31/12/2026 10:35;22;3\n;23;3\n31/12/2026 10:36;24;3\n"));
  ok.deepEqual(d.codigos, ["ATEMP1"]); ok.equal(d.malas, 2);
  ok.deepEqual(d.filas.map(f => f.t - d.filas[0].t), [0, 1000, 2000, 60000]); ok.deepEqual(d.filas.map(f => f.v.ATEMP1), ["21.5", "22", "23", "24"]);
  for (const malo of ["", "hola", "Fecha y hora;X\n1;2", "Fecha y hora;ALEDM1\n31/12/2026 10:35:00;1", "Fecha y hora;ATEMP1\n", "Fecha y hora;ATEMP1\nayer;1"]) ok.throws(() => p.leeDatos(malo), p.ErrorPanel, malo);
});

test("reproducir: una medida cada vez, al ritmo del archivo, con pausa y paso a paso", () => {
  const p = carga(), x = new p.EnlaceArchivo(p.leeDatos("fecha,segundos,ATEMP1,nota\n" + [0, 2, 4, 64, 66].map(s => `${new Date(Date.UTC(2027, 0, 1, 9, 0, s)).toISOString()},${s},${20 + s},`).join("\n")), "a.csv");
  ok.deepEqual(plano(x.codigos), ["ATEMP1", "ALEDI1"], "sin actuadores, se añade un LED");
  ok.equal(x.avanza(Infinity), true); ok.equal(x.valor("ATEMP1"), "20");
  ok.equal(x.avanza(99999), false, "empieza en pausa"); x.paso = true; ok.equal(x.avanza(0), true); ok.equal(x.valor("ATEMP1"), "22");
  x.pausado = false; ok.equal(x.avanza(1000), false); x.velocidad = 2; ok.equal(x.avanza(1000), true);
  ok.equal(x.periodo(), 5000, "un hueco largo dura 10 segundos como mucho, y a doble velocidad, 5");
  ok.equal(x.avanza(5000), true); ok.equal(x.avanza(5000), true); ok.equal(x.acabado && x.pausado, true); ok.equal(x.avanza(1e9), false);
});
