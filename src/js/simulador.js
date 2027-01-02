/* Escenarios: pocos elementos y un modelo sencillo, para ver el efecto de una regla.
   Cada placa usa los suyos; el primer código es el sensor que cambia y los rótulos dicen qué representa cada uno. */
const ESCENARIOS = {
  huerto: {nombre: "Huerto", cuenta: "La tierra se seca poco a poco y la bomba la riega.",
    A: {ASANA1: "Humedad del suelo", ATEMP1: "", APULS1: "", AADIG1: "Bomba de agua"}, C: {CHSUE1: "", CTEMP1: "", CBOTA1: "", CBOMB1: ""}, M: {MHSUE1: "", MTNTC1: "", MBOTA1: "", MBOMB1: ""}},
  aula: {nombre: "Aula", cuenta: "La luz cambia durante un día de dos minutos y sube con la lámpara.",
    A: {ALUZA1: "", ASONE1: "", APULS1: "", ALEDV1: "Lámpara"}, C: {CLUZI1: "", CSONI1: "", CBOTA1: "", CLEDT1: "Lámpara"}, M: {MLUZA1: "", MSONI1: "", MBOTA1: "", MLEDA1: "Lámpara"}},
  invernadero: {nombre: "Invernadero", cuenta: "El sol lo calienta hasta 38 °C y el ventilador lo enfría.",
    A: {ATEMP1: "", AHUME1: "", APULS1: "", AAANA1: "Ventilador"}, C: {CTEMP1: "", CHUME1: "", CBOTA1: "", CMOTO1: "Ventilador"}, M: {MTNTC1: "", MLUZA1: "", MBOTA1: "", MMOTO1: "Ventilador"}},
  robot: {nombre: "Robot", cuenta: "Al avanzar se acerca a un obstáculo. Si se queda cerca 10 segundos parado, el camino se despeja.",
    A: {ASANA1: "Distancia al obstáculo, en cm", APULS1: "", AAANA1: "Motor"}, C: {CDIST1: "", CBOTA1: "", CMENC1: "Motor izquierdo", CMENC2: "Motor derecho"}, M: {MDIST1: "", MBOTA1: "", MMOTO1: "Motor izquierdo", MMOTO2: "Motor derecho"}}
};
const entreLimites = (v, a, b) => Math.min(b, Math.max(a, v));

/* Simulador: una placa inventada con todos los elementos de un kit, o con los de un escenario. */
class EnlaceSimulado {
  constructor(placa, kit, escenario = "") {
    this.codigos = [];
    const e = this.escenario = ESCENARIOS[escenario];
    if (e) { this.codigos = Object.keys(e[placa]); this.rotulos = e[placa]; this.cuenta = `${e.nombre}. ${e.cuenta}`; this.cual = escenario; }
    else for (const [clave, c] of CATALOGO) {
      if (clave[0] !== placa) continue;
      if (placa === "C" && c.kit !== "i" && !c.kit.includes(kit)) continue;
      const veces = c.abr === "SERV" && kit === "d" && placa === "C" ? 1 : c.unidades;
      for (let i = 1; i <= veces; i++) this.codigos.push(clave + i);
    }
    this.act = {}; this.t0 = this.previo = performance.now();
    this.manejable = true;                  // ¿se pueden mover sus sensores a mano?
    this.mano = {};                         // sensores movidos a mano
    this.averias = {sinDato: new Set(), muda: false, ruido: false};
    this.modelo = {humedad: 60, temperatura: 24, distancia: 100, dia: 15, quieto: 0};
  }
  async abrir() { await pausa(400); }
  /* De −1 a 1: cuánto está trabajando un actuador. */
  fuerza(codigo) {
    const e = describe(codigo), v = this.act[codigo] ?? "0";
    return e.clase === "c" ? Math.max(...[0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16) || 0)) / 255 : e.clase === "d" ? +v : (+v || 0) / e.max;
  }
  avanzaModelo(segundos) {
    const m = this.modelo, act = this.codigos.filter(c => describe(c).tipo === "A").map(c => this.fuerza(c)), f = act.reduce((a, b) => a + b, 0) / act.length;
    for (let queda = segundos; queda > 0; queda -= .25) {
      const s = Math.min(.25, queda);
      m.humedad = entreLimites(m.humedad + (4 * f - .6) * s, 0, 100);
      m.temperatura += (38 - 22 * Math.abs(f) - m.temperatura) * s / 40;
      m.dia = (m.dia + s) % 120;
      m.distancia = entreLimites(m.distancia - 12 * f * s, 0, 100);
      m.quieto = Math.abs(f) < .02 && m.distancia < 60 ? m.quieto + s : 0;
      if (m.quieto >= 10) { m.distancia = 100; m.quieto = 0; }
    }
    m.lampara = f;
  }
  /* El sensor principal del escenario, en la escala de su placa. */
  principal(c) {
    const m = this.modelo;
    if (this.cual === "huerto") return Math.round(c.max > 100 ? 200 + m.humedad * 6 : m.humedad);
    if (this.cual === "invernadero") return m.temperatura.toFixed(1);
    if (this.cual === "robot") return entreLimites(m.distancia, c.unidad ? c.min : 0, c.max).toFixed(c.unidad ? 1 : 0);
    return Math.round(c.max * (.06 + .64 * Math.max(0, Math.sin(m.dia / 120 * 2 * Math.PI)) + .25 * (m.lampara || 0)));
  }
  valor(codigo, k) {
    const c = describe(codigo), t = (performance.now() - this.t0) / 1000;
    if (c.tipo === "A") return this.act[codigo] ?? (c.clase === "c" ? "000000" : c.clase === "n" ? String(Math.max(0, c.min)) : c.clase === "d" ? "0" : "");
    if (this.averias.sinDato.has(codigo)) return "";
    const v = this.mano[codigo] ?? (this.escenario && k === 0 ? String(this.principal(c)) : this.escenario && c.clase === "d" ? "0" : this.onda(c, k, t));
    if (!this.averias.ruido || c.clase !== "n") return v;
    const [a, b] = ESCALA[c.abr] || [c.min, c.max], n = entreLimites(+v + (Math.random() - .5) * .06 * (b - a), c.min, c.max);
    return v.includes(".") || b - a <= 60 ? n.toFixed(1) : String(Math.round(n));
  }
  onda(c, k, t) {
    const onda = (Math.sin(t / (6 + k % 7) + k * 1.7) + Math.sin(t / (2.3 + k % 3) + k)) / 4 + .5;
    if (c.clase === "d") return onda > .62 ? "1" : "0";
    if (c.clase === "o") return ["blanco", "rojo", "verde", "azul", "negro"][Math.floor(onda * 4.99)];
    // Las magnitudes ambientales se mueven en un margen creíble, no en todo su rango.
    const real = {TEMP: [19, 26], TSON: [18, 40], TBMP: [19, 26], TEMI: [22, 30], TNTC: [19, 26], TLMC: [19, 26], HUME: [40, 60], PRES: [1005, 1020], BATE: [70, 90], RSSI: [-75, -50]}[c.abr];
    const [a, b] = real || [c.min, c.max];
    const v = a + (b - a) * onda;
    return b - a <= 60 && c.abr !== "LINE" && c.abr !== "INUV" ? v.toFixed(1) : String(Math.round(v));
  }
  tarda() { return 40 + Math.random() * 80; }
  async pide(orden) {
    await pausa(this.tarda());
    const ahora = performance.now();
    // Si la página ha estado parada, el modelo no da un salto.
    if (this.escenario) this.avanzaModelo(Math.min(15, (ahora - this.previo) / 1000));
    this.previo = ahora;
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

/* ---------- Mandos del simulador ---------- */
/* En la tarjeta de un sensor: moverlo a mano, dejarlo en automático o quitarle el dato. */
function creaMandoSimulado(carta) {
  const {e, raiz} = carta, caja = document.createElement("fieldset"), c = e.codigo;
  caja.className = "t-sim"; caja.hidden = true;
  const campo = e.clase === "n" ? '<input type="range" aria-label="Valor simulado">' : e.clase === "d" ? `<label class="interruptor"><input type="checkbox" role="switch" aria-label="Valor simulado"><span></span></label>`
    : e.clase === "o" ? `<select aria-label="Valor simulado">${listaDe(e).map(x => `<option>${x}</option>`).join("")}</select>` : "";
  caja.innerHTML = `<legend class="oculto">Simulador</legend>${campo}<div class="modos"><button type="button">Automático</button><button type="button">A mano</button><button type="button">Sin dato</button></div>`;
  const i = caja.querySelector("input,select"), [auto, mano, nada] = caja.querySelectorAll("button"), s = () => est.enlace;
  if (e.clase === "n") { const [a, b] = ESCALA[e.abr] || [e.min, e.max]; i.min = a; i.max = b; i.step = b - a <= 60 ? .1 : 1; }
  const lee = () => e.clase === "d" ? (i.checked ? "1" : "0") : i.value;
  const pon = (valor, perdido) => {
    if (!s()?.manejable) return;
    if (valor === null) delete s().mano[c]; else s().mano[c] = valor;
    perdido ? s().averias.sinDato.add(c) : s().averias.sinDato.delete(c);
    carta.pintaSim(); despierta();
  };
  if (i) i.oninput = () => pon(lee(), false); else mano.hidden = true;
  auto.onclick = () => pon(null, false); mano.onclick = () => pon(lee(), false); nada.onclick = () => pon(s()?.mano[c] ?? null, !s()?.averias.sinDato.has(c));
  carta.pintaSim = () => {
    const x = s(), activo = est.fase === "conectado" && !!x?.manejable;
    caja.hidden = !activo;
    if (!activo) return;
    const perdido = x.averias.sinDato.has(c), suyo = x.mano[c], v = suyo ?? est.crudos[c];
    for (const [b, si] of [[auto, !perdido && suyo === undefined], [mano, !perdido && suyo !== undefined], [nada, perdido]]) b.setAttribute("aria-pressed", String(si));
    if (i && v && (suyo === undefined || document.activeElement !== i)) { if (e.clase === "d") i.checked = v === "1"; else i.value = v; }
    if (e.clase === "d") i.nextElementSibling.textContent = palabra(e, lee()).replace(/^./, l => l.toUpperCase());
  };
  raiz.querySelector(".t-pie").before(caja);
}
/* La barra de la sección de tarjetas: averías de toda la placa o mandos de la reproducción. */
function pintaBarraSimulador() {
  const x = est.fase === "conectado" ? est.enlace : null, archivo = x?.filas;
  $("barraSim").hidden = !x?.manejable; $("barraCsv").hidden = !archivo;
  if (x?.manejable) { $("muda").checked = x.averias.muda; $("ruido").checked = x.averias.ruido; }
  if (!archivo) return;
  $("reproduce").textContent = x.pausado ? "Reproducir" : "Pausar";
  $("reproduce").disabled = $("unPaso").disabled = x.acabado;
  const r = x.filas[Math.max(0, x.i)], f = new Date(r.t);
  $("dondeVa").textContent = `Medida ${Math.max(0, x.i) + 1} de ${x.filas.length} · ${f.toLocaleDateString("es-ES")}, ${f.toLocaleTimeString("es-ES")}${x.acabado ? " · fin del archivo" : ""}`;
}
