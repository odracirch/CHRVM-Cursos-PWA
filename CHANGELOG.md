# Cambios CHRVM Cursos

## 0.9.1 — progreso visible (16 de diciembre de 2026)

- El progreso de dashboard, Mis cursos, curso, lección, detalle y evaluación se calcula desde `lesson_progress`, sin depender de que `enrollments.progress_percentage` ya esté recalculado por un trigger en Supabase.
- La página del curso muestra barra de progreso y conteo de lecciones completadas.

## 0.9.0 — revisión integral (16 de diciembre de 2026)

- Interfaz clara estilo Coursera conservando funciones; encabezado según sesión/rol.
- Sesión SSR con cookies y proxy de refresco para lecciones protegidas.
- Correcciones de dashboard, acceso a curso/lección, evaluación, intentos, progreso, perfil y constancias.
- Propiedad de cursos reforzada en panel instructor; admin puede operar el panel.
- Validación de slugs y URLs, confirmaciones en acciones sensibles y estados de error/carga/404/offline.
- SQL de instalación nueva: RPC de preguntas compatible, emisión y verificación segura de constancias, permisos solo sobre tablas CHRVM, progreso recalculado al cambiar lecciones y límite de intentos atómico.
- Docker sin `.env` en contexto, usuario no root y healthcheck; Node 22; CI y comprobación estática.

### Pendiente antes de vender como terminado

- Auditar el Supabase real y reconciliar el SQL; no aplicar la migración nueva a producción sin respaldo.
- Probar instalación limpia completa con estudiante, instructor y admin.
- Pagos y protección avanzada de video/DRM no están incluidos.
