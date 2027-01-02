/* =====================================================================
   7. ACTUADORES: ENVÍOS, TARJETAS Y VENTANA DE REGLAS
   ===================================================================== */
const LISTAS = {MICO: ["corazon", "feliz", "triste", "si", "no", "arriba", "abajo", "izquierda", "derecha", "nada"], QLED: ["blanco", "rojo", "amarillo", "verde", "cian", "azul", "morado", "negro"], COLN: ["blanco", "rojo", "amarillo", "verde", "cian", "azul", "morado", "negro"]};
const listaDe = e => LISTAS[e.abr] || [];

/* Apunta un cambio para la siguiente petición. */
function manda(codigo, valor) {
  if (est.fase !== "conectado" || valor === null || est.mira) return;
  est.pendientes[codigo] = valor; est.mando[codigo] = valor;
}
/* Sus reglas empiezan de nuevo: se olvida lo enviado y lo que se cumplía. Sin código, las de todos. */
function olvida(codigo) {
  if (codigo) { delete est.mando[codigo]; delete est.memoria[codigo]; }
  else { est.mando = {}; est.memoria = {}; }
}
const SONIDOS = ["SEFE", "ASON"];
const actuadores = () => est.elementos.filter(e => e.tipo === "A");
/* ¿Se puede pasar de encendido a apagado? */
const conmuta = e => "dnc".includes(e.clase) && valorParada(e) !== null;
/* Después de cada lectura. Solo se envía lo que cambia. */
function aplicaReglas(cambios, toca = true) {
  if (est.mira) return;
  for (const e of actuadores()) {
    const c = e.codigo, t = ajustes(c), v = est.valores[c];
    if (Object.hasOwn(cambios, c)) est.eco[c] = v;
    // Si la placa se ha reiniciado, su valor ya no es el que dejó el último envío: se repite.
    else if ("dnc".includes(e.clase) && est.eco[c] !== undefined && est.eco[c] !== v) { est.eco[c] = undefined; delete est.mando[c]; }
    if (est.parado || est.ocultos.has(c) || t.modo !== "reglas" || !t.si) continue;
    const previa = est.memoria[c], m = est.memoria[c] = decide(t, previa, est.valores, horaDato(), toca), envio = m.envia && t[m.envia];
    // Sin el dato del sensor no se decide nada, pero un motor o una bomba no se quedan en marcha.
    if (sensorPerdido(m, horaDato()) && PARAN.includes(e.abr)) { if (est.mando[c] !== "0") { manda(c, "0"); anotaCambio(c, "0"); anotaEvento(`«${nombreDe(e)}» se para`, "El sensor de su regla no da dato"); } continue; }
    // Un sonido suena una vez: al dejar de cumplirse la regla se olvida, para que vuelva a sonar.
    if ((m.cumple === false && !t.no || m.evento) && SONIDOS.includes(e.abr)) delete est.mando[c];
    const pasa = m.cumple !== null && m.cumple !== (previa?.ultimo ?? false);
    if (!envio) { if (pasa) anotaRegla(e, t, m); continue; }
    const cambia = envio.tipo === "cambia", nada = cambia && valorParada(e);
    const valor = !cambia ? calculaEnvio(e, envio, est.valores) : v && v.toUpperCase() !== nada ? nada : normaliza(e, envio.valor);
    if (valor === null || !cambia && valor === est.mando[c]) { if (pasa) anotaRegla(e, t, m); continue; }
    // Lo que copia un sensor cambia en cada lectura: solo se anota cuando empieza.
    if (pasa || valor !== v && envio.tipo !== "sensor") anotaRegla(e, t, m, valor === v ? undefined : valor);
    manda(c, valor); anotaCambio(c, valor);
    // No espera a la siguiente lectura, salvo si copia un sensor: cambiaría en todas.
    if (envio.tipo !== "sensor") est.prisa = true;
  }
}
function anotaCambio(codigo, valor) { if (valor !== est.valores[codigo]) est.ultimo[codigo] = {t: horaDato(), valor}; }

/* Se paran solos si falla el sensor de su regla. Los LED, los servos y las pantallas se quedan como están. */
const PARAN = ["MOTO", "MENC", "BOMB", "RELE", "ZACT", "ZPAS", "TONO", "ATON", "REPR", "ADIG", "AANA"];
/* Los servos, los volúmenes y las pantallas se quedan como están: ponerlos a cero movería o borraría algo. */
const PARADA_NO = ["SERV", "VOLU", "AVOL", "DISP", "MICO"];
const valorParada = e => PARADA_NO.includes(e.abr) || e.clase === "t" ? null : e.clase === "c" ? "000000" : e.abr === "QLED" ? "negro" : e.clase === "o" ? "" : "0";
function despierta() { est.prisa = true; if (est.suelta) est.suelta(); }
function para(lista) {
  est.pendientes = {};
  for (const e of lista) manda(e.codigo, valorParada(e));
  despierta();
}
/* Un actuador sin tarjeta no se puede manejar: se para al ocultarlo. Se llama antes de añadirlo a los ocultos. */
function paraOculto(codigo) {
  const e = est.elementos.find(x => x.codigo === codigo);
  if (!e || e.tipo !== "A" || est.ocultos.has(codigo) || est.mira) return;
  delete est.pendientes[codigo]; delete est.memoria[codigo];
  const valor = valorParada(e);
  if (valor !== null && (est.valores[codigo] !== valor || Object.hasOwn(est.enVuelo, codigo))) { manda(codigo, valor); anotaEvento(`«${nombreDe(e)}» se para`, "Se ha quitado su tarjeta"); despierta(); }
}
/* Dos botones: uno pausa las reglas y deja los actuadores como están; el otro los para y también pausa las reglas. */
function pintaParada() {
  const hay = actuadores().length > 0, n = est.fase === "conectado" ? actuadoresConReglas().length : 0;
  const mira = est.mira && est.fase === "conectado";
  $("barra3").hidden = !hay && !mira; $("parar").hidden = mira;
  $("parar").disabled = est.fase !== "conectado";
  $("pausar").hidden = !est.parado && !n;
  $("pausar").textContent = est.parado ? "Activar las reglas" : "Pausar las reglas";
  const texto = mira ? "Solo mirar: la placa la maneja otro equipo." : est.parado ? "Las reglas están en pausa." : "";
  if ($("textoParada").textContent !== texto) $("textoParada").textContent = texto;
}

/* Al desconectar, los motores y las bombas no deben quedarse en marcha. */
async function despide() {
  const lista = actuadores().filter(e => ["MOTO", "MENC", "BOMB"].includes(e.abr) && numero(est.valores[e.codigo]));
  if (est.fase === "conectado" && !est.mira && (lista.length || Object.keys(est.pendientes).length) && !est.fallos) {
    $("desconectar").disabled = true;
    if (lista.length) mensaje("Parando los motores antes de desconectar…");
    est.parado = true; para(lista);
    const limite = performance.now() + 3000, sesion = est.sesion;
    while (sesion === est.sesion && performance.now() < limite && lista.some(e => Object.hasOwn(est.pendientes, e.codigo) || Object.hasOwn(est.enVuelo, e.codigo))) await pausa(30);
    if (sesion !== est.sesion) return;
  }
  desconectar();
}

/* ---------- Dibujos ---------- */
const DIBUJOS_5x5 = {corazon: "01010 11111 11111 01110 00100", feliz: "00000 01010 00000 10001 01110", triste: "00000 01010 00000 01110 10001", si: "00000 00001 00010 10100 01000", no: "10001 01010 00100 01010 10001",
  arriba: "00100 01110 10101 00100 00100", abajo: "00100 00100 10101 01110 00100", izquierda: "00100 01000 11111 01000 00100", derecha: "00100 00010 11111 00010 00100", nada: "00000 00000 00000 00000 00000"};
const APAGADO = "#c3ccd0";
const hexDe = v => /^[0-9a-f]{6}$/i.test(v || "") && !/^0{6}$/.test(v) ? "#" + v : null;
const bombilla = (x, color, fuerza) => `<g transform="translate(${x} 10)"><circle cx="0" cy="50" r="62" fill="${color}" opacity="${(fuerza * .3).toFixed(2)}"/><path d="M-20 88c0-12-16-20-16-42a36 36 0 0 1 72 0c0 22-16 30-16 42z" fill="${APAGADO}" stroke="var(--c-suave)" stroke-width="2.500"/><path d="M-20 88c0-12-16-20-16-42a36 36 0 0 1 72 0c0 22-16 30-16 42z" fill="${color}" opacity="${fuerza.toFixed(2)}"/><path d="M-17 97h34M-13 106h26M-7 115h14" stroke="var(--c-suave)" stroke-width="5" stroke-linecap="round"/></g>`;
const led = (x, y, r, color) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r}" fill="${color || APAGADO}" stroke="var(--c-suave)" stroke-width="1.500"/>`;
/* Color y número de LED encendidos son dos códigos del mismo módulo: el dibujo usa los dos. */
const PAREJAS = {TSEI: ["NSEI", 6], ANIL: ["NANI", 12], TTRE: ["NTRE", 30]};
const DE_PAREJA = Object.fromEntries(Object.entries(PAREJAS).map(([c, [n]]) => [n, c]));

function dibujaTira(e) {
  const abrColor = DE_PAREJA[e.abr] || e.abr, [abrNum, total] = PAREJAS[abrColor];
  const cod = a => e.codigo[0] + a + e.codigo[5], hay = c => est.elementos.some(x => x.codigo === c);
  const color = hay(cod(abrColor)) ? hexDe(est.valores[cod(abrColor)]) : "#f5b800";
  const n = hay(cod(abrNum)) ? numero(est.valores[cod(abrNum)]) ?? 0 : total;
  let s = "";
  for (let i = 0; i < total; i++) {
    const c = i < n ? color : null;
    if (total === 12) { const [x, y] = punto(150, 75, 54, i * 30).split(" ").map(Number); s += led(x, y, 11, c); }
    else if (total === 6) s += led(45 + i * 42, 75, 16, c);
    else s += led(33 + (i % 10) * 26, 45 + Math.floor(i / 10) * 30, 10, c);
  }
  return s;
}
function dibujoActuador(e, v) {
  const n = numero(v) ?? 0, a = e.abr, encendido = e.clase === "d" ? v === "1" : n !== 0;
  if (a === "MOTO" || a === "MENC") {
    const r = Math.abs(n) / e.max;
    return `<g class="gira ${n < 0 ? "atras" : ""} ${n ? "" : "quieto"}" style="--vel:${(.5 / Math.max(.08, r)).toFixed(2)}s"><circle cx="150" cy="62" r="50" fill="currentColor" fill-opacity=".15" stroke="currentColor" stroke-width="9"/><path d="M150 18v88M112 40l76 44M112 84l76-44" stroke="currentColor" stroke-width="5"/><circle cx="150" cy="24" r="6" fill="var(--c-tinta)"/></g><circle cx="150" cy="62" r="9" fill="var(--c-tinta)"/><text class="texto" x="150" y="142" text-anchor="middle">${!n ? "Parado" : n > 0 ? "Hacia delante" : "Hacia atrás"}</text>`;
  }
  if (a === "BOMB") {
    const vel = (.7 / Math.max(.1, n / e.max)).toFixed(2), agua = n ? `<path class="fluye" style="--vel:${vel}s" d="M34 86H112M188 50H246V116" fill="none" stroke="#1f78c8" stroke-width="8"/>` : "";
    return `<path d="M34 86H112M188 50H246V100" fill="none" stroke="var(--c-suave)" stroke-opacity=".35" stroke-width="18"/>${agua}<circle cx="150" cy="68" r="44" fill="var(--c-fondo)" stroke="currentColor" stroke-width="7"/><g class="gira ${n ? "" : "quieto"}" style="--vel:${vel}s"><circle cx="150" cy="68" r="31" fill="currentColor" fill-opacity=".12"/><path d="M150 68c0-14 8-24 18-26M150 68c12 7 17 19 13 29M150 68c-12 7-25 6-32-3" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></g><circle cx="150" cy="68" r="7" fill="var(--c-tinta)"/><text class="texto" x="150" y="142" text-anchor="middle">${n ? "Bombeando" : "Parada"}</text>`;
  }
  if (a === "SERV") return `<path d="M${punto(150, 112, 84, -90)}A84 84 0 0 1 ${punto(150, 112, 84, 90)}" fill="none" stroke="currentColor" stroke-opacity=".25" stroke-width="6"/>${[0, 45, 90, 135, 180].map(g => { const [x, y] = punto(150, 112, 100, g - 90).split(" "); return `<text x="${x}" y="${+y + 4}" text-anchor="middle">${g}</text>`; }).join("")}<rect x="120" y="98" width="60" height="42" rx="6" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="3"/><g transform="rotate(${n - 90} 150 112)"><path d="M144 112V40a6 6 0 0 1 12 0v72z" fill="currentColor"/></g><circle cx="150" cy="112" r="11" fill="var(--c-tinta)"/>`;
  if (PAREJAS[a] || DE_PAREJA[a]) return dibujaTira(e);
  if (a === "LEDT") return [0, 1, 2, 3, 4].map(i => led(54 + i * 48, 75, 18, hexDe(v))).join("");
  if (a === "ULED") return [100, 200].map(x => `<circle cx="${x}" cy="75" r="40" fill="${APAGADO}" stroke="var(--c-suave)" stroke-width="2"/><circle cx="${x}" cy="75" r="40" fill="#1f63d6" opacity="${n / 100}"/><circle cx="${x}" cy="75" r="22" fill="var(--c-fondo)" stroke="var(--c-suave)" stroke-width="2"/>`).join("");
  if (/^SEM[RAV]$/.test(a)) return `<rect x="120" y="4" width="60" height="142" rx="12" fill="#22343c"/>` + [["R", "#ff4034"], ["A", "#ffc21a"], ["V", "#3bd06b"]].map(([l, c], i) => `<circle cx="150" cy="${29 + i * 46}" r="18" fill="${est.valores["MSEM" + l + e.codigo[5]] === "1" ? c : "#4a5b63"}"${a[3] === l ? ' stroke="#fff" stroke-width="3"' : ""}/>`).join("");
  if (/^LED[IM]$/.test(a)) return bombilla(150, "#f5b800", encendido ? 1 : 0);
  if (/^LED[VPA]$/.test(a)) return bombilla(150, "#f5b800", n / 100);
  if (a === "LEDR" || a === "LRGB") return bombilla(150, hexDe(v) || APAGADO, hexDe(v) ? 1 : 0);
  if (a === "QLED") { const c = String(v).toLowerCase(), h = c === "negro" ? null : TINTES[c]; return bombilla(150, h || APAGADO, h ? 1 : 0); }
  if (a === "ADIG") return `<circle cx="150" cy="75" r="58" fill="${encendido ? "#2e9e5b" : APAGADO}" stroke="var(--c-suave)" stroke-width="3"/><path d="M150 42v34M128 56a31 31 0 1 0 44 0" fill="none" stroke="${encendido ? "#fff" : "#4a5b63"}" stroke-width="8" stroke-linecap="round"/>`;
  if (a === "AANA") return [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(i => `<rect x="${32 + i * 24}" y="${108 - i * 9}" width="18" height="${28 + i * 9}" rx="3" fill="${n > i * 10 ? "#2e9e5b" : APAGADO}" stroke="var(--c-suave)" stroke-width="1.500"/>`).join("");
  if (a === "RELE") return `<path d="M30 100h75M195 100h75" stroke="currentColor" stroke-width="7" stroke-linecap="round"/><g transform="rotate(${encendido ? 0 : -32} 105 100)"><path d="M105 100h90" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></g><circle cx="105" cy="100" r="9" fill="var(--c-tinta)"/><circle cx="195" cy="100" r="9" fill="var(--c-tinta)"/><text class="texto" x="150" y="140" text-anchor="middle">${encendido ? "Circuito cerrado" : "Circuito abierto"}</text>`;
  // Zumbadores, altavoces y volumen: hasta tres ondas.
  const ondas = e.clase === "d" ? (encendido ? 3 : 0) : e.clase === "o" ? (v ? 3 : 0) : Math.ceil(n / e.max * 3);
  return `<g transform="translate(70 11) scale(2.600)"><path d="M4 18h9l12-10v32L13 30H4z" fill="currentColor" fill-opacity=".2" stroke="currentColor" stroke-width="2.500" stroke-linejoin="round"/>${["M31 18a9 9 0 0 1 0 12", "M36 13a17 17 0 0 1 0 22", "M41 8a25 25 0 0 1 0 32"].map((d, i) => `<path d="${d}" fill="none" stroke="${i < ondas ? "currentColor" : "var(--c-suave)"}" stroke-opacity="${i < ondas ? 1 : .3}" stroke-width="3" stroke-linecap="round"/>`).join("")}</g>`;
}
function vistaActuador(carta, v) {
  const {e} = carta, dig = e.abr === "DISP";
  const mapa = e.abr === "MICO" ? DIBUJOS_5x5[String(v || "nada").toLowerCase()] : null;
  // Los módulos con varios códigos dependen también de los valores de sus compañeros.
  const firma = "x" + v + (PAREJAS[e.abr] || DE_PAREJA[e.abr] || e.abr.startsWith("SEM") ? JSON.stringify(est.valores) : "");
  if (carta.vista.firstElementChild?.classList.contains("act") && carta.firma === firma) return;
  carta.firma = firma;
  if (e.clase === "t" || dig || (e.abr === "MICO" && !mapa)) {
    carta.vista.innerHTML = `<div class="act"><div class="pantalla ${dig ? "cifras" : ""}"></div></div>`;
    carta.vista.querySelector(".pantalla").textContent = String(v ?? "").replaceAll("|", "\n");
    return;
  }
  const dentro = mapa ? `<rect x="84" y="4" width="132" height="142" rx="10" fill="#10222b"/>` + mapa.split(" ").map((f, y) => [...f].map((p, x) => `<rect x="${95 + x * 23}" y="${20 + y * 23}" width="18" height="18" rx="4" fill="${p === "1" ? "#ff5a4d" : "#2c424c"}"/>`).join("")).join("") : dibujoActuador(e, v);
  carta.vista.innerHTML = `<div class="act"><svg viewBox="0 0 300 150" aria-hidden="true">${dentro}</svg></div>`;
}

/* ---------- Control manual ---------- */
function creaMando(carta) {
  const {e, raiz} = carta, c = e.codigo, caja = document.createElement("fieldset");
  caja.className = "t-mando";
  caja.innerHTML = `<legend class="oculto">Control</legend><div class="modos"><button type="button" data-modo="manual">Manual</button><button type="button" data-modo="reglas">Reglas</button></div><div class="control"></div><div class="frase"></div>`;
  raiz.querySelector(".t-alertas").replaceWith(caja);
  carta.mando = caja; carta.control = caja.querySelector(".control"); carta.frase = caja.querySelector(".frase");
  for (const b of caja.querySelectorAll("[data-modo]")) b.onclick = () => {
    const t = ajustes(c);
    if (b.dataset.modo === "reglas" && !t.si) { abreReglas(carta); return; }
    t.modo = b.dataset.modo; olvida(c); guarda(); dibuja(carta); pintaParada();
  };
  const envia = v => { const x = normaliza(e, v); manda(c, x); if (x !== null) anotaEvento(`«${nombreDe(e)}» pasa a ${textoValor(e, x)}`, "A mano", "mano " + c); despierta(); dibuja(carta); }, k = carta.control;
  if (e.clase === "d") {
    k.innerHTML = '<label class="interruptor"><input type="checkbox" role="switch"><span></span></label>';
    const i = k.querySelector("input"), s = k.querySelector("span");
    i.onchange = () => { s.textContent = i.checked ? "Encendido" : "Apagado"; envia(i.checked ? "1" : "0"); };
    carta.sincroniza = v => { i.checked = v === "1"; s.textContent = i.checked ? "Encendido" : "Apagado"; };
  } else if (e.clase === "n") {
    k.innerHTML = `<input type="range" min="${e.min}" max="${e.max}" step="${e.max >= 5000 ? 10 : 1}"><input class="num" type="number" min="${e.min}" max="${e.max}">${e.min < 0 ? '<button type="button" class="cero">Cero</button>' : ""}`;
    const [r, n] = k.querySelectorAll("input"), cero = k.querySelector("button");
    r.setAttribute("aria-label", "Valor"); n.setAttribute("aria-label", `Valor de ${e.min} a ${e.max}`);
    r.onpointerdown = () => { carta.arrastra = true; }; r.onpointerup = r.onpointercancel = () => { carta.arrastra = false; };
    r.oninput = () => { n.value = r.value; envia(r.value); };
    n.onchange = () => { const v = normaliza(e, n.value); if (v !== null) { n.value = r.value = v; envia(v); } };
    if (cero) cero.onclick = () => { n.value = r.value = 0; envia("0"); };
    carta.sincroniza = v => { if (carta.arrastra || document.activeElement === n || numero(v) === null) return; r.value = v; n.value = v; };
  } else if (e.clase === "c") {
    k.innerHTML = '<input type="color" aria-label="Color" value="#ff0000"><button type="button">Encender</button><button type="button">Apagar</button>';
    const i = k.querySelector("input"), [on, off] = k.querySelectorAll("button");
    i.oninput = () => envia(i.value); on.onclick = () => envia(i.value); off.onclick = () => envia("000000");
    carta.sincroniza = v => { if (hexDe(v) && document.activeElement !== i) i.value = hexDe(v).toLowerCase(); };
  } else {
    const l = listaDe(e);
    k.innerHTML = `<input class="txt" maxlength="100" autocomplete="off" aria-label="${e.clase === "o" ? "Nombre" : "Texto"}"${l.length ? ` list="l-${c}"` : ""}><button type="button">Enviar</button>${l.length ? `<datalist id="l-${c}">${l.map(x => `<option value="${x}">`).join("")}</datalist>` : ""}${/^(OLED|PTEX|LCDT)$/.test(e.abr) ? '<span class="ayuda">El signo | separa las líneas.</span>' : ""}`;
    const i = k.querySelector("input"), ok = () => envia(i.value);
    k.querySelector("button").onclick = ok; i.onkeydown = ev => { if (ev.key === "Enter") ok(); };
    carta.sincroniza = () => {};
  }
}

const textoValor = (e, v) => v === "" ? "vacío" : e.clase === "d" ? palabra(e, v) : e.clase === "t" || e.clase === "o" ? `«${v}»` : comoTexto(e, v);
const conValor = (s, v) => s.clase === "o" || s.clase === "t" ? v : textoValor(s, v);
function textoRegla(r) {
  const s = describe(r.sensor), n = `«${nombreDe(s)}»`, v = x => conValor(s, x);
  if (r.op === "activa" || r.op === "desactiva") return `${n} pasa a ${palabra(s, r.op === "activa" ? "1" : "0")}`;
  if (Object.hasOwn(CAMBIOS, r.op)) return `${n} ${CAMBIOS[r.op]} ${v(r.valor)}`;
  if (INTERVALOS.includes(r.op)) return `${n} está ${r.op === "entre" ? "entre" : "fuera de"} ${v(r.valor)} ${r.op === "entre" ? "y" : "a"} ${v(r.valor2)}`;
  return `${n} es ${OPERADORES[r.op]} ${v(r.valor)}${r.suelta === undefined ? "" : `, hasta que ${r.op[0] === ">" ? "baje" : "suba"} a ${v(r.suelta)}`}`;
}
const enSegundos = n => `${corto(n)} ${n === 1 ? "segundo" : "segundos"}`;
const textoEnvio = (e, x) => x.tipo === "cambia" ? (e.clase === "d" ? "lo contrario de lo que tiene" : `${textoValor(e, normaliza(e, x.valor) ?? "")} o apagar, por turnos`) : x.tipo === "fijo" ? textoValor(e, normaliza(e, x.valor) ?? "") : `${x.delante ? `«${x.delante}» y ` : ""}el valor de «${nombreDe(describe(x.sensor))}»${x.ajusta && e.clase === "n" ? ", ajustado a su escala" : ""}`;

function pintaMando(carta) {
  const {e} = carta, t = ajustes(e.codigo), v = est.valores[e.codigo], auto = t.modo === "reglas";
  const espera = Object.hasOwn(est.pendientes, e.codigo) || Object.hasOwn(est.enVuelo, e.codigo);
  carta.mando.disabled = est.fase !== "conectado" || est.mira;
  for (const b of carta.mando.querySelectorAll("[data-modo]")) b.setAttribute("aria-pressed", String(b.dataset.modo === t.modo));
  carta.control.hidden = auto; carta.frase.hidden = !auto;
  if (!auto) { if (!espera && v !== undefined) carta.sincroniza(v); return; }
  const vivo = est.fase === "conectado" && !est.parado && !est.mira, m = vivo ? est.memoria[e.codigo] : null, r = m?.r || evalua(t.reglas, est.valores);
  const perdido = vivo && PARAN.includes(e.abr) && sensorPerdido(m, horaDato());
  const ultimo = est.ultimo[e.codigo], espera2 = !!(m && t.espera && m.total.cumple && !m.cumple);
  const firma = JSON.stringify([t, r, vivo, m?.envia, espera2, ultimo, perdido, est.parado, t.reglas.map(x => { const s = describe(x.sensor); return [nombreDe(s), unidadDe(s), est.valores[x.sensor]]; })]);
  if (firma === carta.firmaFrase) return;
  carta.firmaFrase = firma;
  const p = (clase, texto) => Object.assign(document.createElement("p"), {className: clase, textContent: texto}), partes = [];
  if (est.parado) partes.push(p("pausa", "En pausa"));
  if (perdido) partes.push(p("pausa", "Parado: el sensor no da dato"));
  if (!t.reglas.length) partes.push(p("", "Siempre:"));
  t.reglas.forEach((x, i) => {
    const d = document.createElement("div"), tres = t.reglas.length === 3;
    d.className = "cond";
    d.innerHTML = `<svg viewBox="0 0 20 20" role="img" aria-label="${r.cada[i] === null ? "Sin dato" : r.cada[i] ? "Se cumple" : "No se cumple"}">${r.cada[i] ? '<circle cx="10" cy="10" r="9" fill="var(--c-trazo)"/><path d="M5.500 10.500l3 3 6-7" fill="none" stroke="var(--c-fondo)" stroke-width="2.200"/>' : `<circle cx="10" cy="10" r="8" fill="none" stroke="var(--c-suave)" stroke-width="2"/>${r.cada[i] === null ? "" : '<path d="M7 7l6 6M13 7l-6 6" stroke="var(--c-suave)" stroke-width="2"/>'}`}</svg><span></span>`;
    d.lastChild.textContent = `${i ? x.union : "Si"} ${tres && !i ? "(" : ""}${textoRegla(x)}${tres && i === 1 ? ")" : ""}${r.cada[i] === null ? " · sin dato" : ` · ahora ${conValor(describe(x.sensor), est.valores[x.sensor])}`}`;
    partes.push(d);
  });
  if (t.espera) partes.push(p("", `Durante ${enSegundos(t.espera)} seguidos${espera2 ? " · esperando" : ""}`));
  partes.push(p("envia" + (!perdido && m?.envia === "si" ? " ahora" : ""), `Enviar ${textoEnvio(e, t.si)}${t.dura ? `, durante ${enSegundos(t.dura)}` : ""}`));
  if (t.reglas.length && t.si.tipo !== "cambia") partes.push(p("envia" + (!perdido && m?.envia === "no" ? " ahora" : ""), t.no ? `Si no, enviar ${textoEnvio(e, t.no)}` : "Si no, no enviar nada"));
  if (ultimo) partes.push(p("ultimo", `Último cambio: ${new Date(ultimo.t).toLocaleTimeString("es-ES")}, ${textoValor(e, ultimo.valor)}`));
  carta.frase.replaceChildren(...partes);
}

/* ---------- Ventana de reglas ---------- */
const opcion = (valor, texto, elegido) => { const o = new Option(texto, valor); o.selected = valor === elegido; return o; };
function rellenaSensores(sel, elegido, filtro = () => true) {
  const lista = est.elementos.filter(x => x.tipo === "S" && filtro(x));
  for (const s of lista) sel.add(opcion(s.codigo, `${nombreDe(s)} (${s.codigo})`, elegido));
  if (elegido && !lista.some(s => s.codigo === elegido)) sel.add(opcion(elegido, `${nombreDe(describe(elegido))} (${elegido}), no conectado`, elegido));
}
/* Campo para escribir un valor de un sensor o de un actuador, según su naturaleza. */
function campoValor(e, valor) {
  let c;
  if (e.clase === "d") { c = document.createElement("select"); c.add(new Option(palabra(e, "1"), "1")); c.add(new Option(palabra(e, "0"), "0")); if (valor !== undefined) c.value = valor === "0" ? "0" : "1"; }
  else {
    c = document.createElement("input"); c.autocomplete = "off"; c.maxLength = e.tipo === "A" ? 100 : 30;
    if (e.clase === "c") { c.type = "color"; c.value = hexDe(valor)?.toLowerCase() || (valor ? "#000000" : "#ff0000"); }
    else if (e.clase === "n") { c.inputMode = "decimal"; c.value = (valor ?? "").replace(".", ","); }
    else { c.value = valor ?? ""; if (listaDe(e).length) { c.setAttribute("list", "l-ventana-" + e.abr); if (!$("l-ventana-" + e.abr)) { const d = document.createElement("datalist"); d.id = "l-ventana-" + e.abr; for (const x of listaDe(e)) d.append(new Option("", x)); $("ventana").firstElementChild.append(d); } } }
  }
  c.classList.add("val");
  return c;
}
const etiqueta = (texto, campo, clase = "") => { const l = document.createElement("label"); l.className = clase; l.append(texto, campo); return l; };
class ErrorCampo extends Error { constructor(texto, campo) { super(texto); this.campo = campo; } }

function editorEnvio(e, titulo, envio, conNada) {
  const f = document.createElement("fieldset"), tipo = document.createElement("select"), hueco = document.createElement("div");
  f.innerHTML = "<legend></legend>"; f.firstChild.textContent = titulo; hueco.className = "regla"; hueco.style.marginTop = "12px";
  const cabe = x => e.clase === "c" ? x.abr === "COLN" : e.clase === "n" ? x.clase === "n" : e.clase === "d" ? x.clase === "n" || x.clase === "d" : true;
  const actual = envio ? envio.tipo : conNada ? "nada" : "fijo";
  if (conNada) tipo.add(opcion("nada", "No enviar nada", actual));
  tipo.add(opcion("fijo", {d: "Encendido o apagado", n: "Un número fijo", c: "Un color fijo", t: "Un texto fijo", o: "Un nombre fijo"}[e.clase], actual));
  if (actual === "sensor" || est.elementos.some(x => x.tipo === "S" && cabe(x))) tipo.add(opcion("sensor", "El valor de un sensor", actual));
  if (!conNada && conmuta(e) && (avanzado() || actual === "cambia")) tipo.add(opcion("cambia", "Cambiar de encendido a apagado, y al revés", actual));
  f.append(etiqueta("Enviar", tipo), hueco);
  let lee;
  const pinta = () => {
    hueco.textContent = ""; hueco.hidden = tipo.value === "nada";
    if (tipo.value === "nada") lee = () => null;
    else if (tipo.value === "cambia" && e.clase === "d") {
      hueco.append(Object.assign(document.createElement("p"), {className: "ayuda ancha", textContent: "Cada vez que se cumplen las reglas, lo encendido se apaga y lo apagado se enciende."}));
      lee = () => ({tipo: "cambia", valor: "1"});
    } else if (tipo.value !== "sensor") {
      const c = campoValor(e, envio && envio.tipo !== "sensor" ? envio.valor : undefined);
      hueco.append(etiqueta(e.clase === "n" ? `Número de ${corto(e.min)} a ${corto(e.max)}${e.unidad ? ` (${e.unidad})` : ""}` : "Valor", c, "ancha"));
      lee = () => {
        const n = numero(c.value);
        if (e.clase === "n" && (n === null || n < e.min || n > e.max)) throw new ErrorCampo(`Escribe un número de ${corto(e.min)} a ${corto(e.max)}.`, c);
        if (e.clase === "o" && !c.value.trim()) throw new ErrorCampo("Escribe el nombre que se envía.", c);
        if (tipo.value === "cambia" && normaliza(e, c.value) === valorParada(e)) throw new ErrorCampo("Elige el valor que tiene encendido.", c);
        return {tipo: tipo.value, valor: normaliza(e, c.value)};
      };
    } else {
      const s = document.createElement("select"), previo = envio?.tipo === "sensor" ? envio : null;
      rellenaSensores(s, previo?.sensor, cabe);
      hueco.append(etiqueta("Sensor", s, "ancha"));
      const extra = document.createElement("input");
      if (e.clase === "n") { extra.type = "checkbox"; extra.checked = previo ? previo.ajusta : true; const l = etiqueta("", extra, "ancha casilla"); l.append(`Ajustar la escala del sensor a la del actuador (${corto(e.min)} a ${corto(e.max)})`); hueco.append(l); }
      if (e.clase === "t") { extra.maxLength = 40; extra.value = previo?.delante || ""; extra.placeholder = "Por ejemplo: Temperatura:"; hueco.append(etiqueta("Texto delante del valor (opcional)", extra, "ancha")); }
      if (e.clase === "d") hueco.append(Object.assign(document.createElement("p"), {className: "ayuda ancha", textContent: "Cero apaga. Cualquier valor mayor que cero enciende."}));
      lee = () => ({tipo: "sensor", sensor: s.value, ajusta: e.clase === "n" && extra.checked, delante: e.clase === "t" ? extra.value.trim() : ""});
    }
  };
  tipo.onchange = pinta; pinta();
  return {nodo: f, tipo: () => tipo.value, lee: () => lee()};
}

function abreReglas(carta) {
  const {e} = carta, t = ajustes(e.codigo), v = $("ventana");
  v.innerHTML = `<form novalidate><h2 id="tv">Reglas</h2><p class="ayuda"></p><div id="reglas"></div><p id="sinReglas" class="ayuda" style="margin-top:12px">Sin reglas, el valor se envía siempre.</p><button type="button" id="otraRegla" class="quitar">Añadir regla</button><fieldset id="tiempos" hidden><legend>Tiempos, en segundos (opcional)</legend><div class="regla" style="grid-template-columns:1fr 1fr"><label>Esperar antes de actuar<input id="espera" inputmode="decimal" autocomplete="off" maxlength="6"></label><label>Duración del envío<input id="dura" inputmode="decimal" autocomplete="off" maxlength="6"></label></div><p class="ayuda" style="margin-top:8px">Espera: las reglas tienen que cumplirse todo ese tiempo. Duración: después se envía lo de «Si no se cumple». Se miden en cada lectura y dependen de que la página siga abierta.</p></fieldset><div id="envios"></div><p id="avisoCambio" class="nota-aviso" hidden>Un cambio dura una sola lectura. Añade una duración, o elige «No enviar nada» si no se cumple.</p>
<p class="error" role="alert" hidden></p><div class="botones"><button class="principal">Guardar</button><button type="button" data-cierra>Cancelar</button></div></form>`;
  v.querySelector(".ayuda").textContent = `${nombreDe(e)}. Hasta ${MAX_REGLAS} reglas, que se leen en orden: (1 y 2) o 3.`;
  const caja = $("reglas"), otra = $("otraRegla"), hay = est.elementos.some(x => x.tipo === "S");
  const renumera = () => {
    [...caja.children].forEach((d, i) => { d.querySelector("legend").textContent = `Regla ${i + 1}`; d.querySelector(".union").parentElement.hidden = i === 0; });
    otra.hidden = caja.children.length >= MAX_REGLAS || !hay; $("sinReglas").hidden = caja.children.length > 0;
    v.querySelector("form").onchange?.();
  };
  const pon = r => {
    const d = document.createElement("div");
    d.innerHTML = `<label><span class="oculto">Unión con la regla anterior</span><select class="union"><option value="Y">Y además</option><option value="O">O bien</option></select></label><fieldset><legend></legend><div class="regla"><label class="ancha">Sensor<select class="sensor"></select></label><label>Condición<select class="op"></select></label></div><button type="button" class="quitar">Quitar regla</button></fieldset>`;
    const s = d.querySelector(".sensor"), op = d.querySelector(".op"), g = d.querySelector(".regla");
    d.querySelector(".union").value = r.union || "Y";
    rellenaSensores(s, r.sensor);
    // Los campos dependen del sensor y de la comparación.
    const campos = (valor, valor2, suelta) => {
      const x = describe(s.value), o = op.value, u = unidadDe(x) ? ` (${unidadDe(x)})` : "";
      for (const n of g.querySelectorAll(".cv")) n.remove();
      const otro = (texto, clase, v) => { const c = campoValor(x, v); c.classList.replace("val", clase); g.append(etiqueta(texto, c, "cv ancha")); };
      if (o !== "activa" && o !== "desactiva") g.append(etiqueta((Object.hasOwn(CAMBIOS, o) ? "Cuánto" : "Valor") + u, campoValor(x, valor), "cv"));
      if (INTERVALOS.includes(o)) otro("Y este otro valor" + u, "val2", valor2);
      if (x.clase === "n" && /^[<>]/.test(o) && (avanzado() || suelta !== undefined)) otro(`Deja de cumplirse cuando ${o[0] === ">" ? "baje" : "suba"} a${u}, opcional`, "suelta", suelta);
      if (o === "==" && daDecimales(x)) g.append(Object.assign(document.createElement("p"), {className: "ayuda ancha cv", textContent: AVISO_IGUAL}));
    };
    const escrito = clase => d.querySelector("." + clase)?.value;
    const cambia = (o, ...valores) => {
      const x = describe(s.value), lista = operadoresDe(x).map(k => opcion(k, OPERADORES[k], o));
      const cambios = x.clase === "d" ? [["activa", `pasa a ${palabra(x, "1")}`], ["desactiva", `pasa a ${palabra(x, "0")}`]] : x.clase === "n" ? [["sube", CAMBIOS.sube], ["baja", CAMBIOS.baja]] : [];
      for (const [k, texto] of cambios) if (avanzado() || k === o) lista.push(opcion(k, texto, o));
      op.replaceChildren(...lista); campos(...valores);
    };
    s.onchange = () => cambia(op.value); cambia(r.op, r.valor, r.valor2, r.suelta);
    op.onchange = () => campos(escrito("val"), escrito("val2"), escrito("suelta"));
    d.querySelector(".quitar").onclick = () => { d.remove(); renumera(); otra.focus(); };
    caja.append(d); renumera();
    return d;
  };
  (t.si ? t.reglas : hay ? [{}] : []).forEach(pon);
  renumera();
  otra.onclick = () => pon({}).querySelector(".sensor").focus();
  const si = editorEnvio(e, "Si se cumple", t.si, false), no = editorEnvio(e, "Si no se cumple", t.no, true);
  $("envios").append(si.nodo, no.nodo);
  const coma = n => n ? String(n).replace(".", ",") : "", cambios = () => [...caja.querySelectorAll(".op")].some(o => Object.hasOwn(CAMBIOS, o.value));
  $("espera").value = coma(t.espera); $("dura").value = coma(t.dura);
  const conTiempos = avanzado() || t.espera || t.dura;
  const ajusta = () => {
    const conmutando = si.tipo() === "cambia", hayReglas = caja.children.length > 0;
    no.nodo.hidden = conmutando || !hayReglas;
    $("tiempos").hidden = !conTiempos || !hayReglas || conmutando && cambios();
    $("espera").parentElement.hidden = cambios(); $("dura").parentElement.hidden = conmutando;
    $("avisoCambio").hidden = !cambios() || conmutando || no.tipo() === "nada" || !!numero($("dura").value);
  };
  const plazo = id => {
    const c = $(id), n = numero(c.value);
    if (c.closest("[hidden]") || !c.value.trim()) return undefined;
    if (n === null || n < 0 || n > MAX_SEGUNDOS) throw new ErrorCampo(`Escribe un número de segundos de 0 a ${MAX_SEGUNDOS}.`, c);
    return segundos(n) || undefined;
  };
  v.querySelector("form").oninput = v.querySelector("form").onchange = ajusta; ajusta();
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    try {
      const reglas = [...caja.children].map((d, i) => {
        const x = describe(d.querySelector(".sensor").value), op = d.querySelector(".op").value, campo = d.querySelector(".val"), valor = campo ? campo.value.trim() : "", n = x.clase === "n";
        const regla = {union: d.querySelector(".union").value, sensor: x.codigo, op, valor: n && valor ? String(numero(valor)) : valor};
        if (campo && !valor) throw new ErrorCampo(`Escribe el valor de la regla ${i + 1}, o quítala.`, campo);
        if (campo && n && numero(valor) === null) throw new ErrorCampo(`El valor de la regla ${i + 1} tiene que ser un número.`, campo);
        if (Object.hasOwn(CAMBIOS, op) && campo && numero(valor) < 0) throw new ErrorCampo(`En la regla ${i + 1}, escribe cuánto cambia sin signo.`, campo);
        const hasta = d.querySelector(".val2"), suelta = d.querySelector(".suelta");
        if (hasta) {
          regla.valor2 = String(numero(hasta.value));
          if (!intervaloVale(regla)) throw new ErrorCampo(`En la regla ${i + 1}, el segundo valor tiene que ser un número mayor que el primero.`, hasta);
        }
        if (suelta?.value.trim()) {
          regla.suelta = String(numero(suelta.value));
          if (!sueltaVale(regla)) throw new ErrorCampo(`En la regla ${i + 1}, el valor para dejar de cumplirse tiene que ser un número ${op[0] === ">" ? "menor" : "mayor"} que el primero.`, suelta);
        }
        return regla;
      });
      const envioSi = si.lee(), espera = plazo("espera"), dura = plazo("dura"), envioNo = reglas.length && envioSi.tipo !== "cambia" ? no.lee() : null;
      if (envioSi.tipo === "cambia" && !reglas.length) throw new ErrorCampo("Para cambiar de encendido a apagado hace falta una regla.", si.nodo.querySelector("select"));
      if (dura && !envioNo) throw new ErrorCampo("Con una duración, elige qué se envía en «Si no se cumple»: es lo que se envía al terminar.", no.nodo.querySelector("select"));
      Object.assign(t, {si: envioSi, no: envioNo, reglas, espera, dura, modo: "reglas"});
    } catch (x) {
      if (!(x instanceof ErrorCampo)) throw x;
      const p = v.querySelector(".error"); p.textContent = x.message; p.hidden = false; x.campo.focus(); return;
    }
    olvida(e.codigo); delete est.pendientes[e.codigo];
    rotula(carta); dibuja(carta); guarda(); pintaParada(); v.close();
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

