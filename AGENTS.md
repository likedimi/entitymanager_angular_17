# AGENTS.md — EntityManager (Vex/Likedimi)

> Este archivo está pensado para ser leído por agentes de código AI. Describe la arquitectura, convenciones y comandos esenciales del proyecto.

---

## 1. Resumen del proyecto

**EntityManager** es una aplicación de gestión integral para centros educativos y entidades sociales. Combina un **frontend en Angular 17** (basado en la plantilla Vex) con una **API REST en PHP (Slim Framework 3)** y un **servicio de fondo en C# (.NET Worker Service)** para tareas programadas (notificaciones).

Los módulos principales cubren:
- **Educación**: alumnos, tutores, profesores, matrículas, pre-matrículas, clases, asistencias, evaluaciones, calificaciones.
- **Socios**: gestión de socios, cuotas, pagos.
- **Asegurados**: gestión de asegurados, renovaciones, seguros.
- **Contabilidad**: ingresos, gastos, previsiones, históricos.
- **Comunicaciones**: WhatsApp, correo electrónico, push notifications y comunicados masivos.
- **Seguridad**: autenticación con 2FA (TOTP), reCAPTCHA v3, control de permisos por módulo/acción y rate-limiting en login.

---

## 2. Stack tecnológico

### Frontend
- **Angular 17+** con componentes standalone (sin `NgModule`).
- **TypeScript ~5.2**, target `ES2022`, módulo `es2020`.
- **Angular Material 17** + **TailwindCSS 3** + SCSS.
- **RxJS 7** para programación reactiva.
- **ngx-translate** para internacionalización (idioma por defecto: `es`).
- **IndexedDB** (vía servicio propio) para almacenamiento offline de sesión, permisos e idioma.
- **Service Worker** propio (`service-worker.js`) para notificaciones push web.
- **Impresión térmica** (`ng-thermal-print`), **editor WYSIWYG** (`ngx-quill`), **calendario** (`angular-calendar`), **gráficos** (`apexcharts`).

### Backend API
- **PHP** con **Slim Framework 3** (micro-framework REST).
- **SQL Server** vía PDO (`sqlsrv`).
- **Composer** para dependencias (`slim/slim`, `league/oauth2-google`, `green-api/whatsapp-api-client-php`, `spomky-labs/otphp`, `endroid/qr-code`, `minishlink/web-push`, `phpmailer/phpmailer`).
- **Middleware personalizado** para autenticación y autorización.
- **Rate Limiter** propio contra fuerza bruta en login.

### Servicio en segundo plano
- **C# .NET** Worker Service (`EM_Crontab/`), configurado para ejecutarse como **Windows Service**.
- Consume la API REST usando `X-Public-Token` para disparar envíos de WhatsApp, email y push notifications programados.

### Base de datos
- **Microsoft SQL Server**.
- Scripts de migración en `sql/migrations/`.
- Archivo de referencia: `sql/database.sql`.

---

## 3. Estructura de carpetas

```
├── src/                          # Frontend Angular
│   ├── app/
│   │   ├── app.component.ts      # Raíz standalone
│   │   ├── app.config.ts         # Proveedores globales (bootstrap)
│   │   ├── app.routes.ts         # Rutas lazy-loaded con permissionGuard
│   │   ├── core/                 # Proveedores de Vex (icons, luxon, navigation, bidi, pipes)
│   │   ├── dbinterfaces/         # Interfaces TypeScript de entidades
│   │   ├── guards/               # Guards de navegación (permissionGuard)
│   │   ├── layouts/              # Componentes de página y layouts
│   │   │   ├── components/       # Cada carpeta = un componente standalone
│   │   │   ├── layout/           # Layout principal con sidenav/toolbar
│   │   │   └── reusables/        # Componentes reutilizables de UI
│   │   ├── pipes/                # Pipes personalizados
│   │   └── services/
│   │       ├── api/              # Servicios HTTP por entidad (Persona, Alumno, etc.)
│   │       └── other/            # Servicios transversales (config, auth, interceptores, IndexedDB, permisos, spinner)
│   ├── @vex/                     # Framework UI Vex (themes, estilos, utilidades, componentes genéricos)
│   ├── assets/
│   │   ├── config/angular-config.json   # URLs de API, tokens, rutas de recursos (se reemplaza {subdomain})
│   │   ├── i18n/                 # Ficheros de traducción JSON
│   │   └── img/                  # Logos, avatares, iconos
│   └── styles.scss               # Estilos globales + imports de Vex
│
├── api/v1/                       # Backend PHP
│   ├── public/index.php          # Punto de entrada (bootstrap Slim + CORS + rutas)
│   ├── src/
│   │   ├── config/               # db.php, global.php, middleware.php, rate_limiter.php, http_response.php
│   │   └── rutas/                # Un fichero por entidad (alumno.php, authentication.php, etc.)
│   └── vendor/                   # Dependencias Composer
│
├── EM_Crontab/                   # Servicio C# de notificaciones programadas
│   └── EM_Crontab/
│       ├── Program.cs
│       ├── appsettings.json      # BaseUrl, ApiSuffix, PublicToken, Subdomains, Timers
│       └── EM_Crontab.csproj
│
├── sql/                          # Scripts SQL
│   ├── migrations/               # Migraciones con fecha (YYYY_MM_nombre.sql)
│   └── database.sql
│
├── angular.json                  # Config de Angular CLI
├── tailwind.config.ts            # Config de Tailwind + temas Vex
├── tsconfig.json                 # TypeScript base
├── package.json
├── karma.conf.js                 # Tests unitarios (Karma + Jasmine)
└── service-worker.js             # Service Worker manual para push notifications
```

---

## 4. Comandos de build y desarrollo

> Requiere **Node.js 16** (ver `.nvmrc`).

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (con 8 GB de memoria asignada)
npm start
# Equivalente a: node --max-old-space-size=8192 ./node_modules/@angular/cli/bin/ng serve

# Build de producción (output en dist/vex)
npm run build

# Tests unitarios (Karma + Jasmine, navegador Chrome)
npm test

# Linter Angular
npm run lint
```

### API PHP
No hay un comando de build. La API se sirve apuntando el document root de Apache/Nginx a `api/v1/public/`.

### Servicio C#
```bash
cd EM_Crontab/EM_Crontab
dotnet build
dotnet run   # o instalar como Windows Service
```

---

## 5. Convenciones de código

### TypeScript / Angular
- **Componentes standalone**: no usar `NgModule`. Cada componente define sus propios `imports`.
- **Lazy loading**: todas las rutas principales usan `loadComponent`.
- **Servicios**: la mayoría no usan `providedIn: 'root'`; se declaran en `app.config.ts` o en el `providers` del componente.
- **HTTP**: casi todas las peticiones a la API usan `POST` con `body` JSON (incluso las que parecen lecturas), salvo excepciones.
- **URL de API**: se obtienen desde `ConfigService`, que lee `assets/config/angular-config.json` y reemplaza el placeholder `{subdomain}` dinámicamente según el hostname.
- **Autenticación HTTP**: el interceptor añade el header `Authorization: Bearer <id_persona> <token>`.
- **Comentarios**: en español. Se usan bloques JSDoc en servicios.
- **Idioma por defecto**: español (`es`). Fechas: `DD/MM/YYYY`. Locale de Material: `es-ES`.

### PHP
- Un fichero por entidad en `api/v1/src/rutas/`.
- Respuestas JSON estandarizadas a través de `HttpResponse` (`api/v1/src/config/http_response.php`).
- Acceso a BD vía clase `db` (`api/v1/src/config/db.php`) usando PDO + SQL Server.
- El middleware inyecta `id_persona`, `is_public_access` y `access_type` en el request.

### Prettier / EditorConfig
- `.prettierrc`:
  - `singleQuote: true` en TS/JS; `singleQuote: false` en CSS/SCSS/HTML.
  - `trailingComma: none`
  - `bracketSameLine: true`
- `.editorconfig`: UTF-8, indentación con 2 espacios, `insert_final_newline = true`.

---

## 6. Arquitectura de autenticación y seguridad

1. **Login**:
   - El usuario envía email + contraseña + reCAPTCHA.
   - Si tiene 2FA activado, se devuelve un flag; el frontend solicita el código TOTP.
   - Si es válido, el backend genera `access_token` y lo guarda en la tabla `persona`.
   - El frontend almacena `token` en `localStorage`.

2. **Peticiones autenticadas**:
   - Header: `Authorization: Bearer <id_persona> <token>`.
   - El middleware valida que el token coincida con el de la BD.

3. **Endpoints públicos / cron**:
   - Requieren header `X-Public-Token` con un token estático (definido en `middleware.php` y en `angular-config.json`).
   - Usados por pre-matrícula pública y por el servicio C# de notificaciones.

4. **Permisos**:
   - `PermissionService` carga permisos al iniciar la app (vía `APP_INITIALIZER`).
   - `permissionGuard` protege rutas verificando `module` + `action` en los datos de la ruta.
   - Módulos clave: `e` (educación), `s` (socios), `a` (asegurados), `i` (contabilidad).

5. **Rate Limiting**:
   - Tabla `login_attempts`. Bloqueo temporal por IP y por cuenta tras múltiples intentos fallidos.

---

## 7. Testing

- **Unit tests**: Karma + Jasmine + Chrome (headless/no headless según configuración).
- Configuración en `karma.conf.js`.
- No hay tests E2E configurados actualmente (`e2e` script apunta a un builder no presente).
- **Recomendación**: al añadir tests, seguir la estructura de `*.spec.ts` junto al fichero que prueban.

---

## 8. Despliegue y entornos

- **Multi-tenancy por subdominio**: la aplicación detecta el subdominio de la URL (ej. `https://mi-centro.likedimi.com`) y reemplaza `{subdomain}` en las URLs de la API y de recursos.
- Si no hay subdominio, usa `devvex` como fallback.
- El frontend se compila una sola vez y se despliega estáticamente; la variación por cliente se resuelve en runtime mediante `angular-config.json`.
- Los archivos de imagen, DNI, contratos, etc. se almacenan fuera del proyecto (en `resources/{subdomain}/`) y se sirven por URL absoluta.

---

## 9. Notas importantes para desarrolladores

- **No modificar `vendor/` ni `node_modules/` directamente**.
- Al crear un nuevo componente de página, añadir la ruta en `src/app/app.routes.ts` con `loadComponent` y, si requiere permisos, los metadatos `data: { componentName, module, action }`.
- Al crear un nuevo endpoint en la API:
  1. Añadir la ruta en el fichero PHP correspondiente dentro de `api/v1/src/rutas/`.
  2. Registrar el `require_once` en `api/v1/public/index.php`.
  3. Si requiere acceso público o cron, incluirlo en las listas del `Middleware` (`api/v1/src/config/middleware.php`).
  4. Crear el servicio Angular correspondiente en `src/app/services/api/` (o extender `PersonaService` si es una especialización de persona).
- **Service Worker**: es un fichero manual (`service-worker.js`), no generado por Angular CLI. Escucha eventos `push` y `notificationclick`. Debe copiarse a la raíz del build (ya configurado en `angular.json` assets).
- **Tailwind**: los temas se configuran en `tailwind.config.ts`. Los colores de Angular Material se generan dinámicamente desde esa configuración.
