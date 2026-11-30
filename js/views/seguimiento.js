import { historial, pendientesDeSeguimiento, nombreDeCliente, listarClientes } from "../services.js";
import { seguimientosRepo } from "../storage.js";
import { abrirFormulario, confirmar, toast } from "../components.js";
import { CANALES, RESULTADOS } from "../constants.js";
import { escapeHTML as h, formatFecha, formatFechaHora, ahoraISO } from "../utils.js";

function formulario() {
  const clientes = listarClientes();
  if (!clientes.length) return toast("Primero registra al menos un cliente.", "error");
  abrirFormulario({
    titulo: "Registrar contacto",
    campos: [
      { name: "clienteId", label: "Cliente", type: "select", required: true, full: true, options: clientes.map((c) => [c.id, c.nombre]) },
      { name: "fecha", label: "Fecha y hora del contacto", type: "datetime-local", required: true },
      { name: "canal", label: "Canal", type: "select", required: true, options: Object.entries(CANALES) },
      { name: "resultado", label: "Resultado", type: "select", required: true, full: true, options: Object.entries(RESULTADOS) },
      { name: "proximoSeguimiento", label: "Próximo seguimiento", type: "date" },
      { name: "notas", label: "Notas", type: "textarea", full: true, attrs: 'maxlength="300"' },
    ],
    valores: { fecha: ahoraISO(), canal: "llamada" },
    validar: (d) => (d.proximoSeguimiento && d.proximoSeguimiento < d.fecha.slice(0, 10) ? { proximoSeguimiento: "No puede ser anterior al contacto." } : {}),
    onGuardar(d) { seguimientosRepo.insert(d); toast("Contacto registrado."); pintar(); },
  });
}

let root, filtroCliente = "";

function pintar() {
  const pend = pendientesDeSeguimiento();
  root.querySelector("#pendientes").innerHTML = pend.length
    ? `<ul class="list">${pend.map((s) => `<li><span><strong>${h(nombreDeCliente(s.clienteId))}</strong><br><span class="muted">${h(RESULTADOS[s.resultado])}</span></span>
        <span class="badge badge--cancelada">${formatFecha(s.proximoSeguimiento)}</span></li>`).join("")}</ul>`
    : `<p class="empty">Sin seguimientos pendientes para hoy. 🎉</p>`;

  const lista = historial(filtroCliente);
  root.querySelector("#historial").innerHTML = lista.length
    ? `<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Cliente</th><th>Canal</th><th>Resultado</th><th>Próximo</th><th>Notas</th><th><span class="muted">Acciones</span></th></tr></thead><tbody>
      ${lista.map((s) => `<tr><td>${formatFechaHora(s.fecha)}</td><td><strong>${h(nombreDeCliente(s.clienteId))}</strong></td><td>${CANALES[s.canal]}</td>
        <td>${h(RESULTADOS[s.resultado])}</td><td>${formatFecha(s.proximoSeguimiento)}</td><td class="muted">${h(s.notas || "—")}</td>
        <td class="actions"><button class="icon-btn btn--sm" data-id="${s.id}" aria-label="Eliminar registro"><i data-lucide="trash-2"></i></button></td></tr>`).join("")}</tbody></table></div>`
    : `<p class="empty">Sin interacciones registradas.</p>`;
  window.lucide?.createIcons();
}

export function renderSeguimiento(el) {
  root = el; filtroCliente = "";
  el.innerHTML = `<div class="toolbar"><div class="field"><label for="fCliente">Historial de</label><select id="fCliente"><option value="">Todos los clientes</option>
      ${listarClientes().map((c) => `<option value="${c.id}">${h(c.nombre)}</option>`).join("")}</select></div><span class="spacer"></span>
      <button class="btn btn--primary" id="nuevo"><i data-lucide="plus"></i> Registrar contacto</button></div>
    <article class="card"><h2>Seguimientos para hoy o atrasados</h2><div id="pendientes"></div></article>
    <article class="card"><h2>Historial de interacciones</h2><div id="historial"></div></article>`;
  pintar();

  el.querySelector("#nuevo").addEventListener("click", () => formulario());
  el.querySelector("#fCliente").addEventListener("change", (e) => { filtroCliente = e.target.value; pintar(); });
  el.querySelector("#historial").addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-id]");
    if (b && await confirmar("¿Eliminar este registro de contacto?")) { seguimientosRepo.delete(b.dataset.id); toast("Registro eliminado."); pintar(); }
  });
}
