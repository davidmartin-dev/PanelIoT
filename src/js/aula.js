/* =====================================================================
   AULA: el orden de las tarjetas, la vista para el proyector y la hoja de la placa
   ===================================================================== */
/* ---------- Orden ---------- */
const limpiaPuestos = lista => [...new Set(Array.isArray(lista) ? lista : [])].filter(c => typeof c === "string" && FORMATO.test(c));
/* Primero las fijadas. Las que nunca se han movido siguen el orden del inventario, al final. */
function ordenadas() {
  const puesto = e => { const i = est.puestos.indexOf(e.codigo); return i < 0 ? Infinity : i; }, fija = e => est.tarjetas[e.codigo]?.fija ? 0 : 1;
  return est.elementos.map((e, i) => ({e, i, p: puesto(e), f: fija(e)})).sort((a, b) => a.f - b.f || (a.p === b.p ? a.i - b.i : a.p - b.p)).map(x => x.e);
}
/* Coloca una tarjeta justo antes o después de otra. */
function coloca(codigo, otra, despues) {
  const lista = ordenadas().map(e => e.codigo).filter(c => c !== codigo);
  lista.splice(lista.indexOf(otra) + (despues ? 1 : 0), 0, codigo);
  est.puestos = [...lista, ...est.puestos.filter(c => c !== codigo && !lista.includes(c))];
  guarda();
}
const mismaZona = (a, b) => !ajustes(a).fija === !ajustes(b).fija;
const enPantalla = () => [...est.cartas.keys()];
function preparaOrden(carta) {
  const c = carta.e.codigo, caja = carta.raiz.querySelector(".t-orden"), [antes, despues, fija] = caja.querySelectorAll("button");
  const mueve = (boton, paso) => {
    const l = enPantalla(), otra = l[l.indexOf(c) + paso];
    if (!otra || !mismaZona(c, otra)) return;
    coloca(c, otra, paso > 0); acaba(boton);
  };
  // Al recolocar las tarjetas se pierde el foco: vuelve al mismo botón, o al otro si este ya no sirve.
  const acaba = boton => {
    pintaTarjetas();
    (boton.disabled ? [antes, despues].find(b => !b.disabled) || fija : boton).focus();
    carta.raiz.scrollIntoView({block: "nearest"});
    $("textoGraf").textContent = `${nombreDe(carta.e)}: puesto ${enPantalla().indexOf(c) + 1} de ${est.cartas.size}.`;
  };
  antes.onclick = () => mueve(antes, -1); despues.onclick = () => mueve(despues, 1);
  fija.onclick = () => { const t = ajustes(c); if (t.fija) delete t.fija; else t.fija = true; guarda(); acaba(fija); };
  caja.querySelector(".t-asa").onpointerdown = ev => arrastra(ev, carta);
}
/* Se mueven las demás tarjetas alrededor de la arrastrada, que no sale del documento: así el dedo no la pierde. */
function arrastra(ev, {e, raiz}) {
  if (ev.button) return;
  ev.preventDefault();
  const c = e.codigo, caja = raiz.parentElement, corta = new AbortController(), con = {signal: corta.signal};
  raiz.classList.add("mueve");
  const mueve = x => {
    if (x.pointerId !== ev.pointerId) return;
    if (x.clientY < 50) scrollBy(0, -14); else if (x.clientY > innerHeight - 50) scrollBy(0, 14);
    const otra = document.elementFromPoint(x.clientX, x.clientY)?.closest("#tarjetas > .tarjeta");
    if (!otra || otra === raiz || !mismaZona(c, otra.dataset.c)) return;
    const todas = [...caja.children], i = todas.indexOf(raiz), j = todas.indexOf(otra), r = otra.getBoundingClientRect();
    // Con tarjetas de distinto alto, se espera a pasar de la mitad: si no, irían y vendrían.
    if (i < j ? x.clientY < r.top + r.height / 2 && x.clientX < r.left + r.width / 2 : x.clientY > r.top + r.height / 2 && x.clientX > r.left + r.width / 2) return;
    if (i < j) raiz.before(...todas.slice(i + 1, j + 1)); else raiz.after(...todas.slice(j, i));
  };
  const suelta = x => {
    if (x.pointerId !== ev.pointerId) return;
    corta.abort(); raiz.classList.remove("mueve");
    const previa = raiz.previousElementSibling, siguiente = raiz.nextElementSibling;
    if (previa && mismaZona(c, previa.dataset.c)) coloca(c, previa.dataset.c, true); else if (siguiente) coloca(c, siguiente.dataset.c, false);
    pintaTarjetas();
  };
  document.addEventListener("pointermove", mueve, con);
  for (const fin of ["pointerup", "pointercancel"]) document.addEventListener(fin, suelta, con);
}
function pintaOrden() {
  $("ordena").setAttribute?.("aria-pressed", String(!!est.ordenando));
  const l = enPantalla();
  l.forEach((c, i) => {
    const {raiz} = est.cartas.get(c), caja = raiz.querySelector(".t-orden"), fijada = !!ajustes(c).fija, [antes, despues, fija] = caja.querySelectorAll("button");
    caja.hidden = !est.ordenando; raiz.classList.toggle("fijada", fijada);
    antes.disabled = !i || !mismaZona(c, l[i - 1]); despues.disabled = i === l.length - 1 || !mismaZona(c, l[i + 1]);
    fija.setAttribute("aria-pressed", String(fijada)); fija.textContent = fijada ? "Fijada" : "Fijar";
    fija.title = "Las tarjetas fijadas van siempre al principio";
  });
}

/* ---------- Proyector ---------- */
const ampliada = {carta: null, vista: null};
function amplia(carta) {
  const d = $("ampliada");
  Object.assign(ampliada, {carta, e: carta.e, vista: d.querySelector(".t-vista"), firma: null});
  ampliada.vista.replaceChildren();
  aplicaColor(d, ajustes(carta.e.codigo).color);
  d.showModal(); $("cierraAmpliada").focus();
  // Si el navegador no deja usar la pantalla completa, la tarjeta ocupa toda la ventana.
  (d.requestFullscreen?.() || Promise.resolve()).catch(() => {}).then(pintaAmpliada);
  pintaAmpliada();
}
function pintaAmpliada() {
  if (!ampliada.carta) return;
  const {e, vista} = ampliada, c = e.codigo, v = est.valores[c], d = $("ampliada"), valor = $("va");
  $("ta").textContent = nombreDe(e);
  if (est.registros.length) escribeValor(valor, e, v); else valor.textContent = "…";
  valor.classList.toggle("largo", valor.textContent.length > 14); valor.classList.toggle("viejo", !!est.antiguo || est.fase !== "conectado");
  const firma = e.tipo === "S" ? ajustes(c).alertas.filter(a => compara(v, a.op, a.valor, a.valor2)) : [];
  if (JSON.stringify(firma) !== ampliada.avisos) { ampliada.avisos = JSON.stringify(firma); d.querySelector(".t-alertas").replaceChildren(...firma.map(pintaAlerta)); }
  const pts = e.tipo === "S" && comparable(e) ? puntosDe(e, registrosVistos()) : [];
  if (!conDatos(pts)) { (e.tipo === "A" ? vistaActuador : vistaIcono)(ampliada, v); return; }
  // Un dibujo más pequeño que su hueco se amplía entero: así crecen también las letras y las líneas.
  const {clientWidth: w, clientHeight: h} = vista, escala = Math.max(1, Math.min(w / 380, h / 170));
  if (!w || !h) return;
  vista.innerHTML = creaGrafica(e, pts, Math.round(w / escala), Math.round(h / escala), 30).html;
  vista.firstElementChild.removeAttribute("tabindex"); vista.firstElementChild.setAttribute("aria-label", `Gráfica de ${nombreDe(e)}`);
}

/* ---------- Hoja de la placa ---------- */
/* Lo que lee la cámara para unirse a una WiFi. Estos signos llevan delante una barra. */
const textoWifi = (red, contrasena) => { const s = t => t.replace(/[\\;,:"]/g, "\\$&"); return `WIFI:T:${contrasena ? "WPA" : "nopass"};S:${s(red)};${contrasena ? `P:${s(contrasena)};` : ""};`; };
function dibujaQr(texto) {
  const m = creaQr(texto), n = m.length + 8;
  return `<svg viewBox="0 0 ${n} ${n}" role="img" aria-label="Código QR de la WiFi" shape-rendering="crispEdges"><rect width="${n}" height="${n}" fill="#fff"/><path d="${m.map((f, y) => f.map((p, x) => p ? `M${x + 4} ${y + 4}h1v1h-1z` : "").join("")).join("")}" fill="#000"/></svg>`;
}
let borraHoja;
/* La red y la contraseña no se guardan en ningún sitio. */
function abreHoja() {
  const v = $("ventana"), placa = $("placa").value, propia = placa === "C" ? "CyberPi-01" : "Arduino-IoT";
  v.innerHTML = `<form novalidate autocomplete="off"><h2 id="tv">Hoja de la placa</h2><p class="ayuda">Una hoja para imprimir. Con su QR, una tableta o un móvil se une a la WiFi sin escribir nada. Después hay que abrir la página y conectar.</p>
<div class="campos" style="margin-top:14px"><label>Nombre de la placa<input id="hNombre" maxlength="30" placeholder="Por ejemplo: Grupo 3"></label><label>Nombre de la WiFi<input id="hRed" maxlength="32" placeholder="Por ejemplo: ${propia}"></label><label>Contraseña de la WiFi<input id="hContrasena" maxlength="63" placeholder="Vacía si no tiene"></label><label>Dirección IP<input id="hIp" maxlength="40" placeholder="192.168.4.1"></label><label>Clave de seguridad<input id="hClave" maxlength="20"></label></div>
<div class="muestraQr"></div><p class="ayuda">La contraseña y la clave quedan a la vista en la hoja. Esta página no las guarda.</p><p class="error" role="alert" hidden></p><div class="botones"><button class="principal">Imprimir</button><button type="button" data-cierra>Cancelar</button></div></form>`;
  $("hNombre").value = est.fase === "conectado" && est.nombrePlaca || ""; $("hIp").value = $("ip").value; $("hClave").value = $("clave").value;
  const dato = id => $(id).value.trim(), muestra = v.querySelector(".muestraQr");
  const pinta = () => { muestra.innerHTML = $("hRed").value ? dibujaQr(textoWifi($("hRed").value, $("hContrasena").value)) : ""; };
  v.querySelector("form").oninput = () => { v.querySelector(".error").hidden = true; pinta(); }; pinta();
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    const falla = (texto, campo) => { const p = v.querySelector(".error"); p.textContent = texto; p.hidden = false; $(campo).focus(); };
    const red = $("hRed").value, contrasena = $("hContrasena").value;
    if (!red.trim()) return falla("Escribe el nombre de la WiFi.", "hRed");
    if (contrasena && contrasena.length < 8) return falla("La contraseña de una WiFi tiene 8 letras o más.", "hContrasena");
    const fila = (n, x) => x ? `<dt>${n}</dt><dd>${seguro(x)}</dd>` : "";
    $("hoja").innerHTML = `<h1>${seguro(dato("hNombre") || NOMBRES[placa])}</h1><h2>1. Únete a la WiFi de la placa</h2><div class="qr">${dibujaQr(textoWifi(red, contrasena))}<div><p>Apunta con la cámara, o escribe:</p><dl>${fila("Red", red)}${fila("Contraseña", contrasena)}</dl></div></div>
<p>Si el equipo avisa de que no hay internet, elige seguir conectado.</p><h2>2. Abre la página Panel IoT escolar</h2><p>Está guardada en tu equipo, con el nombre <b>panel-iot.html</b>.</p><h2>3. Conecta</h2><dl>${fila("Microcontrolador", NOMBRES[placa])}${fila("Tipo de conexión", "Red (WiFi)")}${fila("Dirección IP", dato("hIp"))}${fila("Clave", dato("hClave"))}</dl>`;
    v.close();
    document.body.classList.add("imprime");
    print();
    // En Android, la página sigue mientras se prepara la hoja: se borra al cabo de un minuto.
    clearTimeout(borraHoja); borraHoja = setTimeout(() => { document.body.classList.remove("imprime"); $("hoja").textContent = ""; }, 60000);
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal(); $("hRed").focus();
}
