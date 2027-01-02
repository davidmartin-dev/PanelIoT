/* =====================================================================
   2. ENLACES: todos ofrecen abrir(), pide(texto, espera) y cerrar()
   ===================================================================== */
/* El navegador frena los temporizadores de una pestaña oculta, pero no los de un Worker: así se sigue midiendo. */
const pausa = (() => {
  const esperan = new Map(), normal = ms => new Promise(r => setTimeout(r, ms));
  let obrero = null, n = 0;
  try {
    const url = URL.createObjectURL(new Blob(["onmessage = e => setTimeout(() => postMessage(e.data[0]), e.data[1])"], {type: "text/javascript"}));
    obrero = new Worker(url);
    const acaba = id => { const r = esperan.get(id); esperan.delete(id); r?.(); };
    obrero.onmessage = e => acaba(e.data);
    obrero.onerror = () => { obrero = null; for (const id of [...esperan.keys()]) acaba(id); };
  } catch (e) { obrero = null; }
  return ms => obrero ? new Promise(r => { esperan.set(++n, r); obrero.postMessage([n, ms]); }) : normal(ms);
})();
class ErrorPanel extends Error {}
class ErrorCable extends ErrorPanel { constructor() { super("Se ha perdido la conexión USB."); } }
const esLinux = () => /Linux/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent);

/* Nombre y versión del programa de la placa. Los programas anteriores al 1.1 contestan ERROR=ORDEN. */
function analizaInfo(texto) {
  const m = /^NOMBRE=([^,]*),VERSION=([\w.]{1,12})/.exec(texto);
  if (!m) return {nombre: "", version: ""};
  let nombre = m[1];
  try { nombre = decodeURIComponent(nombre); } catch (e) {}
  return {nombre: nombre.replace(/[\x00-\x1f]/g, "").trim().slice(0, 20), version: m[2]};
}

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
    catch (e) { throw new ErrorPanel("No se puede abrir el puerto USB. Cierra el IDE de Arduino, mBlock o MakeCode y vuelve a intentarlo." + (esLinux() ? " En Ubuntu puede faltar el permiso: escribe en un terminal «sudo usermod -aG dialout $USER», cierra la sesión del equipo y vuelve a entrar." : "")); }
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
    if (this.roto) throw new ErrorCable();
    this.bytes = [];
    await this.escritor.write(datos);
    const limite = performance.now() + espera;
    while (performance.now() < limite) {
      const r = busca(this.bytes);
      if (r !== null) return r;
      if (this.roto) throw new ErrorCable();
      await pausa(8);
    }
    throw new Error("La placa no contesta");
  }
  // Arduino y micro:bit: una línea de ida y otra de vuelta. Las que empiezan por # se ignoran.
  pide(orden, espera = this.espera) {
    const esDatos = orden.startsWith("datos"), esInfo = orden === "info";
    return this.espeta(new TextEncoder().encode(orden + "\n"), bytes => {
      const lineas = new TextDecoder().decode(new Uint8Array(bytes)).split("\n");
      lineas.pop();
      for (const l of lineas.map(x => x.trim()))
        if (l.startsWith("ERROR=") || (esInfo ? l.startsWith("NOMBRE=") : /^[ACM][A-Z]{4}[1-9]([,=]|$)/.test(l) && /^.{6}=/.test(l) === esDatos)) return l;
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

