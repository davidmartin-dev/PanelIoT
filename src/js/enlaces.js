/* =====================================================================
   2. ENLACES: todos ofrecen abrir(), pide(texto, espera) y cerrar()
   ===================================================================== */
const pausa = ms => new Promise(r => setTimeout(r, ms));
class ErrorPanel extends Error {}

class EnlaceRed {
  constructor(ip, clave) { this.ip = ip; this.clave = clave; this.espera = 6000; this.corte = new AbortController(); }
  async abrir() {}
  async pide(orden, espera = this.espera) {
    const [ruta, resto] = orden.split("?");
    const p = [];
    if (this.clave) p.push("clave=" + encodeURIComponent(this.clave));
    if (resto) p.push(resto);
    const plazo = AbortSignal.any([this.corte.signal, AbortSignal.timeout(espera)]);
    const r = await fetch(`http://${this.ip}/${ruta}${p.length ? "?" + p.join("&") : ""}`, {cache: "no-store", signal: plazo});
    return (await r.text()).trim();
  }
  async cerrar() { this.corte.abort(); }
}

class EnlaceUsb {
  constructor(puerto) { this.puerto = puerto; this.bytes = []; this.recibido = []; this.espera = 3000; }
  async abrir() {
    try { await this.puerto.open({baudRate: 115200, bufferSize: 8192}); }
    catch (e) { throw new ErrorPanel("No se puede abrir el puerto USB. Cierra el IDE de Arduino, mBlock o MakeCode y vuelve a intentarlo."); }
    this.lector = this.puerto.readable.getReader();
    this.escritor = this.puerto.writable.getWriter();
    this.leer();
  }
  async leer() {
    try {
      for (;;) {
        const {value, done} = await this.lector.read();
        if (done) break;
        for (const b of value) { this.bytes.push(b); this.recibido.push(b); }
        if (this.recibido.length > 4000) this.recibido.splice(0, 2000);
        if (this.bytes.length > 20000) this.bytes.splice(0, 10000);
      }
    } catch (e) { /* el cable se ha desconectado */ }
    this.roto = true;
  }
  async espeta(datos, busca, espera) {
    if (this.roto) throw new ErrorPanel("Se ha perdido la conexión USB.");
    this.bytes = [];
    await this.escritor.write(datos);
    const limite = performance.now() + espera;
    while (performance.now() < limite) {
      const r = busca(this.bytes);
      if (r !== null) return r;
      if (this.roto) throw new ErrorPanel("Se ha perdido la conexión USB.");
      await pausa(8);
    }
    throw new Error("La placa no contesta");
  }
  // Arduino y micro:bit: una línea de ida y otra de vuelta. Las que empiezan por # se ignoran.
  pide(orden, espera = this.espera) {
    const esDatos = orden.startsWith("datos");
    return this.espeta(new TextEncoder().encode(orden + "\n"), bytes => {
      const lineas = new TextDecoder().decode(new Uint8Array(bytes)).split("\n");
      lineas.pop();
      for (const l of lineas.map(x => x.trim()))
        if (l.startsWith("ERROR=") || (/^[ACM][A-Z]{4}[1-9]([,=]|$)/.test(l) && /^.{6}=/.test(l) === esDatos)) return l;
      return null;
    }, espera);
  }
  /* Resumen de lo que ha llegado por el cable, para encontrar la causa de un fallo. */
  detalle() {
    const t = new TextDecoder().decode(new Uint8Array(this.recibido)).replace(/[^\x20-\x7e]+/g, " ").trim();
    return t ? ` Detalle técnico: ${t.slice(-300)}` : " Detalle técnico: no ha llegado ningún dato por el cable.";
  }
  async cerrar() {
    try { await this.lector.cancel(); this.lector.releaseLock(); } catch (e) {}
    try { this.escritor.releaseLock(); } catch (e) {}
    try { await this.puerto.close(); } catch (e) {}
  }
}

/* CyberPi por USB: el programa del alumno no recibe texto. La página pide a la
   placa que ejecute la función cyberpi.panel(...), con el formato de Makeblock. */
class EnlaceCyberPi extends EnlaceUsb {
  constructor(puerto) { super(puerto); this.n = 0; this.funcion = "panel"; }
  async abrir() {
    await super.abrir();
    try { await this.puerto.setSignals({dataTerminalReady: false, requestToSend: false}); } catch (e) {}
    await pausa(2000);
  }
  trama(expresion) {
    const g = [...new TextEncoder().encode(expresion)];
    this.n = this.n % 0xFFFF + 1;
    const c = [0x28, 0x01, this.n & 255, this.n >> 8, g.length & 255, g.length >> 8, ...g];
    const lo = c.length & 255, hi = c.length >> 8;
    return new Uint8Array([0xF3, (0xF3 + lo + hi) & 255, lo, hi, ...c, c.reduce((a, b) => a + b, 0) & 255, 0xF4]);
  }
  static busca(b, n) {
    for (let i = 0; i + 10 <= b.length; i++) {
      if (b[i] !== 0xF3 || ((0xF3 + b[i + 2] + b[i + 3]) & 255) !== b[i + 1]) continue;
      const fin = i + 5 + (b[i + 2] | b[i + 3] << 8);
      if (fin >= b.length || b[fin] !== 0xF4 || b[i + 4] !== 0x28 || (b[i + 6] | b[i + 7] << 8) !== n) continue;
      let c = b.slice(i + 8, fin - 1);
      if (c.length >= 2 && (c[0] | c[1] << 8) === c.length - 2) c = c.slice(2);
      return new TextDecoder().decode(new Uint8Array(c));
    }
    return null;
  }
  async pide(orden, espera = this.espera) {
    // Pedir una función que aún no existe daría un error en la placa. Con getattr(…, str) devuelve la misma orden.
    const f = this.vale ? `__import__("cyberpi").${this.funcion}` : `getattr(__import__("cyberpi"),"${this.funcion}",str)`;
    const datos = this.trama(`${f}(${JSON.stringify(orden)})`), n = this.n;
    let r;
    try { r = await this.espeta(datos, b => EnlaceCyberPi.busca(b, n), espera); }
    catch (e) { this.cambia(); throw e; }
    const m = /^\{\s*"ret"\s*:\s*"([\s\S]*)"\s*\}$/.exec(r);
    if (!m) { this.cambia(); throw new Error("Respuesta no válida del CyberPi"); }
    if (!this.vale && m[1].trim() === orden) { this.sinPrograma = true; this.cambia(); throw new Error("El programa del panel no está en marcha"); }
    this.vale = true;
    return m[1].trim();
  }
  // Los programas de prueba de la fase 1 llaman panel_prueba a la función.
  cambia() { if (!this.vale) this.funcion = this.funcion === "panel" ? "panel_prueba" : "panel"; }
}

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
  }
  async abrir() { await pausa(400); }
  valor(codigo, k) {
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
    const [que, resto] = orden.split("?");
    if (que === "inventario") return this.codigos.join(",");
    for (const par of (resto || "").split("&")) {
      const i = par.indexOf("=");
      if (i > 0 && this.codigos.includes(par.slice(0, i))) this.act[par.slice(0, i)] = par.slice(i + 1);
    }
    return this.codigos.map((c, k) => `${c}=${this.valor(c, k)}`).join(",");
  }
  async cerrar() {}
}

