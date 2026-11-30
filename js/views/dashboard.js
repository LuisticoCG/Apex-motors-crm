import { calcularStats, listarCitas, nombreDeCliente } from "../services.js";
import { ESTADOS_CITA } from "../constants.js";
import { escapeHTML as h, formatFechaHora, hoyISO } from "../utils.js";

const COLORES = { pendiente: "#9a9aa5", confirmada: "#3b82f6", realizada: "#22a35a", cancelada: "#d7263d", no_asistio: "#f59e0b" };

export function renderDashboard(el) {
  const s = calcularStats();
  const kpis = [
    ["users", "Clientes registrados", s.totalClientes],
    ["calendar-clock", "Citas programadas", s.porEstado.pendiente],
    ["calendar-check", "Confirmadas", s.porEstado.confirmada],
    ["check-circle-2", "Realizadas", s.porEstado.realizada],
    ["x-circle", "Canceladas", s.porEstado.cancelada],
    ["percent", "% de asistencia", `${s.asistencia}%`],
  ];
  const proximas = listarCitas({ desde: hoyISO() }).filter((c) => ["pendiente", "confirmada"].includes(c.estado)).slice(0, 6);

  el.innerHTML = `
    <p class="notice">Demo de portafolio · Todos los datos son ficticios y se guardan solo en tu navegador.</p>
    <section class="grid-kpi" aria-label="Indicadores principales">
      ${kpis.map(([i, l, v]) => `<article class="card kpi"><i data-lucide="${i}" aria-hidden="true"></i>
        <p class="kpi__value">${v}</p><p class="kpi__label">${l}</p></article>`).join("")}
    </section>
    <section class="grid-2">
      <article class="card"><h2>Citas por estado</h2><div class="chart-box"><canvas id="chEstado" role="img" aria-label="Gráfica de citas por estado"></canvas></div></article>
      <article class="card"><h2>Citas por tipo de servicio</h2><div class="chart-box"><canvas id="chServicio" role="img" aria-label="Gráfica de citas por servicio"></canvas></div></article>
    </section>
    <article class="card"><h2>Próximas citas</h2>
      ${proximas.length ? `<div class="table-wrap"><table><thead><tr><th>Fecha</th><th>Cliente</th><th>Servicio</th><th>Asesor</th><th>Estado</th></tr></thead><tbody>
        ${proximas.map((c) => `<tr><td>${formatFechaHora(c.fechaHora)}</td><td>${h(nombreDeCliente(c.clienteId))}</td><td>${h(c.servicio)}</td><td>${h(c.asesor)}</td>
        <td><span class="badge badge--${c.estado}">${ESTADOS_CITA[c.estado]}</span></td></tr>`).join("")}</tbody></table></div>`
        : `<p class="empty">No hay citas próximas.</p>`}
    </article>`;

  if (!window.Chart) { el.querySelectorAll(".chart-box").forEach((b) => (b.innerHTML = `<p class="empty">No se pudo cargar Chart.js (¿sin conexión?).</p>`)); return; }

  const css = getComputedStyle(document.documentElement);
  const texto = css.getPropertyValue("--text").trim(), borde = css.getPropertyValue("--border").trim();
  Chart.defaults.color = texto;
  Chart.defaults.font.family = css.getPropertyValue("--font");
  const estados = Object.keys(ESTADOS_CITA);

  new Chart(el.querySelector("#chEstado"), {
    type: "doughnut",
    data: { labels: estados.map((e) => ESTADOS_CITA[e]), datasets: [{ data: estados.map((e) => s.porEstado[e]), backgroundColor: estados.map((e) => COLORES[e]), borderColor: css.getPropertyValue("--surface").trim() }] },
    options: { maintainAspectRatio: false, plugins: { legend: { position: "bottom" } } },
  });
  new Chart(el.querySelector("#chServicio"), {
    type: "bar",
    data: { labels: s.porServicio.map((x) => x.servicio), datasets: [{ label: "Citas", data: s.porServicio.map((x) => x.total), backgroundColor: "#d7263d", borderRadius: 4 }] },
    options: { maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 }, grid: { color: borde } }, x: { grid: { display: false } } } },
  });
}
