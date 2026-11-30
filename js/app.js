import { registerRoute, startRouter, refresh } from "./router.js";
import { seedIfEmpty } from "./seed.js";
import { read, write } from "./storage.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderClientes } from "./views/clientes.js";
import { renderCitas } from "./views/citas.js";
import { renderSeguimiento } from "./views/seguimiento.js";
import { renderReportes } from "./views/reportes.js";

registerRoute("/dashboard", { title: "Dashboard", render: renderDashboard });
registerRoute("/clientes", { title: "Clientes", render: renderClientes });
registerRoute("/citas", { title: "Citas", render: renderCitas });
registerRoute("/seguimiento", { title: "Seguimiento BDC", render: renderSeguimiento });
registerRoute("/reportes", { title: "Reportes", render: renderReportes });

/* ----- Tema claro / oscuro ----- */
const root = document.documentElement;
const themeBtn = document.getElementById("themeToggle");

function applyTheme(theme) {
  root.dataset.theme = theme;
  write("tema", theme);
  themeBtn.innerHTML = `<i data-lucide="${theme === "dark" ? "sun" : "moon"}"></i>`;
  window.lucide?.createIcons();
}
applyTheme(read("tema", null) ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.addEventListener("click", () => { applyTheme(root.dataset.theme === "dark" ? "light" : "dark"); refresh(); });

/* ----- Menú móvil ----- */
const sidebar = document.getElementById("sidebar");
const menuBtn = document.getElementById("menuToggle");
const setMenu = (open) => { sidebar.classList.toggle("is-open", open); menuBtn.setAttribute("aria-expanded", open); };
menuBtn.addEventListener("click", () => setMenu(!sidebar.classList.contains("is-open")));
sidebar.addEventListener("click", (e) => { if (e.target.closest(".nav__link")) setMenu(false); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });

seedIfEmpty();
startRouter(document.getElementById("contenido"), document.getElementById("pageTitle"));
