import { listarCitas, nombreDeCliente, listarClientes } from "../services.js";
import { citasRepo } from "../storage.js";
import { refresh } from "../router.js";
import { abrirFormulario, confirmar, toast } from "../components.js";
import { ESTADOS_CITA, ASESORES, SERVICIOS } from "../constants.js";
import { escapeHTML as h, formatFechaHora, ahoraISO } from "../utils.js";

const opciones = (arr) => arr.map((x) => [x, x]);

function formulario(cita) {
  const clientes = listarClientes();
  if (!clientes.length) return toast("Primero registra al menos un cliente.", "error");

  const campos = [
    { name: "clienteId", label: "Cliente", type: "select", required: true, full: true, options: clientes.map((c) => [c.id, `${c.nombre} · ${c.marca} ${c.modelo}`]) },
    { name: "fechaHora", label: "Fecha y hora", type: "datetime-local", required: true },
    { name: "servicio", label: "Tipo de servicio", type: "select", required: true, options: opciones(SERVICIOS) },
    { name: "asesor", label: "Asesor asignado", type: "select", required: true, options: opciones(ASESORES) },
    { name: "estado", label: "Estado", type: "select", required: true, options: Object.entries(ESTADOS_CITA) },
    { name: "observaciones", label: "Observaciones", type: "textarea", full: true, attrs: 'maxlength="300"' },
  ];
  abrirFormulario({
    titulo: cita ? "Editar cita" : "Nueva cita",
    campos, valores: cita ?? { estado: "pendiente" },
    validar: (d) => (!cita && d.fechaHora && d.fechaHora < ahoraISO() && d.estado === "pendiente" ? { fechaHora: "Una cita pendiente no puede estar en el pasado." } : {}),
    onGuardar(d) {
      cita ? citasRepo.update(cita.id, d) : citasRepo.insert(d);
      toast(cita ? "Cita actualizada." : "Cita programada.");
      pintar();
    },
  });
}

let root;
const filtros = { estado: "", desde: "", hasta: "" };

function pintar() {
  const lista = listarCitas(filtros);
  root.querySelector("#tabla").innerHTML = lista.length
    ? `<div class="table-wrap"><table><thead><tr><th>Fecha y hora</th><th>Cliente</th><th>Servicio</th><th>Asesor</th><th>Estado</th><th>Observaciones</th><th><span class="muted">Acciones</span></th></tr></thead><tbody>
      ${lista.map((c) => `<tr><td>${formatFechaHora(c.fechaHora)}</td><td><strong>${h(nombreDeCliente(c.clienteId))}</strong></td><td>${h(c.servicio)}</td><td>${h(c.asesor)}</td>
        <td><select class="select-sm badge--${c.estado}" data-action="estado" data-id="${c.id}" aria-label="Estado de la cita">
          ${Object.entries(ESTADOS_CITA).map(([k, l]) => `<option value="${k}" ${k === c.estado ? "selected" : ""}>${l}</option>`).join("")}</select></td>
        <td class="muted">${h(c.observaciones || "—")}</td>
        <td class="actions"><button class="icon-btn btn--sm" data-action="editar" data-id="${c.id}" aria-label="Editar cita"><i data-lucide="pencil"></i></button>
        <button class="icon-btn btn--sm" data-action="eliminar" data-id="${c.id}" aria-label="Eliminar cita"><i data-lucide="trash-2"></i></button></td></tr>`).join("")}
      </tbody></table></div>`
    : `<p class="empty">No hay citas con esos filtros.</p>`;
  window.lucide?.createIcons();
}

export function renderCitas(el) {
  root = el; Object.assign(filtros, { estado: "", desde: "", hasta: "" });
  el.innerHTML = `<div class="toolbar">
      <div class="field"><label for="fEstado">Estado</label><select id="fEstado"><option value="">Todos</option>
        ${Object.entries(ESTADOS_CITA).map(([k, l]) => `<option value="${k}">${l}</option>`).join("")}</select></div>
      <div class="field"><label for="fDesde">Desde</label><input id="fDesde" type="date"></div>
      <div class="field"><label for="fHasta">Hasta</label><input id="fHasta" type="date"></div>
      <button class="btn" data-action="limpiar">Limpiar filtros</button><span class="spacer"></span>
      <button class="btn btn--primary" data-action="nueva"><i data-lucide="plus"></i> Nueva cita</button></div>
    <article class="card" id="tabla"></article>`;
  pintar();

  el.querySelectorAll("#fEstado,#fDesde,#fHasta").forEach((i) => i.addEventListener("change", () => {
    Object.assign(filtros, { estado: el.querySelector("#fEstado").value, desde: el.querySelector("#fDesde").value, hasta: el.querySelector("#fHasta").value });
    pintar();
  }));
  el.addEventListener("change", (e) => {
    if (e.target.dataset.action !== "estado") return;
    citasRepo.update(e.target.dataset.id, { estado: e.target.value });
    toast("Estado actualizado."); pintar();
  });
  el.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-action]");
    if (!b) return;
    const c = b.dataset.id && citasRepo.find(b.dataset.id);
    if (b.dataset.action === "nueva") formulario();
    if (b.dataset.action === "editar" && c) formulario(c);
    if (b.dataset.action === "limpiar") refresh();
    if (b.dataset.action === "eliminar" && c && await confirmar("¿Eliminar esta cita?")) { citasRepo.delete(c.id); toast("Cita eliminada."); pintar(); }
  });
}
