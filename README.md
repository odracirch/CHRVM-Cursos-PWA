# CHRVM Cursos — versión comercial (fase 1)

Plataforma LMS para una academia en línea, construida con herramientas gratuitas:

- **Frontend:** Next.js, React, TypeScript y Tailwind CSS (`frontend/`)
- **Autenticación y base de datos:** Supabase Auth + Postgres con RLS
- **Despliegue:** Vercel
- **PWA:** manifest y service worker básico

Incluye catálogo público, registro e inicio de sesión, paneles de estudiante,
instructor y administrador, cursos/módulos/lecciones, inscripciones, progreso,
evaluaciones con RPC en servidor y constancias verificables por folio.

> **Estado:** paquete comercial en preparación. Antes de venderlo o abrirlo a
> alumnos reales hay que probar una instalación limpia completa y contrastar el
> SQL con la auditoría del Supabase existente. Ver `INFORME-ENTREGA.md`.

## Limitaciones conocidas de esta fase

- No incluye pasarela de pagos, precios, cupones ni suscripciones.
- El video se reproduce desde `video_url`; no incluye subida/transcodificación,
  URLs firmadas ni DRM. Un enlace de video compartido puede redistribuirse.
- La PWA no garantiza cursos ni progreso sin conexión.
- No incluye cursos, alumnos, cuentas, contraseñas ni llaves de ningún cliente.
- Los planes gratuitos de Supabase/Vercel tienen límites y condiciones propios;
  Supabase Free puede pausar proyectos con poca actividad.

## Estructura

```text
.
├── frontend/                 # Aplicación Next.js (raíz para Vercel)
│   ├── app/                  # Rutas estudiante/instructor/admin
│   ├── components/
│   ├── lib/                  # Clientes Supabase y mensajes de error
│   └── public/               # Manifest, icono y service worker
├── supabase/
│   ├── config.toml
│   ├── migrations/           # Esquema, RLS, triggers y RPC reproducibles
│   └── seed.sql              # Categorías de ejemplo opcionales
├── .env.example              # Plantilla sin secretos
├── LICENCIA-COMERCIAL.md     # Borrador de licencia no exclusiva
└── INFORME-ENTREGA.md        # Cambios, pruebas, riesgos y pasos de despliegue
```

## Instalación en un Supabase nuevo

1. Crea un proyecto nuevo en Supabase.
2. En **SQL Editor**, ejecuta completo:
   `supabase/migrations/20261216000100_chrvm_initial_schema.sql`
3. Opcional: ejecuta `supabase/seed.sql` para categorías de ejemplo.
4. En **Authentication → URL Configuration** configura:
   - Site URL: tu dominio de Vercel, por ejemplo `https://tu-sitio.vercel.app`
   - Redirect URLs: `https://tu-sitio.vercel.app/auth/callback` y `https://tu-sitio.vercel.app/restablecer-password`
   - Para desarrollo local agrega también `http://localhost:3000/auth/callback` y `http://localhost:3000/restablecer-password`.
   - Usa un Supabase separado para Preview/pruebas; nunca reutilices las variables de producción en Preview si no quieres compartir datos.
5. En **Project Settings → API** copia la URL del proyecto, la llave
   publicable/anon y, solo para el servidor, la llave `service_role`.

### Primer administrador

1. Regístrate desde la aplicación con el correo que será administrador.
2. Confirma el correo si Supabase lo solicita.
3. En SQL Editor, sustituye el correo de ejemplo por el tuyo y ejecuta una vez:

```sql
update public.profiles
set rol = 'admin', activo = true
where email = 'admin@ejemplo.com';
```

No compartas contraseñas ni la llave `service_role` por chat, correo o GitHub.

### Proyecto Supabase ya existente

No apliques la migración a ciegas. Primero respalda y audita tablas, columnas,
políticas RLS, funciones RPC, triggers, constraints, permisos y buckets.
La migración está inferida del frontend y pensada para instalación nueva; en un
proyecto existente puede requerir una migración de reconciliación.

## Variables de entorno

Copia `.env.example` como `frontend/.env.local` para desarrollo local:

```bash
cp .env.example frontend/.env.local
```

Completa:

```env
NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=TU_LLAVE_PUBLICABLE
SUPABASE_SERVICE_ROLE_KEY=TU_LLAVE_SECRETA_SOLO_SERVIDOR
```

La llave publicable puede estar en el navegador; la seguridad depende de RLS.
`SUPABASE_SERVICE_ROLE_KEY` solo debe existir en el servidor/Vercel.

## Desarrollo local o Termux

Requiere Node.js 22 LTS o superior.

```bash
cd frontend
npm ci --ignore-scripts
npm run dev
```

Comprobaciones:

```bash
npm run typecheck
npm run lint
npm run build
```

## Despliegue en Vercel

1. Sube este proyecto a un repositorio **privado** de GitHub.
2. En Vercel importa el repositorio.
3. Configura **Root Directory** como `frontend`.
4. Framework: Next.js. Build command: `npm run build`.
5. Agrega las tres variables de entorno anteriores en Production y, si las
   necesitas, en Preview/Development con un Supabase separado de pruebas.
6. Despliega y actualiza en Supabase la Site URL y Redirect URL con el dominio
   final de Vercel.
7. Prueba registro, confirmación de correo, login por rol, catálogo,
   inscripción, lección, progreso, evaluación y constancia.

## Docker (opcional)

La imagen usa salida `standalone` de Next.js. Las variables públicas se
incrustan durante el build; la llave secreta se pasa solo al ejecutar:

```bash
cd frontend
docker build \
  --build-arg NEXT_PUBLIC_SUPABASE_URL=https://TU-PROYECTO.supabase.co \
  --build-arg NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=TU_LLAVE_PUBLICABLE \
  -t chrvm-cursos .
docker run --rm -p 3000:3000 \
  -e SUPABASE_SERVICE_ROLE_KEY=TU_LLAVE_SECRETA_SOLO_SERVIDOR \
  chrvm-cursos
```

## Seguridad

- RLS limita cursos, módulos y lecciones por inscripción, instructor o admin.
- Las preguntas se entregan por RPC sin marcar respuestas correctas.
- `submit_evaluation` califica en la base de datos y limita a 3 intentos.
- El progreso oficial lo recalcula un trigger desde `lesson_progress`.
- La ruta administrativa de eliminación valida sesión y rol admin en servidor.
- Aun así, la seguridad final depende de aplicar y auditar el SQL real.

## Licencia

Consulta `LICENCIA-COMERCIAL.md`. Es un borrador para venta de copias no
exclusivas y no sustituye asesoría legal.
