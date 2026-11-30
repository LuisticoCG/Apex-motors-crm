const pad = (n) => String(n).padStart(2, "0");

export const generateId = () =>
  crypto.randomUUID?.() ?? `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;

// "YYYY-MM-DDTHH:mm" en hora local (formato nativo de <input type="datetime-local">)
export const toLocalISO = (d) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const ahoraISO = () => toLocalISO(new Date());
export const hoyISO = () => ahoraISO().slice(0, 10);

export function fechaRelativa(dias, hora = 10, min = 0) {
  const d = new Date();
  d.setDate(d.getDate() + dias);
  d.setHours(hora, min, 0, 0);
  return toLocalISO(d);
}

const aDate = (iso) => new Date(iso.length === 10 ? `${iso}T00:00` : iso); // evita el desfase UTC en fechas sin hora
export const formatFecha = (iso) =>
  iso ? aDate(iso).toLocaleDateString("es-MX", { day: "2-digit", month: "short", year: "numeric" }) : "—";
export const formatFechaHora = (iso) =>
  iso ? aDate(iso).toLocaleString("es-MX", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }) : "—";

export const normalizar = (t = "") =>
  String(t).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

// Siempre que metas texto del usuario en innerHTML (previene XSS)
export const escapeHTML = (t = "") =>
  String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

export const pct = (a, b) => (b ? Math.round((a / b) * 1000) / 10 : 0);

// Exporta a CSV (con BOM para Excel y protección contra inyección de fórmulas)
export function descargarCSV(nombre, filas, columnas) {
  const esc = (v) => {
    let s = String(v ?? "");
    if (/^[=+@]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const head = columnas.map((c) => esc(c.label)).join(",");
  const body = filas.map((f) => columnas.map((c) => esc(c.value(f))).join(",")).join("\r\n");
  const blob = new Blob(["\ufeff" + head + "\r\n" + body], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: nombre });
  document.body.append(a); a.click(); a.remove(); URL.revokeObjectURL(a.href);
}
