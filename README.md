# Apex Motors CRM

> 🇪🇸 Español primero · 🇺🇸 [English below](#english)
>
> ⚠️ **Demo de portafolio.** Apex Motors es una agencia ficticia. Todos los datos son inventados y se guardan únicamente en el navegador (LocalStorage). No incluye datos reales ni credenciales.

CRM web para el departamento **BDC de posventa** de una agencia automotriz: clientes, citas de servicio, seguimiento de contactos e indicadores de desempeño. Proyecto de portafolio de **Luístico** (Ingeniería en Desarrollo de Software).

## Funcionalidades

| Módulo | Qué hace |
|---|---|
| **Dashboard** | Clientes, citas programadas/confirmadas/realizadas/canceladas, % de asistencia, gráficas (Chart.js) y próximas citas |
| **Clientes** | Alta, edición, eliminación (en cascada) y búsqueda sin distinguir acentos; validación de formularios |
| **Citas** | Cliente, fecha/hora, servicio, asesor, observaciones; 5 estados (cambio rápido desde la tabla); filtros por estado y rango de fechas |
| **Seguimiento BDC** | Registro de contactos, resultado, próximo seguimiento, historial por cliente y lista de pendientes |
| **Reportes** | Tasas de confirmación, asistencia, cancelación y efectividad BDC; desempeño por asesor; exportación a **CSV** |
| **Extras** | Modo claro/oscuro, responsive, accesibilidad (skip-link, `<dialog>`, ARIA, foco visible), restablecer datos demo |

## Tecnologías

HTML5 semántico · CSS3 (variables, grid, flexbox) · JavaScript vanilla (módulos ES) · LocalStorage · [Chart.js](https://www.chartjs.org/) · [Lucide Icons](https://lucide.dev/)

## Estructura

```
apex-motors-crm/
├── index.html          # Estructura y carga de scripts
├── css/styles.css      # Variables, tema claro/oscuro, layout y componentes
├── js/
│   ├── app.js          # Punto de entrada: rutas, tema, menú móvil
│   ├── router.js       # Router por hash (#/clientes)
│   ├── storage.js      # ÚNICO archivo que toca LocalStorage (repositorios CRUD)
│   ├── services.js     # Reglas de negocio: búsqueda, filtros, cascada, indicadores
│   ├── components.js   # Modal/formulario con validación, confirmación, toasts
│   ├── utils.js        # Fechas, escape HTML, CSV, helpers
│   ├── constants.js    # Estados, asesores, servicios
│   ├── seed.js         # Datos ficticios de demostración
│   └── views/          # dashboard, clientes, citas, seguimiento, reportes
└── assets/logo.svg
```

**Capas:** `views → services → storage`. Las vistas nunca tocan LocalStorage; migrar a una API REST implica reescribir `storage.js`.

## Ejecutar localmente

Los módulos ES requieren un servidor (no funcionan con doble clic).

```bash
# Opción 1: VS Code → extensión "Live Server" → Open with Live Server
# Opción 2:
python -m http.server 8000     # y abre http://localhost:8000
```

## Publicar

- **GitHub Pages:** sube el repo → *Settings → Pages* → rama `main`, carpeta `/ (root)`.
- **Netlify:** *Add new site → Deploy manually* y arrastra la carpeta (o conecta el repo; sin build command, publish directory `.`).

## Para tu CV y LinkedIn

**ES:** *Apex Motors CRM (proyecto de portafolio)* — Aplicación web tipo CRM para un departamento BDC de posventa automotriz, con gestión de clientes, agenda de citas con flujo de estados, seguimiento de contactos y tablero de indicadores (asistencia, confirmación). Desarrollada con HTML5, CSS3 y JavaScript vanilla (módulos ES), arquitectura por capas con repositorio de datos desacoplado, persistencia en LocalStorage, gráficas con Chart.js, exportación CSV, modo claro/oscuro, diseño responsive y buenas prácticas de accesibilidad.

**EN:** *Apex Motors CRM (portfolio project)* — Web-based CRM for an automotive after-sales BDC department: customer management, appointment scheduling with a status workflow, contact follow-up and a KPI dashboard (attendance, confirmation). Built with HTML5, CSS3 and vanilla JavaScript (ES modules), layered architecture with a decoupled data repository, LocalStorage persistence, Chart.js charts, CSV export, light/dark mode, responsive design and accessibility best practices.

## Roadmap v2 (SQL + backend + API REST)

**Stack propuesto:** Node.js + Express, PostgreSQL, JWT para autenticación, validación con Zod, despliegue en Render/Railway. El frontend casi no cambia: se reescribe `storage.js` con `fetch`.

```sql
CREATE TABLE usuarios (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL, rol TEXT CHECK (rol IN ('admin','asesor','bdc')) NOT NULL);
CREATE TABLE clientes (id SERIAL PRIMARY KEY, nombre TEXT NOT NULL, telefono TEXT NOT NULL, email TEXT,
  marca TEXT, modelo TEXT, anio INT, km INT, ultimo_servicio DATE, creado_en TIMESTAMPTZ DEFAULT now());
CREATE TABLE citas (id SERIAL PRIMARY KEY, cliente_id INT REFERENCES clientes(id) ON DELETE CASCADE,
  asesor_id INT REFERENCES usuarios(id), fecha_hora TIMESTAMPTZ NOT NULL, servicio TEXT NOT NULL,
  estado TEXT CHECK (estado IN ('pendiente','confirmada','realizada','cancelada','no_asistio')) DEFAULT 'pendiente',
  observaciones TEXT);
CREATE TABLE seguimientos (id SERIAL PRIMARY KEY, cliente_id INT REFERENCES clientes(id) ON DELETE CASCADE,
  usuario_id INT REFERENCES usuarios(id), fecha TIMESTAMPTZ NOT NULL, canal TEXT, resultado TEXT,
  proximo_seguimiento DATE, notas TEXT);
CREATE INDEX idx_citas_fecha ON citas(fecha_hora); CREATE INDEX idx_citas_estado ON citas(estado);
```

| Método | Endpoint | Descripción |
|---|---|---|
| POST | `/api/auth/login` | Inicio de sesión (JWT) |
| GET/POST | `/api/clientes` | Listar (`?q=`) / crear |
| GET/PUT/DELETE | `/api/clientes/:id` | Detalle / editar / eliminar |
| GET/POST | `/api/citas` | Listar (`?estado=&desde=&hasta=`) / crear |
| PATCH | `/api/citas/:id/estado` | Cambiar estado |
| GET/POST | `/api/seguimientos` | Historial / registrar contacto |
| GET | `/api/reportes/kpis` | Indicadores calculados con SQL (`GROUP BY`) |
| GET | `/api/reportes/export?tipo=citas` | CSV |

Mejoras: roles y permisos, paginación, pruebas (Vitest/Supertest), recordatorios por WhatsApp/correo, Docker y CI con GitHub Actions.

---

<a id="english"></a>
# Apex Motors CRM (English)

> ⚠️ **Portfolio demo.** Apex Motors is a fictional dealership. All data is made up and stored only in your browser (LocalStorage). No real customer data or credentials.

A CRM for an automotive **after-sales BDC department**: customers, service appointments, contact follow-up and performance KPIs. Portfolio project by **Luístico** (Software Development Engineering).

## Features

- **Dashboard:** customer count, appointments by status, attendance %, Chart.js charts, upcoming appointments.
- **Customers:** create / edit / delete (cascading) / accent-insensitive search, with form validation.
- **Appointments:** customer, date/time, service, advisor, notes; 5 statuses; filters by status and date range.
- **BDC follow-up:** contact log, call outcome, next follow-up date, interaction history, pending list.
- **Reports:** confirmation, attendance, cancellation and BDC effectiveness rates; per-advisor performance; **CSV export**.
- **Extras:** light/dark mode, responsive layout, accessibility (skip link, native `<dialog>`, ARIA, visible focus), reset demo data.

## Tech stack

HTML5 · CSS3 · vanilla JavaScript (ES modules) · LocalStorage · Chart.js · Lucide Icons

## Architecture

`views → services → storage`. Views never touch LocalStorage; moving to a REST API only requires rewriting `storage.js`. See the folder tree above.

## Run locally

ES modules need an HTTP server: use VS Code **Live Server**, or `python -m http.server 8000` and open `http://localhost:8000`.

## Deploy

- **GitHub Pages:** push the repo → *Settings → Pages* → branch `main`, folder `/ (root)`.
- **Netlify:** drag & drop the folder (no build command, publish directory `.`).

## v2 roadmap

Node.js + Express, PostgreSQL, JWT auth, role-based access, REST API (see the schema and endpoints table above), pagination, automated tests, Docker and CI.
