// Reglas de negocio. Las vistas hablan con este archivo, nunca con LocalStorage.
import { clientesRepo, citasRepo, seguimientosRepo } from "./storage.js";
import { ESTADOS_CITA, ASESORES, SERVICIOS } from "./constants.js";
import { normalizar, hoyISO, pct } from "./utils.js";

/* ---------- Clientes ---------- */
export const nombreDeCliente = (id) => clientesRepo.find(id)?.nombre ?? "Cliente eliminado";

export function listarClientes(texto = "") {
  const q = normalizar(texto);
  return clientesRepo.all()
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"))
    .filter((c) => !q || normalizar(`${c.nombre} ${c.telefono} ${c.email} ${c.marca} ${c.modelo}`).includes(q));
}

// Borrado en cascada: evita citas y seguimientos huérfanos
export function eliminarCliente(id) {
  citasRepo.all().filter((c) => c.clienteId === id).forEach((c) => citasRepo.delete(c.id));
  seguimientosRepo.all().filter((s) => s.clienteId === id).forEach((s) => seguimientosRepo.delete(s.id));
  return clientesRepo.delete(id);
}

/* ---------- Citas ---------- */
export function listarCitas({ estado = "", desde = "", hasta = "" } = {}) {
  return citasRepo.all()
    .filter((c) => !estado || c.estado === estado)
    .filter((c) => !desde || c.fechaHora.slice(0, 10) >= desde)
    .filter((c) => !hasta || c.fechaHora.slice(0, 10) <= hasta)
    .sort((a, b) => a.fechaHora.localeCompare(b.fechaHora));
}

/* ---------- Seguimiento BDC ---------- */
export function historial(clienteId = "") {
  return seguimientosRepo.all()
    .filter((s) => !clienteId || s.clienteId === clienteId)
    .sort((a, b) => b.fecha.localeCompare(a.fecha));
}

// Contactos con próximo seguimiento hoy o atrasado (solo el más reciente por cliente)
export function pendientesDeSeguimiento() {
  const ultimo = new Map();
  historial().forEach((s) => { if (!ultimo.has(s.clienteId)) ultimo.set(s.clienteId, s); });
  return [...ultimo.values()]
    .filter((s) => s.proximoSeguimiento && s.proximoSeguimiento <= hoyISO())
    .sort((a, b) => a.proximoSeguimiento.localeCompare(b.proximoSeguimiento));
}

/* ---------- Indicadores ---------- */
export function calcularStats() {
  const citas = citasRepo.all();
  const seg = seguimientosRepo.all();
  const porEstado = Object.fromEntries(Object.keys(ESTADOS_CITA).map((e) => [e, citas.filter((c) => c.estado === e).length]));
  const { realizada: r, no_asistio: na, confirmada: cf, cancelada: ca } = porEstado;

  return {
    totalClientes: clientesRepo.all().length,
    totalCitas: citas.length,
    porEstado,
    asistencia: pct(r, r + na),                 // realizadas / (realizadas + no asistió)
    confirmacion: pct(cf + r, citas.length),    // (confirmadas + realizadas) / total de citas
    cancelacion: pct(ca, citas.length),
    totalContactos: seg.length,
    efectividadBDC: pct(seg.filter((s) => s.resultado === "agendo").length, seg.length),
    porAsesor: ASESORES.map((asesor) => {
      const cs = citas.filter((c) => c.asesor === asesor);
      const real = cs.filter((c) => c.estado === "realizada").length;
      const noAs = cs.filter((c) => c.estado === "no_asistio").length;
      return { asesor, total: cs.length, realizadas: real, asistencia: pct(real, real + noAs) };
    }),
    porServicio: SERVICIOS.map((servicio) => ({ servicio, total: citas.filter((c) => c.servicio === servicio).length })),
  };
}
