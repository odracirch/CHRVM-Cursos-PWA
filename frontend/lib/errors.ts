const MENSAJES: Array<[RegExp, string]> = [
  [/auth session missing|session.*missing|jwt.*expired|invalid.*token/i, 'Tu sesión venció. Inicia sesión nuevamente.'],
  [/invalid login credentials/i, 'El correo o la contraseña no son correctos.'],
  [/email not confirmed/i, 'Confirma tu correo electrónico antes de iniciar sesión.'],
  [/user already registered|already.*registered/i, 'Ya existe una cuenta con ese correo electrónico.'],
  [/password.*at least|password.*short|weak password/i, 'La contraseña no cumple los requisitos mínimos.'],
  [/duplicate key|unique constraint|already exists/i, 'Ese registro ya existe. Revisa los datos e inténtalo de nuevo.'],
  [/foreign key|violates.*constraint/i, 'No se pudo guardar porque hay datos relacionados o incompletos.'],
  [/row-level security|permission denied|not authorized|unauthorized/i, 'No tienes permiso para realizar esta acción.'],
  [/failed to fetch|network|fetch failed/i, 'No se pudo conectar con el servicio. Revisa tu conexión e inténtalo de nuevo.'],
  [/rate limit|too many requests/i, 'Hubo demasiados intentos. Espera un momento e inténtalo de nuevo.'],
]

function textoError(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'message' in error) {
    const message = (error as { message?: unknown }).message
    return typeof message === 'string' ? message : ''
  }
  return ''
}

/** Devuelve un mensaje seguro y en español; nunca expone el error crudo de Supabase/Postgres. */
export function mensajeError(
  error: unknown,
  fallback = 'Ocurrió un error. Inténtalo de nuevo.',
): string {
  const raw = textoError(error).trim()
  for (const [pattern, message] of MENSAJES) {
    if (pattern.test(raw)) return message
  }
  // Conserva mensajes propios ya redactados en español.
  if (/[áéíóúñ¿¡]/i.test(raw) || /^(no |debes |el |la |los |las |este |esta |tu |ya |has |error al |ocurrió)/i.test(raw)) {
    return raw
  }
  return fallback
}
