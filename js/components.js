import { escapeHTML as h } from "./utils.js";

export function toast(mensaje, tipo = "ok") {
  const t = Object.assign(document.createElement("div"), { className: `toast toast--${tipo}`, textContent: mensaje });
  document.getElementById("toastRegion").append(t);
  setTimeout(() => t.remove(), 3500);
}

// <dialog> nativo: ya trae focus trap, cierre con Esc y rol accesible
function crearDialog(titulo, cuerpo, pie) {
  const d = document.createElement("dialog");
  d.className = "modal";
  d.setAttribute("aria-labelledby", "modalTitulo");
  d.innerHTML = `<div class="modal__head"><h2 id="modalTitulo">${h(titulo)}</h2>
    <button type="button" class="icon-btn" data-close aria-label="Cerrar"><i data-lucide="x"></i></button></div>
    ${cuerpo}${pie ?? ""}`;
  document.body.append(d);
  d.addEventListener("close", () => d.remove());
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-close]")) d.close(); });
  window.lucide?.createIcons();
  d.showModal();
  return d;
}

export function confirmar(mensaje, titulo = "Confirmar eliminación", boton = "Eliminar") {
  return new Promise((resolve) => {
    const d = crearDialog(titulo, `<div class="modal__body"><p>${h(mensaje)}</p></div>`,
      `<div class="modal__foot"><button class="btn" data-close>Cancelar</button><button class="btn btn--danger" data-ok>${h(boton)}</button></div>`);
    d.querySelector("[data-ok]").addEventListener("click", () => { resolve(true); d.close(); });
    d.addEventListener("close", () => resolve(false));
  });
}

function campoHTML(c, valor = "") {
  const id = `f-${c.name}`;
  const attrs = `id="${id}" name="${c.name}" aria-describedby="${id}-err" ${c.required ? "required" : ""} ${c.attrs ?? ""}`;
  let control;
  if (c.type === "select") {
    control = `<select ${attrs}><option value="">Selecciona…</option>${c.options
      .map(([k, l]) => `<option value="${h(k)}" ${k === valor ? "selected" : ""}>${h(l)}</option>`).join("")}</select>`;
  } else if (c.type === "textarea") {
    control = `<textarea ${attrs} rows="3">${h(valor)}</textarea>`;
  } else {
    control = `<input type="${c.type ?? "text"}" ${attrs} value="${h(valor)}">`;
  }
  return `<div class="field ${c.full ? "field--full" : ""}"><label for="${id}">${h(c.label)}${c.required ? " *" : ""}</label>
    ${control}<p class="field__error" id="${id}-err"></p></div>`;
}

/**
 * Formulario modal reutilizable con validación.
 * campos: [{name,label,type,required,options,full,attrs}]  ·  validar(datos) → { campo: "mensaje" }
 */
export function abrirFormulario({ titulo, campos, valores = {}, validar, onGuardar }) {
  const d = crearDialog(titulo,
    `<form novalidate><div class="modal__body form-grid">${campos.map((c) => campoHTML(c, valores[c.name] ?? "")).join("")}</div>
     <div class="modal__foot"><button type="button" class="btn" data-close>Cancelar</button><button type="submit" class="btn btn--primary">Guardar</button></div></form>`);
  const form = d.querySelector("form");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const datos = Object.fromEntries(new FormData(form));
    const errores = {};
    campos.forEach((c) => { if (c.required && !String(datos[c.name] ?? "").trim()) errores[c.name] = "Campo obligatorio."; });
    Object.assign(errores, Object.fromEntries(Object.entries(validar?.(datos) ?? {}).filter(([k]) => !errores[k])));

    campos.forEach((c) => {
      const input = form.elements[c.name];
      form.querySelector(`#f-${c.name}-err`).textContent = errores[c.name] ?? "";
      input.setAttribute("aria-invalid", Boolean(errores[c.name]));
    });
    const primero = campos.find((c) => errores[c.name]);
    if (primero) return form.elements[primero.name].focus();

    onGuardar(datos);
    d.close();
  });
  return d;
}
