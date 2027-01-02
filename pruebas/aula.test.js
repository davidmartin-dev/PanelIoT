const test = require("node:test"), ok = require("node:assert/strict"), {createHash} = require("crypto");
const {carga, plano} = require("./carga.js");

test("QR: la misma cuadrícula que la biblioteca «qrcode» de npm, comprobada también con un lector", () => {
  const p = carga(), huella = t => { const m = p.creaQr(t); return [m.length, createHash("sha256").update(m.map(f => f.map(Number).join("")).join()).digest("hex").slice(0, 16)]; };
  ok.deepEqual(huella("WIFI:T:WPA;S:CyberPi-01;P:12345678;;"), [29, "5cbad284be4cdd77"]);
  ok.deepEqual(huella("ñ".repeat(60)), [45, "6bbdfef2ec1c9592"]); ok.deepEqual(huella("x".repeat(213)), [57, "2ecc8426549190a4"]);
  ok.throws(() => p.creaQr("x".repeat(214)), /demasiado largo/);
});

test("QR: el texto de la WiFi, con signos y sin contraseña", () => {
  const p = carga();
  ok.equal(p.textoWifi("CyberPi-01", "12345678"), "WIFI:T:WPA;S:CyberPi-01;P:12345678;;");
  ok.equal(p.textoWifi('a;b"', "1\\2:3,4567"), 'WIFI:T:WPA;S:a\\;b\\";P:1\\\\2\\:3\\,4567;;');
  ok.equal(p.textoWifi("Aula", ""), "WIFI:T:nopass;S:Aula;;");
});

test("orden de las tarjetas: fijadas, movidas y las demás como en el inventario", () => {
  const p = carga(), {est} = p, orden = () => plano(p.ordenadas().map(e => e.codigo));
  est.placa = "A"; est.elementos = ["ATEMP1", "AHUME1", "ALUZA1", "ALEDM1"].map(p.describe);
  ok.deepEqual(orden(), ["ATEMP1", "AHUME1", "ALUZA1", "ALEDM1"]);
  est.puestos = ["ALEDM1", "MTEMI1"]; ok.deepEqual(orden(), ["ALEDM1", "ATEMP1", "AHUME1", "ALUZA1"]);
  est.tarjetas.ALUZA1 = p.limpiaTarjeta({fija: true}); ok.equal(orden()[0], "ALUZA1");
  const d = plano(p.leeControl(JSON.stringify(p.creaControl())));
  ok.deepEqual(d.puestos, ["ALEDM1"]); ok.equal(d.tarjetas[0][1].fija, true);
  ok.deepEqual(plano(p.limpiaPuestos(["ALEDM1", "ALEDM1", 3, "x"])), ["ALEDM1"]);
});

test("solo mirar: no se manda nada, ni a mano ni con reglas", () => {
  const p = carga(), {est} = p;
  Object.assign(est, {fase: "conectado", mira: true, elementos: [p.describe("ALEDM1")], valores: {ALEDM1: "0"}});
  est.tarjetas.ALEDM1 = p.limpiaTarjeta({modo: "reglas", si: {tipo: "fijo", valor: "1"}});
  p.aplicaReglas({}); ok.deepEqual(plano(est.pendientes), {});
  est.mira = false; p.aplicaReglas({}); ok.deepEqual(plano(est.pendientes), {ALEDM1: "1"});
  ok.deepEqual(["1.0.1", "1.1.1", "1.2.0", "1.10.0", "2.0"].map(p.anteriorA12), [true, true, false, false, false]);
});
