import { calcularStats, listarCitas, nombreDeCliente, historial } from "../services.js";
import { clientesRepo } from "../storage.js";
import { loadDemoData } from "../seed.js";
import { refresh } from "../router.js";
import { confirmar, toast } from "../components.js";
import { ESTADOS_CITA, CANALES, RESULTADOS } from "../constants.js";
import { escapeHTML as h, descargarCSV, hoyISO } from "../utils.js";

const EXPORTS = {
  clientes: () => descargarCSV(`clientes_${hoyISO()}.csv`, clientesRepo.all(), [
    { label: "Nombre", value: (c) => c.nombre }, { label: "Teléfono", value: (c) => c.telefono }, { label: "Correo", value: (c) => c.email },
    { label: "Marca", value: (c) => c.marca }, { label: "Modelo", value: (c) => c.modelo }, { label: "Año", value: (c) => c.anio },
    { label: "Kilometraje", value: (c) => c.km }, { label: "Último servicio", value: (c) => c.ultimoServicio }]),
  citas: () => descargarCSV(`citas_${hoyISO()}.csv`, listarCitas(), [
    { label: "Fecha y hora", value: (c) => c.fechaHora.replace("T", " ") }, { label: "Cliente", value: (c) => nombreDeCliente(c.clienteId) },
    { label: "Servicio", value: (c) => c.servicio }, { label: "Asesor", value: (c) => c.asesor },
    { label: "Estado", value: (c) => ESTADOS_CITA[c.estado] }, { label: "Observaciones", value: (c) => c.observaciones }]),
  seguimientos: () => descargarCSV(`seguimientos_${hoyISO()}.csv`, historial(), [
    { label: "Fecha", value: (s) => s.fecha.replace("T", " ") }, { label: "Cliente", value: (s) => nombreDeCliente(s.clienteId) },
    { label: "Canal", value: (s) => CANALES[s.canal] }, { label: "Resultado", value: (s) => RESULTADOS[s.resultado] },
    { label: "Próximo seguimiento", value: (s) => s.proximoSeguimiento }, { label: "Notas", value: (s) => s.notas }]),
};

export function renderReportes(el) {
  const s = calcularStats();
  const kpis = [
    ["Tasa de confirmación", `${s.confirmacion}%`, "(confirmadas + realizadas) / total de citas"],
    ["Tasa de asistencia", `${s.asistencia}%`, "realizadas / (realizadas + no asistió)"],
    ["Tasa de cancelación", `${s.cancelacion}%`, "canceladas / total de citas"],
    ["Efectividad BDC", `${s.efectividadBDC}%`, `contactos que agendaron / ${s.totalContactos} contactos`],
  ];
  el.innerHTML = `
    <section class="grid-kpi" aria-label="Indicadores de desempeño">
      ${kpis.map(([l, v, d]) => `<article class="card kpi"><p class="kpi__label">${l}</p><p class="kpi__value">${v}</p><p class="muted" style="font-size:.78rem">${d}</p></article>`).join("")}
    </section>
    <article class="card"><h2>Desempeño por asesor</h2><div class="table-wrap"><table><thead><tr><th>Asesor</th><th>Citas</th><th>Realizadas</th><th>% asistencia</th></tr></thead><tbody>
      ${s.porAsesor.map((a) => `<tr><td><strong>${h(a.asesor)}</strong></td><td>${a.total}</td><td>${a.realizadas}</td><td>${a.asistencia}%</td></tr>`).join("")}</tbody></table></div></article>
    <article class="card"><h2>Exportar registros (CSV)</h2><div class="toolbar">
      <button class="btn" data-export="clientes"><i data-lucide="download"></i> Clientes</button>
      <button class="btn" data-export="citas"><i data-lucide="download"></i> Citas</button>
      <button class="btn" data-export="seguimientos"><i data-lucide="download"></i> Seguimientos</button><span class="spacer"></span>
      <button class="btn" data-reset><i data-lucide="rotate-ccw"></i> Restablecer datos demo</button></div></article>`;

  el.addEventListener("click", async (e) => {
    const exp = e.target.closest("[data-export]");
    if (exp) { EXPORTS[exp.dataset.export](); toast("Archivo CSV generado."); }
    if (e.target.closest("[data-reset]") && await confirmar("Esto reemplaza todos tus datos por los datos de demostración.", "Restablecer demo", "Restablecer")) {
      loadDemoData(); toast("Datos demo restablecidos."); refresh();
    }
  });
}
