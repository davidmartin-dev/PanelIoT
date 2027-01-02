/* =====================================================================
   GRÁFICAS: una por tarjeta, la comparación, la estadística y las imágenes
   ===================================================================== */
const hora = t => new Date(t).toLocaleTimeString("es-ES", $("muestreo").value === "0.5" ? {hour: "numeric", minute: "2-digit", second: "2-digit", fractionalSecondDigits: 1} : undefined);
const seguro = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt()};`);
const recorte = (t, n) => t.length > n ? t.slice(0, Math.max(1, n - 1)) + "…" : t;

/* Lo que se ve: todo o el último tramo. En pausa, los registros de ese momento. */
function registrosVistos() {
  const todos = est.foto || est.registros, tramo = +$("intervalo").value * 1000;
  return tramo && todos.length ? todos.filter(r => r.t >= todos.at(-1).t - tramo) : todos;
}
const puntosDe = (e, registros) => registros.map(r => ({t: r.t, y: numero(calibrado(e, r.v[e.codigo])), marca: r.marca}));
function pintaBarraGraficas() {
  $("pausaGrafica").textContent = est.foto ? "Seguir con las gráficas" : "Pausar gráficas";
  $("pausaGrafica").setAttribute?.("aria-pressed", String(!!est.foto));
  $("pausaGrafica").disabled = !est.foto && !est.registros.length;
  $("marcaAhora").disabled = est.fase !== "conectado" || !est.registros.length;
  $("verEventos").textContent = `Eventos${est.eventos.length ? ` (${est.eventos.length})` : ""}`;
  const texto = est.foto ? "Gráficas en pausa. Las medidas se siguen guardando." : "";
  if ($("textoGraf").textContent !== texto) $("textoGraf").textContent = texto;
}

/* puntos: {t, y}, con y = null donde no hay dato. La desviación es la de todas las medidas (σ).
   activo: parte del tiempo en 1, contada entre medidas seguidas. */
function estadistica(puntos) {
  const ys = puntos.filter(p => p.y !== null).map(p => p.y).sort((a, b) => a - b), n = ys.length;
  if (!n) return null;
  const media = ys.reduce((s, y) => s + y, 0) / n, m = n >> 1;
  let activo = 0, total = 0;
  for (let i = 1; i < puntos.length; i++) {
    const a = puntos[i - 1], b = puntos[i];
    if (a.y === null || b.y === null) continue;
    total += b.t - a.t; if (a.y) activo += b.t - a.t;
  }
  return {n, min: ys[0], max: ys[n - 1], media, mediana: n % 2 ? ys[m] : (ys[m - 1] + ys[m]) / 2, desviacion: Math.sqrt(ys.reduce((s, y) => s + (y - media) ** 2, 0) / n), activo: total ? activo / total : null};
}
function textosEstadistica(e, puntos) {
  const s = estadistica(puntos), dos = n => n.toLocaleString("es-ES", {maximumFractionDigits: 2});
  if (!s) return [];
  const medidas = [["Medidas", dos(s.n)]];
  if (e.clase === "d") return avanzado() && s.activo !== null ? [["Activo", `${Math.round(s.activo * 100)} % del tiempo`], ...medidas] : medidas;
  return [["Mín.", dos(s.min)], ["Máx.", dos(s.max)], ["Media", dos(s.media)], ...(avanzado() ? [["Mediana", dos(s.mediana)], ["Desv. típica", dos(s.desviacion)]] : []), ...medidas];
}

/* Con muchos registros se dibujan el mínimo y el máximo de cada tramo: no se pierde ningún pico. */
function resume(pts, max = 220) {
  if (pts.length <= max) return pts;
  const paso = Math.ceil(pts.length / (max / 2)), r = [];
  for (let i = 0; i < pts.length; i += paso) {
    const tramo = pts.slice(i, i + paso), con = tramo.filter(p => p.y !== null);
    if (!con.length) { r.push(tramo[0]); continue; }
    const lo = con.reduce((a, p) => p.y < a.y ? p : a), hi = con.reduce((a, p) => p.y > a.y ? p : a);
    // Un corte dentro del tramo también se conserva.
    const hueco = tramo.find(p => p.y === null), elegidos = [...new Set([lo, hi, ...(hueco ? [hueco] : [])])];
    r.push(...elegidos.sort((a, b) => a.t - b.t));
  }
  if (r.at(-1) !== pts.at(-1)) r.push(pts.at(-1));
  return r;
}
function marcas(lo, hi) {
  const bruto = (hi - lo) / 3, base = 10 ** Math.floor(Math.log10(bruto)), paso = [1, 2, 5, 10].find(m => m * base >= bruto) * base;
  const a = Math.floor(lo / paso + 1e-9), b = Math.ceil(hi / paso - 1e-9);
  return Array.from({length: b - a + 1}, (_, i) => +((a + i) * paso).toPrecision(10));
}
/* Eje vertical para uno o varios elementos con la misma unidad. */
function eje(elementos, puntos) {
  if (elementos[0].clase === "d") return {ys: [0, 1], rot: ["No", "Sí"]};
  let lo = Infinity, hi = -Infinity;
  for (const p of puntos) if (p.y !== null) { lo = Math.min(lo, p.y); hi = Math.max(hi, p.y); }
  if (lo > hi) { lo = 0; hi = 1; }
  // Un margen mínimo evita que el ruido parezca un gran cambio.
  const minimo = Math.max(...elementos.map(e => e.min === null ? 1 : (e.max - e.min) * .04 * (calibraDe(e) ? Math.abs(pendiente(calibraDe(e))) : 1))), falta = minimo - (hi - lo);
  if (falta > 0) { lo -= falta / 2; hi += falta / 2; }
  const ys = marcas(lo, hi);
  return {ys, rot: ys.map(y => y.toLocaleString("es-ES", {maximumFractionDigits: 3}))};
}
const anchoRotulos = rot => Math.max(...rot.map(r => r.length)) * 6.5 + 9;
function trazo(pts, dig, X, Y) {
  const fin = pts.at(-1).t;
  let d = "", corte = true, previo = null;
  for (const p of resume(pts, dig ? Infinity : 220)) {
    if (p.y === null) { corte = true; continue; }
    const x = X(p.t).toFixed(1), y = Y(p.y).toFixed(1);
    if (dig && !corte && previo === p.y && p.t !== fin) continue;
    d += corte ? `M${x} ${y}h0` : dig ? `H${x}V${y}` : `L${x} ${y}`;
    corte = false; previo = p.y;
  }
  return d;
}
const rejilla = ({ys, rot}, iz, de, Y) => ys.map((y, i) => `<path class="rejilla" d="M${iz} ${Y(y)}H${de}"/><text x="${iz - 6}" y="${Y(y) + 4}" text-anchor="end">${rot[i]}</text>`).join("");
/* Una línea vertical por marca. El texto se omite si no cabe; al señalar el punto se lee entero. */
function dibujaMarcas(puntos, X, iz, de, arriba, abajo, letras) {
  let libre = iz, s = "";
  for (const p of puntos) {
    if (!p.marca) continue;
    const x = X(p.t), texto = recorte(p.marca, letras), ancho = texto.length * 6.2 + 6, izquierda = x + ancho > de;
    s += `<path class="senal" d="M${x.toFixed(1)} ${arriba}V${abajo}"/>`;
    if ((izquierda ? x - ancho : x) < libre) continue;
    s += `<text class="halo senala" x="${(izquierda ? x - 4 : x + 4).toFixed(1)}" y="${abajo - 5}"${izquierda ? ' text-anchor="end"' : ""}>${seguro(texto)}</text>`;
    libre = izquierda ? x + 4 : x + ancho;
  }
  return s;
}

/* ---------- La gráfica de una tarjeta ---------- */
function creaGrafica(e, pts, W, H, letras = 16) {
  const dig = e.clase === "d", con = pts.filter(p => p.y !== null), ab = H - 22, ar = 10, esc = eje([e], con), {ys} = esc, y0 = ys[0], y1 = ys.at(-1);
  const iz = anchoRotulos(esc.rot), de = W - 8, t0 = pts[0].t, t1 = pts.at(-1).t;
  const X = t => iz + (t - t0) / (t1 - t0 || 1) * (de - iz), Y = y => ab - (y - y0) / (y1 - y0) * (ab - ar);
  const umbrales = dig ? [] : [...new Set(ajustes(e.codigo).alertas.flatMap(a => [numero(a.valor), numero(a.valor2)]))].filter(u => u !== null && u >= y0 && u <= y1), u = con.at(-1);
  return {puntos: con.map(p => ({...p, x: X(p.t), alto: Y(p.y)})), html: `<svg class="grafica" viewBox="0 0 ${W} ${H}" tabindex="0" role="img">
${rejilla(esc, iz, de, Y)}${umbrales.map(x => `<path class="umbral" d="M${iz} ${Y(x)}H${de}"/>`).join("")}
<text x="${iz}" y="${H - 3}">${hora(t0)}</text><text x="${de}" y="${H - 3}" text-anchor="end">${hora(t1)}</text>
<path class="linea" d="${trazo(pts, dig, X, Y)}"/><circle class="punto" cx="${X(u.t)}" cy="${Y(u.y)}" r="5"/>${umbrales.map(x => `<text x="${de}" y="${Y(x) < 24 ? Y(x) + 13 : Y(x) - 5}" text-anchor="end" class="halo">alerta: ${corto(x)}</text>`).join("")}${dibujaMarcas(pts, X, iz, de, ar, ab, letras)}<g class="lupa"></g></svg>`};
}
const conDatos = pts => pts.filter(p => p.y !== null).length > 1;
function vistaGrafica(carta) {
  const {e} = carta, pts = puntosDe(e, registrosVistos());
  if (!conDatos(pts)) { carta.puntos = []; vacia(carta, $("intervalo").value && conDatos(puntosDe(e, est.foto || est.registros)) ? "No hay dos medidas en este tiempo" : "La gráfica empieza con la segunda lectura"); return; }
  const W = Math.max(220, carta.vista.clientWidth || 290), g = creaGrafica(e, pts, W, 150);
  carta.puntos = g.puntos;
  ponGrafica(carta, g.html + '<div class="globo" hidden></div>', W, `Gráfica de ${nombreDe(e)}.`, lupa);
  const pie = carta.raiz.querySelector(".t-grafica"), datos = textosEstadistica(e, pts).map(([n, x]) => `<span>${n} <b>${x}</b></span>`).join("");
  pie.hidden = false;
  if (carta.datos !== datos) pie.firstElementChild.innerHTML = carta.datos = datos;
}
/* Pone el dibujo y permite recorrerlo con el ratón, el dedo o las flechas. carta: {vista, puntos, raton} */
function ponGrafica(carta, html, W, rotulo, mira) {
  const antes = carta.vista.querySelector(".grafica"), foco = antes && antes === document.activeElement;
  if (antes) antes.onblur = null;
  carta.vista.innerHTML = html;
  const svg = carta.vista.firstElementChild;
  svg.setAttribute("aria-label", `${rotulo} Usa las flechas izquierda y derecha para recorrer los valores.`);
  svg.onpointermove = ev => { const r = svg.getBoundingClientRect(); carta.raton = (ev.clientX - r.left) / r.width * W; mira(carta); };
  svg.onpointerleave = () => { carta.raton = null; mira(carta); };
  svg.onkeydown = ev => {
    if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return;
    ev.preventDefault();
    const i = carta.raton === null ? carta.puntos.length - 1 : cercano(carta) + (ev.key === "ArrowLeft" ? -1 : 1);
    carta.raton = carta.puntos[Math.min(carta.puntos.length - 1, Math.max(0, i))].x; mira(carta);
  };
  if (foco) svg.focus({preventScroll: true});
  svg.onblur = () => { if (svg.isConnected) { carta.raton = null; mira(carta); } };
  mira(carta);
}
const cercano = c => c.puntos.reduce((m, p, i) => Math.abs(p.x - c.raton) < Math.abs(c.puntos[m].x - c.raton) ? i : m, 0);
function lupa(carta) {
  const g = carta.vista.querySelector(".lupa"), globo = carta.vista.querySelector(".globo");
  if (!g) return;
  globo.hidden = carta.raton === null;
  if (carta.raton === null) { g.innerHTML = ""; return; }
  const p = carta.puntos[cercano(carta)], ancho = carta.vista.clientWidth;
  g.innerHTML = `<path class="cruz" d="M${p.x} 10V128"/><circle class="punto" cx="${p.x}" cy="${p.alto}" r="5"/>`;
  const b = document.createElement("b"); escribeValor(b, carta.e, String(p.y));
  globo.replaceChildren(b, hora(p.t), ...(p.marca ? [document.createElement("br"), p.marca] : []));
  globo.style.left = Math.min(ancho - globo.offsetWidth, Math.max(0, p.x < ancho / 2 ? p.x + 10 : p.x - globo.offsetWidth - 10)) + "px";
}

/* ---------- Comparación ---------- */
/* Cada elemento conserva su color y su tipo de línea: se distinguen también en una copia en blanco y negro. */
const MAX_COMPARAR = 4, COLOR_SERIE = ["#257de0", "#c2410c", "#0f8a6a", "#8a3fb5"], LINEA_SERIE = ["", "8 4", "2 4", "12 4 2 4"];
const comparable = e => e.clase === "n" || e.clase === "d";
/* Como mucho cuatro por placa. */
function limpiaComparar(lista) {
  const cuenta = {}, buenos = [...new Set(Array.isArray(lista) ? lista : [])].filter(c => typeof c === "string" && FORMATO.test(c) && comparable(describe(c)));
  return buenos.filter(c => (cuenta[c[0]] = (cuenta[c[0]] || 0) + 1) <= MAX_COMPARAR);
}
const comparados = () => est.comparar.filter(c => c[0] === est.placa).map((c, i) => ({i, e: est.elementos.find(x => x.codigo === c)})).filter(x => x.e);
/* Con la misma unidad comparten eje. Con otra, van en otra gráfica con el mismo tiempo: dos ejes en una harían ver relaciones que no existen. */
function agrupa(series) {
  const grupos = new Map();
  for (const s of series) {
    const k = s.e.clase === "d" ? s.e.codigo : unidadDe(s.e) ? "u" + unidadDe(s.e) : "a" + s.e.abr;
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(s);
  }
  return [...grupos.values()];
}
function creaComparacion(W) {
  const vistos = registrosVistos(), series = comparados().map(s => ({...s, pts: puntosDe(s.e, vistos)}));
  const grupos = agrupa(series).map(g => ({g, esc: eje(g.map(s => s.e), g.flatMap(s => s.pts)), dig: g[0].e.clase === "d"}));
  const iz = Math.max(...grupos.map(x => anchoRotulos(x.esc.rot))), de = W - 8, t0 = vistos[0].t, t1 = vistos.at(-1).t, X = t => iz + (t - t0) / (t1 - t0 || 1) * (de - iz);
  let y = 0, s = "";
  for (const {g, esc, dig} of grupos) {
    for (const {i, e} of g) {
      y += 19;
      const unidad = unidadDe(e) ? ` (${unidadDe(e)})` : "";
      s += `<path class="serie" stroke="${COLOR_SERIE[i]}" stroke-dasharray="${LINEA_SERIE[i]}" d="M${iz} ${y - 4}h30"/><text class="nombre halo" x="${iz + 38}" y="${y}">${seguro(recorte(nombreDe(e), Math.floor((W - iz - 130) / 7)) + unidad)}<tspan class="v" font-weight="700" data-i="${i}"></tspan></text>`;
    }
    const ar = y + 13, ab = ar + (dig ? 30 : 100), y0 = esc.ys[0], y1 = esc.ys.at(-1), Y = v => ab - (v - y0) / (y1 - y0) * (ab - ar);
    s += rejilla(esc, iz, de, Y);
    for (const {i, pts} of g) s += `<path class="serie" stroke="${COLOR_SERIE[i]}" stroke-dasharray="${LINEA_SERIE[i]}" d="${trazo(pts, dig, X, Y)}"/>`;
    y = ab + 12;
  }
  const H = y + 14;
  return {series, H, fondo: y - 12, puntos: vistos.map((r, k) => ({x: X(r.t), t: r.t, k})),
    html: `<svg class="grafica" viewBox="0 0 ${W} ${H}" tabindex="0" role="img">${dibujaMarcas(vistos, X, iz, de, 24, y - 12, 30)}${s}<text x="${iz}" y="${H - 3}">${hora(t0)}</text><text class="v momento" x="${(iz + de) / 2}" y="${H - 3}" text-anchor="middle"></text><text x="${de}" y="${H - 3}" text-anchor="end">${hora(t1)}</text><g class="lupa"></g></svg>`};
}
const comparacion = {vista: null, puntos: [], raton: null};
function pintaComparacion() {
  const hay = comparados().length > 0, c = comparacion;
  $("comparada").hidden = !hay;
  if (!hay) return;
  c.vista = $("comparada").querySelector(".t-vista");
  const poco = registrosVistos().length < 2;
  $("imagenComparar").disabled = poco;
  if (poco) { vacia(c, "La gráfica empieza con la segunda lectura"); return; }
  const W = Math.max(260, c.vista.clientWidth || 600);
  Object.assign(c, creaComparacion(W));
  ponGrafica(c, c.html, W, `Comparación de ${c.series.map(s => nombreDe(s.e)).join(", ")}.`, miraComparacion);
}
/* Junto a cada nombre, el valor del momento que se señala o el último. */
function miraComparacion(c) {
  const p = c.raton === null ? c.puntos.at(-1) : c.puntos[cercano(c)], svg = c.vista.firstElementChild;
  svg.querySelector(".lupa").innerHTML = c.raton === null ? "" : `<path class="cruz" d="M${p.x} 20V${c.fondo}"/>`;
  svg.querySelector(".momento").textContent = c.raton === null ? "" : hora(p.t);
  for (const {i, e, pts} of c.series) { const y = pts[p.k].y; svg.querySelector(`[data-i="${i}"]`).textContent = `  ${y === null ? "sin dato" : e.clase === "d" ? palabra(e, String(y)) : corto(y)}`; }
}
function abreComparar() {
  const v = $("ventana"), ya = comparados().map(s => s.e.codigo), lista = est.elementos.filter(comparable);
  v.innerHTML = `<form><h2 id="tv">Comparar</h2><p class="ayuda">Elige hasta ${MAX_COMPARAR}. Los que tienen la misma unidad comparten gráfica; los demás van debajo, con el mismo tiempo.</p><div class="elige"></div><div class="botones"><button class="principal">Comparar</button><button type="button" data-cierra>Cancelar</button></div></form>`;
  const caja = v.querySelector(".elige"), marcados = () => [...caja.querySelectorAll(":checked")];
  for (const e of lista) {
    const l = document.createElement("label"), i = Object.assign(document.createElement("input"), {type: "checkbox", value: e.codigo, checked: ya.includes(e.codigo)});
    l.className = "casilla"; l.append(i, `${nombreDe(e)} (${e.codigo})`); caja.append(l);
  }
  const limita = () => { const n = marcados().length; for (const i of caja.querySelectorAll("input")) i.disabled = !i.checked && n >= MAX_COMPARAR; v.querySelector(".principal").disabled = !n; };
  caja.onchange = limita; limita();
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    // Los que ya estaban conservan su sitio y su color.
    const son = marcados().map(i => i.value), orden = [...ya.filter(c => son.includes(c)), ...son.filter(c => !ya.includes(c))];
    est.comparar = [...est.comparar.filter(c => c[0] !== est.placa), ...orden];
    comparacion.raton = null; guarda(); pintaComparacion(); v.close();
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

/* ---------- Guardar como imagen ---------- */
const ESTILOS_IMAGEN = ["fill", "fill-opacity", "stroke", "stroke-opacity", "stroke-width", "stroke-dasharray", "stroke-linejoin", "stroke-linecap", "paint-order", "font-size", "font-weight", "font-family"];
/* Dibuja la gráfica otra vez, a un tamaño fijo, con título, fechas y notas debajo. raiz: la tarjeta, de donde salen los colores. */
async function guardaImagen(raiz, html, W, H, titulo, vistos, notas, archivo) {
  const caja = document.createElement("div");
  caja.className = "t-vista"; caja.style.cssText = `position:fixed;left:-9999px;top:0;width:${W}px;height:${H}px`; caja.innerHTML = html;
  raiz.append(caja);
  const svg = caja.firstElementChild;
  svg.querySelectorAll(".v,.lupa").forEach(x => x.remove());
  for (const n of svg.querySelectorAll("*")) { const s = getComputedStyle(n); n.style.cssText = ESTILOS_IMAGEN.map(k => `${k}:${s.getPropertyValue(k)}`).join(";"); }
  const s = getComputedStyle(raiz), fondo = s.backgroundColor, tinta = s.color, letra = s.fontFamily.replaceAll('"', "'"), dentro = svg.innerHTML;
  caja.remove();
  const fecha = t => new Date(t).toLocaleDateString("es-ES"), a = vistos[0].t, b = vistos.at(-1).t;
  const cuando = `${fecha(a)}, ${hora(a)} a ${fecha(a) === fecha(b) ? "" : fecha(b) + ", "}${hora(b)}`;
  const marcadas = vistos.filter(r => r.marca), pie = [...notas, ...marcadas.slice(-8).map(r => `${hora(r.t)} · ${recorte(r.marca, 85)}`)], ancho = W + 40, alto = H + 78 + pie.length * 20 + 8;
  const texto = (t, y, tam, peso = 400) => `<text x="20" y="${y}" fill="${tinta}" font-family="${letra}" font-size="${tam}" font-weight="${peso}">${seguro(t)}</text>`;
  const entero = `<svg xmlns="http://www.w3.org/2000/svg" width="${ancho}" height="${alto}" viewBox="0 0 ${ancho} ${alto}"><rect width="100%" height="100%" fill="${fondo}"/>${texto(titulo, 32, 19, 700)}${texto(cuando, 53, 13)}<g transform="translate(20 66)">${dentro}</g>${pie.map((t, i) => texto(t, H + 88 + i * 20, 13)).join("")}</svg>`;
  const img = new Image();
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(entero);
  await img.decode();
  const lienzo = Object.assign(document.createElement("canvas"), {width: ancho * 2, height: alto * 2});
  lienzo.getContext("2d").drawImage(img, 0, 0, lienzo.width, lienzo.height);
  descarga(nombreArchivo(archivo, "png"), await new Promise(r => lienzo.toBlob(r, "image/png")), "image/png");
}
const ANCHO_IMAGEN = 720;
function imagenTarjeta({e, raiz}) {
  const vistos = registrosVistos(), pts = puntosDe(e, vistos);
  if (!conDatos(pts)) return;
  const unidad = unidadDe(e) ? ` (${unidadDe(e)})` : "";
  return guardaImagen(raiz, creaGrafica(e, pts, ANCHO_IMAGEN, 300, 40).html, ANCHO_IMAGEN, 300, nombreDe(e) + unidad, vistos, [textosEstadistica(e, pts).map(([n, x]) => `${n} ${x}`).join(" · ")], `grafica-${e.codigo}`);
}
function imagenComparacion() {
  const g = creaComparacion(ANCHO_IMAGEN);
  return guardaImagen($("comparada"), g.html, ANCHO_IMAGEN, g.H, "Comparación", registrosVistos(), [], "comparacion");
}
