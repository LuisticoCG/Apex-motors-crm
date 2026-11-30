import { listarClientes, eliminarCliente } from "../services.js";
import { clientesRepo } from "../storage.js";
import { abrirFormulario, confirmar, toast } from "../components.js";
import { escapeHTML as h, formatFecha, hoyISO } from "../utils.js";

const CAMPOS = [
  { name: "nombre", label: "Nombre completo", required: true, full: true, attrs: 'autocomplete="off"' },
  { name: "telefono", label: "Teléfono (10 dígitos)", type: "tel", required: true },
  { name: "email", label: "Correo electrónico", type: "email", required: true },
  { name: "marca", label: "Marca", required: true },
  { name: "modelo", label: "Modelo", required: true },
  { name: "anio", label: "Año", type: "number", required: true, attrs: 'min="1990"' },
  { name: "km", label: "Kilometraje", type: "number", required: true, attrs: 'min="0"' },
  { name: "ultimoServicio", label: "Último servicio", type: "date", required: true },
];

function validar(d) {
  const e = {};
  if (d.nombre.trim().length < 3) e.nombre = "Escribe al menos 3 caracteres.";
  if (!/^\d{10}$/.test(d.telefono.replace(/\D/g, ""))) e.telefono = "Ingresa 10 dígitos.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(d.email)) e.email = "Correo no válido.";
  const a = Number(d.anio);
  if (!Number.isInteger(a) || a < 1990 || a > new Date().getFullYear() + 1) e.anio = "Año entre 1990 y el próximo año.";
  if (!(Number(d.km) >= 0)) e.km = "Debe ser 0 o más.";
  if (d.ultimoServicio > hoyISO()) e.ultimoServicio = "No puede ser una fecha futura.";
  return e;
}

function formulario(cliente) {
  abrirFormulario({
    titulo: cliente ? "Editar cliente" : "Nuevo cliente",
    campos: CAMPOS, valores: cliente ?? {}, validar,
    onGuardar(d) {
      const datos = { ...d, nombre: d.nombre.trim(), telefono: d.telefono.replace(/\D/g, ""), anio: Number(d.anio), km: Number(d.km) };
      cliente ? clientesRepo.update(cliente.id, datos) : clientesRepo.insert(datos);
      toast(cliente ? "Cliente actualizado." : "Cliente registrado.");
      pintar();
    },
  });
}

let root, busqueda = "";

function pintar() {
  const lista = listarClientes(busqueda);
  root.querySelector("#tabla").innerHTML = lista.length
    ? `<div class="table-wrap"><table><thead><tr><th>Cliente</th><th>Contacto</th><th>Vehículo</th><th>Km</th><th>Último servicio</th><th><span class="muted">Acciones</span></th></tr></thead><tbody>
      ${lista.map((c) => `<tr><td><strong>${h(c.nombre)}</strong></td><td>${h(c.telefono)}<br><span class="muted">${h(c.email)}</span></td>
        <td>${h(c.marca)} ${h(c.modelo)} ${c.anio}</td><td>${Number(c.km).toLocaleString("es-MX")}</td><td>${formatFecha(c.ultimoServicio)}</td>
        <td class="actions"><button class="icon-btn btn--sm" data-action="editar" data-id="${c.id}" aria-label="Editar a ${h(c.nombre)}"><i data-lucide="pencil"></i></button>
        <button class="icon-btn btn--sm" data-action="eliminar" data-id="${c.id}" aria-label="Eliminar a ${h(c.nombre)}"><i data-lucide="trash-2"></i></button></td></tr>`).join("")}
      </tbody></table></div>`
    : `<p class="empty">No se encontraron clientes.</p>`;
  window.lucide?.createIcons();
}

export function renderClientes(el) {
  root = el; busqueda = "";
  el.innerHTML = `<div class="toolbar"><div class="field grow"><label for="buscar">Buscar cliente</label>
      <input id="buscar" type="search" placeholder="Nombre, teléfono, correo o vehículo"></div>
      <button class="btn btn--primary" data-action="nuevo"><i data-lucide="plus"></i> Nuevo cliente</button></div>
    <article class="card" id="tabla"></article>`;
  pintar();

  el.querySelector("#buscar").addEventListener("input", (e) => { busqueda = e.target.value; pintar(); });
  el.addEventListener("click", async (e) => {
    const b = e.target.closest("[data-action]");
    if (!b) return;
    const c = b.dataset.id && clientesRepo.find(b.dataset.id);
    if (b.dataset.action === "nuevo") formulario();
    if (b.dataset.action === "editar" && c) formulario(c);
    if (b.dataset.action === "eliminar" && c && await confirmar(`¿Eliminar a ${c.nombre}? También se borrarán sus citas y seguimientos.`)) {
      eliminarCliente(c.id); toast("Cliente eliminado."); pintar();
    }
  });
}
