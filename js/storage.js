import { generateId } from "./utils.js";

const PREFIX = "apex_";

export function read(key, fallback = []) {
  try {
    const raw = localStorage.getItem(PREFIX + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; } // JSON corrupto o storage bloqueado: la app no se cae
}

export function write(key, value) {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)); return true; }
  catch { return false; } // cuota llena o modo privado
}

// Repositorio genérico: un CRUD reutilizado por todas las colecciones
export function createRepository(name) {
  return {
    all: () => read(name),
    find: (id) => read(name).find((i) => i.id === id) ?? null,
    insert(data) {
      const items = read(name);
      const item = { ...data, id: generateId(), creadoEn: new Date().toISOString() };
      write(name, [...items, item]);
      return item;
    },
    update(id, changes) {
      const items = read(name);
      const i = items.findIndex((x) => x.id === id);
      if (i === -1) return null;
      items[i] = { ...items[i], ...changes, id };
      write(name, items);
      return items[i];
    },
    delete(id) {
      const items = read(name);
      const rest = items.filter((x) => x.id !== id);
      write(name, rest);
      return rest.length !== items.length;
    },
    replaceAll: (items) => write(name, items),
  };
}

export const clientesRepo = createRepository("clientes");
export const citasRepo = createRepository("citas");
export const seguimientosRepo = createRepository("seguimientos");
