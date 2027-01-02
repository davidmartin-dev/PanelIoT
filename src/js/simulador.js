/* Simulador: una placa inventada con todos los elementos de un kit. */
class EnlaceSimulado {
  constructor(placa, kit) {
    this.codigos = [];
    for (const [clave, c] of CATALOGO) {
      if (clave[0] !== placa) continue;
      if (placa === "C" && c.kit !== "i" && !c.kit.includes(kit)) continue;
      const veces = c.abr === "SERV" && kit === "d" && placa === "C" ? 1 : c.unidades;
      for (let i = 1; i <= veces; i++) this.codigos.push(clave + i);
    }
    this.act = {}; this.t0 = performance.now();
    this.averias = {sinDato: new Set(), muda: false};   // averías provocadas; de momento, solo para las pruebas
  }
  async abrir() { await pausa(400); }
  valor(codigo, k) {
    if (this.averias.sinDato.has(codigo)) return "";
    const c = describe(codigo), t = (performance.now() - this.t0) / 1000;
    if (c.tipo === "A") return this.act[codigo] ?? (c.clase === "c" ? "000000" : c.clase === "n" ? String(Math.max(0, c.min)) : c.clase === "d" ? "0" : "");
    const onda = (Math.sin(t / (6 + k % 7) + k * 1.7) + Math.sin(t / (2.3 + k % 3) + k)) / 4 + .5;
    if (c.clase === "d") return onda > .62 ? "1" : "0";
    if (c.clase === "o") return ["blanco", "rojo", "verde", "azul", "negro"][Math.floor(onda * 4.99)];
    // Las magnitudes ambientales se mueven en un margen creíble, no en todo su rango.
    const real = {TEMP: [19, 26], TSON: [18, 40], TBMP: [19, 26], TEMI: [22, 30], TNTC: [19, 26], TLMC: [19, 26], HUME: [40, 60], PRES: [1005, 1020], BATE: [70, 90], RSSI: [-75, -50]}[c.abr];
    const [a, b] = real || [c.min, c.max];
    const v = a + (b - a) * onda;
    return b - a <= 60 && c.abr !== "LINE" && c.abr !== "INUV" ? v.toFixed(1) : String(Math.round(v));
  }
  async pide(orden) {
    await pausa(40 + Math.random() * 80);
    if (this.averias.muda) throw new Error("La placa no contesta");
    const [que, resto] = orden.split("?");
    if (que === "info") return "NOMBRE=,VERSION=" + VERSION.split(" ")[0];
    if (que === "inventario") return this.codigos.join(",");
    for (const par of (resto || "").split("&")) {
      const i = par.indexOf("=");
      if (i > 0 && this.codigos.includes(par.slice(0, i))) this.act[par.slice(0, i)] = par.slice(i + 1);
    }
    return this.codigos.map((c, k) => `${c}=${this.valor(c, k)}`).join(",");
  }
  async cerrar() {}
}

