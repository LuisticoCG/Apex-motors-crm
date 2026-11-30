const routes = {};
let ctx = {};

export const registerRoute = (path, route) => { routes[path] = route; };

function navigate() {
  const path = location.hash.replace("#", "") || "/dashboard";
  const route = routes[path] ?? routes["/dashboard"];
  ctx.title.textContent = route.title;
  document.title = `${route.title} · Apex Motors CRM`;
  ctx.container.innerHTML = "";
  const view = document.createElement("div"); // contenedor nuevo por render: sus listeners se descartan con él
  view.className = "view";
  ctx.container.append(view);
  route.render(view);
  window.lucide?.createIcons();
  document.querySelectorAll(".nav__link").forEach((l) =>
    l.getAttribute("href") === `#${path}` ? l.setAttribute("aria-current", "page") : l.removeAttribute("aria-current"));
}

export const refresh = navigate; // vuelve a pintar la vista actual (tras cambiar datos o tema)

export function startRouter(container, title) {
  ctx = { container, title };
  window.addEventListener("hashchange", () => { navigate(); container.focus(); });
  navigate();
}
