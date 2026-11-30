import { read, write, clientesRepo, citasRepo, seguimientosRepo } from "./storage.js";
import { fechaRelativa } from "./utils.js";

const [A1, A2, A3] = ["Andrea Salgado", "Marco Beltrán", "Sofía Lara"];
const ts = () => new Date().toISOString();

const cli = (id, nombre, telefono, marca, modelo, anio, km, dias) => ({
  id, nombre, telefono, email: `${id}@example.com`, marca, modelo, anio, km,
  ultimoServicio: fechaRelativa(-dias).slice(0, 10), creadoEn: ts(),
});
const cita = (id, clienteId, dias, hora, servicio, asesor, estado, observaciones = "") => ({
  id, clienteId, fechaHora: fechaRelativa(dias, hora), servicio, asesor, estado, observaciones, creadoEn: ts(),
});
const seg = (id, clienteId, dias, canal, resultado, prox, notas) => ({
  id, clienteId, fecha: fechaRelativa(dias, 11), canal, resultado,
  proximoSeguimiento: prox === null ? "" : fechaRelativa(prox).slice(0, 10), notas, creadoEn: ts(),
});

// Fechas relativas a hoy: la demo siempre se ve actual
const CLIENTES = [
  cli("c1", "Mariana Torres Beltrán", "6125550101", "Toyota", "Corolla", 2020, 48200, 95),
  cli("c2", "Carlos Ibarra Núñez", "6125550102", "Nissan", "Versa", 2019, 67300, 140),
  cli("c3", "Daniela Ruiz Cota", "6125550103", "Honda", "CR-V", 2021, 35100, 60),
  cli("c4", "Jorge Montaño Lucero", "6125550104", "Ford", "Ranger", 2018, 98400, 200),
  cli("c5", "Fernanda Castro Meza", "6125550105", "Mazda", "3", 2022, 22800, 45),
  cli("c6", "Luis Mendoza Ortega", "6125550106", "Chevrolet", "Aveo", 2017, 112500, 260),
  cli("c7", "Paola Villalobos Soto", "6125550107", "Kia", "Seltos", 2023, 14900, 30),
  cli("c8", "Ricardo Aguilar Peña", "6125550108", "Volkswagen", "Jetta", 2020, 56700, 110),
];
const CITAS = [
  cita("a1", "c1", -20, 9, "Mantenimiento programado", A1, "realizada"),
  cita("a2", "c2", -18, 11, "Frenos", A2, "realizada", "Cambio de balatas delanteras"),
  cita("a3", "c3", -15, 10, "Cambio de aceite", A3, "no_asistio"),
  cita("a4", "c4", -12, 16, "Diagnóstico", A1, "cancelada", "Cliente reprogramará"),
  cita("a5", "c5", -9, 9, "Alineación y balanceo", A2, "realizada"),
  cita("a6", "c6", -7, 12, "Mantenimiento programado", A3, "realizada"),
  cita("a7", "c7", -5, 15, "Revisión de garantía", A1, "no_asistio"),
  cita("a8", "c8", -3, 10, "Cambio de aceite", A2, "realizada"),
  cita("a9", "c3", 0, 16, "Cambio de aceite", A3, "confirmada", "Reagendada por inasistencia"),
  cita("a10", "c4", 1, 9, "Diagnóstico", A1, "confirmada"),
  cita("a11", "c1", 2, 11, "Alineación y balanceo", A2, "pendiente"),
  cita("a12", "c7", 3, 10, "Revisión de garantía", A3, "pendiente"),
  cita("a13", "c2", 5, 14, "Mantenimiento programado", A1, "pendiente"),
  cita("a14", "c6", 6, 9, "Frenos", A2, "confirmada"),
];
const SEGUIMIENTOS = [
  seg("s1", "c3", -16, "llamada", "agendo", null, "Agendó cambio de aceite."),
  seg("s2", "c3", -4, "whatsapp", "agendo", null, "Faltó a su cita; se reagendó para hoy."),
  seg("s3", "c6", -10, "llamada", "no_contesto", -8, "Sin respuesta, reintentar."),
  seg("s4", "c6", -8, "llamada", "agendo", null, "Confirmó mantenimiento."),
  seg("s5", "c4", -11, "llamada", "reagendar", 1, "Pidió cambiar fecha por trabajo."),
  seg("s6", "c8", -30, "correo", "no_interesado", 15, "Prefiere hacer su servicio más adelante."),
  seg("s7", "c5", -2, "llamada", "buzon", 0, "Dejé mensaje con promoción de servicio."),
];

export function loadDemoData() {
  clientesRepo.replaceAll(CLIENTES);
  citasRepo.replaceAll(CITAS);
  seguimientosRepo.replaceAll(SEGUIMIENTOS);
  write("demo_cargada", true);
}

// Solo carga la demo la primera vez (si el usuario borra todo, no se vuelve a llenar)
export function seedIfEmpty() {
  if (!read("demo_cargada", false)) loadDemoData();
}
