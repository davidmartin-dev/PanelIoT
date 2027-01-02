/* =====================================================================
   EVENTOS: qué ha pasado, cuándo y por qué
   ===================================================================== */
const MAX_EVENTOS = 500;
/* clave: al mover un deslizador, todos los cambios seguidos forman un solo evento. */
function anotaEvento(que, porque = "", clave = "") {
  const t = est.enlace?.hora ?? Date.now(), u = est.eventos.at(-1);
  if (clave && u?.clave === clave && t - u.t < 2000) Object.assign(u, {t, que});
  else est.eventos.push({t, que, porque, clave});
  if (est.eventos.length > MAX_EVENTOS) est.eventos.shift();
  pintaBarraGraficas();
}
const ahoraVale = r => `ahora ${conValor(describe(r.sensor), est.valores[r.sensor] ?? "")}`;
/* valor: lo que se envía, si cambia algo. */
function anotaRegla(e, t, m, valor) {
  // Un cambio dura una sola lectura: su final no dice nada.
  if (valor === undefined && !m.cumple && hayCambios(t.reglas)) return;
  const porque = t.reglas.map((r, i) => `${i ? r.union + " " : ""}${textoRegla(r)} (${ahoraVale(r)})`).join(" ");
  const como = m.envia === "no" && m.cumple ? "Termina la duración" : m.cumple ? "Se cumple" : "No se cumple";
  anotaEvento(valor === undefined ? `Regla de «${nombreDe(e)}»: ${m.cumple ? "se cumple" : "deja de cumplirse"}` : `«${nombreDe(e)}» pasa a ${textoValor(e, valor)}`, porque ? `${como}: ${porque}` : "Se envía siempre");
}
function anotaAlertas() {
  for (const e of est.elementos) {
    const c = e.codigo, v = est.valores[c], alertas = e.tipo === "S" && !est.ocultos.has(c) ? ajustes(c).alertas : [];
    // Sin dato no se sabe si sigue.
    if (v === undefined || v === "" || !alertas.length && !est.avisados[c]) continue;
    const antes = est.avisados[c] || [], son = alertas.filter(a => compara(v, a.op, a.valor, a.valor2)).map(a => a.texto || DE_ALERTA[a.icono][0]);
    for (const x of son) if (!antes.includes(x)) anotaEvento(`Alerta en «${nombreDe(e)}»: ${x}`, `Valor: ${textoValor(e, v)}`);
    for (const x of antes) if (!son.includes(x)) anotaEvento(`Termina la alerta en «${nombreDe(e)}»: ${x}`, `Valor: ${textoValor(e, v)}`);
    est.avisados[c] = son;
  }
}

function creaCsvEventos() {
  const fecha = t => { const f = new Date(t); return `${dos(f.getDate())}/${dos(f.getMonth() + 1)}/${f.getFullYear()} ${[f.getHours(), f.getMinutes(), f.getSeconds()].map(dos).join(":")}`; };
  return MARCA_ORDEN + [["Fecha y hora", "Evento", "Motivo"], ...est.eventos.map(x => [fecha(x.t), x.que, x.porque])].map(f => f.map(x => entreComillas(sinFormula(x), ";")).join(";")).join("\r\n") + "\r\n";
}
function abreEventos() {
  const v = $("ventana");
  v.innerHTML = `<h2 id="tv">Eventos</h2><p class="ayuda">Lo más reciente, arriba. Se guardan los últimos ${MAX_EVENTOS}.</p><div class="eventos" tabindex="0" role="region" aria-label="Lista de eventos"><table><tbody></tbody></table></div><div class="botones"><button type="button" class="principal" id="bajaEventos">Descargar eventos</button><button type="button" data-cierra>Cerrar</button></div>`;
  let firma;
  const pinta = () => {
    const u = est.eventos.at(-1), nueva = u && [est.eventos.length, u.t, u.que].join();
    if (nueva === firma && firma) return;
    firma = nueva; $("bajaEventos").disabled = !u;
    const filas = est.eventos.map(x => {
      const tr = document.createElement("tr"), a = tr.insertCell(), b = tr.insertCell();
      a.textContent = new Date(x.t).toLocaleTimeString("es-ES"); b.append(Object.assign(document.createElement("b"), {textContent: x.que}));
      if (x.porque) b.append(Object.assign(document.createElement("div"), {className: "ayuda", textContent: x.porque}));
      return tr;
    }).reverse();
    if (!filas.length) { const tr = document.createElement("tr"); tr.insertCell().textContent = "Todavía no ha pasado nada."; filas.push(tr); }
    v.querySelector("tbody").replaceChildren(...filas);
  };
  pinta();
  const reloj = setInterval(pinta, 500); v.addEventListener("close", () => clearInterval(reloj), {once: true});
  $("bajaEventos").onclick = () => descarga(nombreArchivo("eventos", "csv"), creaCsvEventos(), "text/csv;charset=utf-8");
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal();
}

/* ---------- Marcas del alumnado ---------- */
/* Una marca se une a la última medida del momento de pulsar: así sale en la gráfica y en su fila del CSV. */
function abreMarca() {
  const v = $("ventana"), r = est.registros.at(-1);
  if (!r) return;
  v.innerHTML = `<form novalidate><h2 id="tv">Marcar ahora</h2><p class="ayuda">Medida de las ${hora(r.t)}. La marca aparece en las gráficas y en la columna de notas del CSV.</p><label style="margin-top:12px">¿Qué ha pasado?<input id="textoMarca" maxlength="40" autocomplete="off" placeholder="Por ejemplo: Abrimos la ventana"></label><p class="error" role="alert" hidden></p><div class="botones"><button class="principal">Guardar marca</button><button type="button" data-cierra>Cancelar</button></div><ul class="lista-marcas"></ul></form>`;
  const lista = v.querySelector("ul"), pinta = () => lista.replaceChildren(...est.registros.filter(x => x.marca).reverse().map(x => {
    const li = document.createElement("li"), b = Object.assign(document.createElement("button"), {type: "button", textContent: "Quitar"});
    li.append(Object.assign(document.createElement("span"), {textContent: `${hora(x.t)} · ${x.marca}`}), b);
    b.setAttribute("aria-label", `Quitar la marca ${x.marca}`);
    b.onclick = () => { delete x.marca; pinta(); actualizaTarjetas(); $("textoMarca").focus(); };
    return li;
  }));
  pinta();
  v.querySelector("form").onsubmit = ev => {
    ev.preventDefault();
    const texto = $("textoMarca").value.trim();
    if (!texto) { const p = v.querySelector(".error"); p.textContent = "Escribe un texto corto."; p.hidden = false; $("textoMarca").focus(); return; }
    r.marca = r.marca ? `${r.marca} / ${texto}` : texto;
    est.sinBajar = true; anotaEvento(`Marca: ${texto}`, `Medida de las ${hora(r.t)}`);
    actualizaTarjetas(); v.close();
  };
  v.querySelector("[data-cierra]").onclick = () => v.close();
  v.showModal(); $("textoMarca").focus();
}
