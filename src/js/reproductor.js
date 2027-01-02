/* =====================================================================
   REPRODUCIR UN ARCHIVO DE DATOS: los sensores salen de un CSV y los actuadores los manejan las reglas
   ===================================================================== */
function separaCsv(texto, sep) {
  const filas = []; let fila = [], campo = "", dentro = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (dentro) { if (c !== '"') campo += c; else if (texto[i + 1] === '"') { campo += c; i++; } else dentro = false; }
    else if (c === '"' && !campo) dentro = true;
    else if (c === sep) { fila.push(campo); campo = ""; }
    else if (c === "\n") { fila.push(campo); filas.push(fila); fila = []; campo = ""; }
    else if (c !== "\r") campo += c;
  }
  if (campo || fila.length) filas.push([...fila, campo]);
  return filas.filter(f => f.some(x => x.trim()));
}
/* Admite «31/12/2026 10:35:12,5», también sin segundos, y la fecha ISO del formato técnico. */
function leeFecha(texto) {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}),? +(\d{1,2}):(\d{2})(?::(\d{2})(?:[.,](\d))?\d*)?$/.exec(texto.trim());
  return m ? new Date(+m[3], m[2] - 1, +m[1], +m[4], +m[5], +(m[6] || 0), (m[7] || 0) * 100).getTime() : /^\d{4}-\d\d-\d\d[T ]\d/.test(texto.trim()) ? Date.parse(texto.trim()) : NaN;
}
/* Lee los tres formatos de «Descargar datos», aunque una hoja de cálculo los haya vuelto a guardar. */
function leeDatos(texto) {
  const mal = que => new ErrorPanel(`${que} Elige un CSV guardado con «Descargar datos».`);
  texto = texto.replace(/^\uFEFF/, "");
  const primera = texto.split(/\r?\n/, 1)[0], sep = [";", ",", "\t"].reduce((a, b) => primera.split(b).length > primera.split(a).length ? b : a);
  const [titulos = [], ...resto] = separaCsv(texto, sep).map(f => f.map(x => x.trim()));
  if (!/^fecha/i.test(titulos[0] || "")) throw mal("Este archivo no tiene datos del panel.");
  const columnas = new Map(), originales = new Map(); let nota = -1;
  titulos.forEach((x, i) => {
    const m = /(?:^|· )([ACM][A-Z]{4}[1-9])(_original)?$/.exec(x);
    if (m) { const donde = m[2] ? originales : columnas; if (!donde.has(m[1])) donde.set(m[1], i); }
    else if (/^notas?$/i.test(x)) nota = i;
  });
  const placa = [...columnas.keys()][0]?.[0], codigos = [...columnas.keys()].filter(c => c[0] === placa);
  if (!codigos.some(c => describe(c).tipo === "S")) throw mal("El archivo no tiene ninguna columna de un sensor.");
  const valor = (c, x = "") => {
    const k = describe(c).clase;
    if (k === "n" || k === "d") return numero(x) === null ? "" : String(numero(x));
    return k === "c" ? x.replace("#", "") : x.replace(/^'(?=[=+\-@])/, "");
  };
  const filas = []; let malas = 0;
  for (const f of resto) {
    let t = leeFecha(f[0]);
    const previa = filas.at(-1)?.t;
    // Una hoja de cálculo puede quitar los segundos: esas medidas se separan un segundo.
    if (!(t > previa) && previa !== undefined || Number.isNaN(t)) { if (previa === undefined) { malas++; continue; } t = previa + 1000; malas++; }
    const v = Object.fromEntries(codigos.map(c => [c, valor(c, f[originales.get(c) ?? columnas.get(c)])]));
    const [primera = "", ...mas] = (f[nota] || "").replace(/^'(?=[=+\-@])/, "").split(" · "), marca = (primera === CORTE ? mas : [primera, ...mas]).join(" · ");
    filas.push({t, v, corte: primera === CORTE || codigos.every(c => v[c] === ""), ...(marca ? {marca} : {})});
  }
  if (!filas.length) throw mal("El archivo no tiene ninguna medida con una fecha que se entienda.");
  // En el técnico están las lecturas de la placa. En los otros dos, los valores ya calibrados.
  return {placa, codigos, filas, malas, crudo: /^segundos$/i.test(titulos[1] || "")};
}

class EnlaceArchivo extends EnlaceSimulado {
  /* mas: actuadores que no están en el archivo, pero tienen reglas. */
  constructor(datos, nombre, mas = []) {
    super(datos.placa, "");
    this.datos = datos; this.filas = datos.filas; this.yaCalibrado = !datos.crudo;
    this.codigos = [...new Set([...datos.codigos, ...mas])];
    // Sin ningún actuador no habría dónde probar una regla.
    if (!this.codigos.some(c => describe(c).tipo === "A")) this.codigos.push({A: "ALEDI1", C: "CLEDT1", M: "MLEDM1"}[datos.placa]);
    this.manejable = false; this.titulo = `Reproduciendo: ${nombre}`; this.nombre = nombre;
    this.cuenta = "Revisa las reglas y pulsa «Reproducir». Los actuadores no repiten lo que hicieron: los manejas tú o las reglas."
      + (datos.malas ? ` ${datos.malas === 1 ? "Una fecha no se entiende o se repite" : `${datos.malas} fechas no se entienden o se repiten`}: la hora de esas medidas es aproximada.` : "");
    this.i = -1; this.velocidad = 1; this.pausado = true; this.paso = true;
  }
  async abrir() {}
  tarda() { return 0; }
  get acabado() { return this.i >= this.filas.length - 1; }
  get fila() { return this.filas[Math.max(0, this.i)]; }
  get hora() { return this.fila.t; }
  /* Entre dos medidas, el tiempo del archivo, con 10 segundos como mucho. */
  periodo() { return this.acabado ? 500 : Math.min(10000, this.filas[this.i + 1].t - this.hora) / this.velocidad; }
  /* ¿Toca pasar a otra medida? Cada una se usa una sola vez y ninguna se salta. */
  avanza(pasado) {
    if (this.acabado || !this.paso && (this.pausado || pasado < this.periodo() - 10)) return false;
    this.paso = false; this.i++;
    if (this.acabado) this.pausado = true;
    return true;
  }
  valor(codigo) { return describe(codigo).tipo === "A" ? super.valor(codigo) : this.fila.v[codigo] ?? ""; }
}

async function abreArchivoDatos(archivo) {
  if (archivo.size > 2e7) throw new ErrorPanel("El archivo es demasiado grande para reproducirlo.");
  const datos = leeDatos(await archivo.text());
  if (est.fase !== "desconectado") return;
  $("placa").value = datos.placa; adapta(); guarda();
  reproduceDatos(datos, archivo.name.slice(0, 60));
}
function reproduceDatos(datos, nombre) {
  const conReglas = Object.keys(est.tarjetas).filter(c => c[0] === datos.placa && describe(c).tipo === "A" && est.tarjetas[c].si && !est.ocultos.has(c));
  const enlace = new EnlaceArchivo(datos, nombre, conReglas), caben = numRegistros();
  if (datos.filas.length > caben) enlace.cuenta += ` El archivo tiene ${datos.filas.length} medidas y se guardan las últimas ${caben}: puedes cambiar «Registros que se guardan».`;
  conectar(enlace);
}
/* Otra vez desde la primera medida, para comparar dos reglas con los mismos datos. */
async function repiteArchivo() {
  const {datos, nombre} = est.enlace;
  await desconectar(); reproduceDatos(datos, nombre);
}
