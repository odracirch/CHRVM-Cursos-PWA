# CHRVM Cursos — Informe de entrega, fase 1

Fecha: 16 de diciembre de 2026  
Alcance: versión 0.9.0 en rama segura `comercial-fase-1`, con Preview en Vercel.  
Producción (`main`) no fue modificada. El Preview comparte la base Supabase actual, por lo que no deben hacerse pruebas destructivas ahí. No se aplicó SQL nuevo al Supabase real.

## Resultado

La copia de trabajo vive en la rama `comercial-fase-1` del repositorio. El proyecto original en producción no fue modificado. La copia excluye `node_modules`, `.next`,
`tsconfig.tsbuildinfo` y secretos. La arquitectura se mantiene gratuita:
Next.js/React/TypeScript/Tailwind + Supabase + Vercel.

## Cambios realizados

### Experiencia y navegación

- Se eliminó el progreso ficticio de inicio (“40%”, “4 de 12 lecciones” y curso
  de ejemplo). Ahora invita a ver cursos inscritos o explorar el catálogo.
- Se agregó enlace visible **Cursos** en inicio y en la navegación general.
- “Continuar aprendiendo” lleva a `/mis-cursos`.
- `/mis-cursos` sin sesión redirige amablemente a
  `/login?next=/mis-cursos`; tras iniciar sesión se respeta ese destino interno.
- Se eliminó la ruta pública `/cursos/prueba`.
- Se eliminaron los `console.log` de depuración y mensajes internos tipo DEBUG.
- Se creó `frontend/lib/errors.ts` para mostrar errores en español y no exponer
  mensajes crudos de Supabase/Postgres en las pantallas revisadas.
- La verificación de constancia usa `nombre`/`apellidos`, no `full_name`.

### Seguridad y estructura

- La página de lección usa el cliente Supabase SSR con cookies, exige sesión y
  comprueba inscripción, instructor propietario o rol admin antes de mostrar
  contenido.
- Catálogo y detalle público usan cliente SSR; el detalle solo muestra cursos
  publicados y ya no expone errores internos ni el slug recibido.
- `CompleteLessonButton` ya no escribe `progress_percentage` desde el navegador;
  el porcentaje oficial lo recalcula un trigger desde `lesson_progress`.
- Se agregaron cabeceras básicas de seguridad en `next.config.ts`.
- `output: 'standalone'` corrige la compatibilidad con el Dockerfile.
- Dockerfile usa `npm ci`, build args solo para variables públicas y deja la
  llave secreta para tiempo de ejecución.
- `.env.example` documenta URL, llave publicable y
  `SUPABASE_SERVICE_ROLE_KEY` solo servidor, sin valores reales.
- Se retiraron `netlify.toml` y `FILES.txt`, que describían una arquitectura
  obsoleta distinta a Supabase/Vercel.

### Lint y tipos

- Se reemplazó `next lint` (incompatible) por ESLint flat config con
  `eslint-config-next` 16.3.3.
- Se agregaron scripts `lint` y `typecheck`.
- Se corrigieron `any`, variable `module`, orden de declaración y otros errores
  bloqueantes detectados.
- La regla nueva `react-hooks/set-state-in-effect` quedó como advertencia por el
  patrón heredado de carga de datos; debe migrarse por módulos en una fase
  posterior sin reescribir toda la aplicación de golpe.

### Supabase reproducible

Se creó `supabase/migrations/20261216000100_chrvm_initial_schema.sql` con:

- 13 tablas inferidas del código: `profiles`, `courses_category`, `courses`,
  `modules`, `lessons`, `enrollments`, `lesson_progress`, `evaluations`,
  `evaluation_questions`, `evaluation_options`, `evaluation_attempts`,
  `certificates` y `certificate_requests`.
- Relaciones, unicidad, checks de rol/estado/porcentajes/posiciones e índices.
- RLS por rol, propiedad e inscripción.
- Catálogo público y verificación pública de constancias con columnas limitadas
  para `anon` (sin correo en `profiles`).
- Preguntas/opciones solo para instructor propietario/admin; el estudiante usa
  RPC sin respuestas correctas.
- Intentos de evaluación sin inserción directa desde el navegador.
- Triggers de `updated_at`, creación de perfil al registrarse, protección de
  rol/estado/correo y recálculo de progreso.
- 4 RPC usadas por el frontend:
  `get_evaluation_questions`, `submit_evaluation`,
  `admin_update_user_role` y `admin_set_user_active`.
- `submit_evaluation` valida inscripción, publicación, respuestas completas y
  máximo de 3 intentos en la base de datos.
- `supabase/seed.sql` opcional con categorías de ejemplo, sin personas.
- `supabase/config.toml` básico para trabajo local con Supabase CLI.

### Documentación comercial

- `README.md` real de instalación Supabase/Vercel, primer administrador,
  variables, Termux/local, Docker, seguridad y limitaciones.
- `LICENCIA-COMERCIAL.md` como borrador de licencia no exclusiva para vender
  copias; requiere revisión legal antes de usarla.

## Pruebas ejecutadas

En `frontend/`:

```bash
npm ci --ignore-scripts
npx tsc --noEmit
npm run lint
NEXT_PUBLIC_SUPABASE_URL=https://example.supabase.co \
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_fake_for_build_only \
SUPABASE_SERVICE_ROLE_KEY=fake_service_role_for_build_only \
npm run build
```

Resultados:

- `npm ci --ignore-scripts`: correcto.
- TypeScript (`tsc --noEmit`): correcto.
- ESLint: **0 errores, 43 advertencias** heredadas (principalmente efectos de
  carga de datos, dependencias de hooks, `<img>` y tipos/variables sin uso).
- Build de producción Next.js 16.3.3: correcto, 30 páginas generadas en la
  fase estática y rutas dinámicas compiladas.
- Se verificó que existe `frontend/.next/standalone/server.js` tras el build;
  luego se limpiaron `.next`, `node_modules` y `tsconfig.tsbuildinfo` de la
  entrega.
- Escaneo básico de patrones de secretos en la copia: sin llaves reales,
  tokens de GitHub ni llaves privadas.

## Lo que no se probó

- No se aplicó el SQL a Supabase real ni a una base Postgres local, porque no
  había Postgres/Docker/Supabase CLI disponible en este entorno y la tarea
  prohibía subir o modificar servicios externos.
- No se probaron registro, confirmación de correo, login por rol, inscripción,
  lección, progreso, evaluación ni constancia contra una instalación limpia.
- No se probó Docker ejecutando la imagen; solo se corrigió `standalone` y se
  verificó el artefacto generado por Next.js.
- No se auditó todavía el Supabase actual de Ricardo.

## Riesgos y bloqueos reales

1. **SQL inferido, no auditado:** puede diferir del esquema real en tipos,
   columnas, políticas o funciones. No aplicar a producción sin respaldo y
   auditoría. En un proyecto existente, políticas antiguas permisivas podrían
   seguir activas junto a las nuevas.
2. **Instalación limpia pendiente:** la fase 1 deja el paquete listo para
   probarla, pero no debe venderse como “terminado” hasta completar el flujo
   real en un Supabase nuevo.
3. **Sin pagos ni DRM:** documentado; no se agregó en esta fase.
4. **Video por URL:** quien obtenga el enlace puede compartirlo.
5. **Verificación pública:** por diseño, nombre/curso/folio de constancias son
   verificables; el correo no se concede a `anon`. Debe confirmarse que esa
   exposición es aceptable para el comprador y su aviso de privacidad.
6. **Deuda de lint:** 43 advertencias no bloqueantes; conviene reducirlas por
   módulos, especialmente efectos y uso de `<img>`.
7. **Planes gratuitos:** límites, pausas y términos de Supabase/Vercel pueden
   cambiar; uso comercial formal puede requerir plan de pago o migración.

## Pasos exactos para publicar

### 1. GitHub privado

Crear un repositorio privado nuevo, por ejemplo `CHRVM-Cursos-Comercial`, y
subir esta carpeta. No reutilizar el repositorio público para la versión
comercial si se venderán copias.

Desde Termux, dentro de la carpeta del proyecto:

```bash
git init
git add .
git commit -m "CHRVM Cursos comercial fase 1"
git branch -M main
git remote add origin https://github.com/TU-USUARIO/CHRVM-Cursos-Comercial.git
git push -u origin main
```

Sustituir `TU-USUARIO` por la cuenta real. No subir `.env.local`.

### 2. Supabase nuevo de prueba

1. Crear proyecto Supabase nuevo.
2. Ejecutar en SQL Editor la migración completa.
3. Opcionalmente ejecutar `supabase/seed.sql`.
4. Configurar Authentication → URL Configuration con el dominio de Vercel y
   `/auth/callback`.
5. Copiar URL, llave publicable y llave `service_role` solo a Vercel.
6. Registrarse, confirmar correo y promover el primer admin con el SQL del
   README.
7. Probar los tres roles y el flujo completo antes de usar datos reales.

Para el Supabase actual de Ricardo: primero respaldo + auditoría; no ejecutar
la migración de instalación nueva sin reconciliar diferencias.

### 3. Vercel

1. Importar el repositorio privado.
2. Root Directory: `frontend`.
3. Agregar `NEXT_PUBLIC_SUPABASE_URL`,
   `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `SUPABASE_SERVICE_ROLE_KEY`.
4. Desplegar.
5. Volver a Supabase y fijar Site URL/Redirect URL con el dominio final.
6. Repetir la prueba completa en el dominio desplegado.

## Siguiente fase recomendada

1. Instalación limpia real y corrección de cualquier diferencia SQL.
2. Auditoría del Supabase actual y migración de reconciliación si se reutiliza.
3. Demo con datos ficticios y capturas para anuncio.
4. Reducir advertencias de lint y duplicación admin/instructor.
5. Decidir pagos (Mercado Pago/Stripe) y estrategia de video antes de prometer
   una academia lista para vender cursos.


## Revisión integral 0.9.0

Ver `CHANGELOG.md`. La revisión corrigió errores de estudiante, instructor, admin, SQL de instalación nueva, PWA, Docker y documentación. Sigue pendiente la auditoría del Supabase real y la prueba de instalación limpia antes de venderlo como terminado.
