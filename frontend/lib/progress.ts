import { supabase } from '@/lib/supabase'

export type CourseProgress = {
  percentage: number
  completedLessons: number
  totalLessons: number
}

function porcentajeSeguro(value: unknown): number {
  const parsed = Number(value)
  if (!Number.isFinite(parsed)) return 0
  return Math.max(0, Math.min(100, Math.round(parsed)))
}

/**
 * Calcula el progreso visible desde lesson_progress.
 *
 * enrollments.progress_percentage sigue siendo el valor oficial cuando el
 * trigger de Supabase está instalado, pero las instalaciones anteriores
 * pueden tenerlo en 0 o desactualizado. Por eso la interfaz no debe
 * depender únicamente de esa columna: si hay lecciones publicadas, manda
 * el conteo real de lecciones completadas.
 */
export async function obtenerProgresoCursos(
  userId: string,
  courseIds: string[],
  fallback: Record<string, number | null | undefined> = {},
): Promise<Map<string, CourseProgress>> {
  const uniqueCourseIds = [...new Set(courseIds.filter(Boolean))]
  const result = new Map<string, CourseProgress>()

  for (const courseId of uniqueCourseIds) {
    result.set(courseId, {
      percentage: porcentajeSeguro(fallback[courseId]),
      completedLessons: 0,
      totalLessons: 0,
    })
  }

  if (!userId || uniqueCourseIds.length === 0) return result

  try {
    const { data: modules, error: modulesError } = await supabase
      .from('modules')
      .select('id, course_id')
      .in('course_id', uniqueCourseIds)

    if (modulesError) throw modulesError

    const moduleRows = modules ?? []
    const moduleIds = moduleRows.map((module) => module.id)
    if (moduleIds.length === 0) return result

    const { data: lessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('id, module_id')
      .in('module_id', moduleIds)
      .eq('published', true)

    if (lessonsError) throw lessonsError

    const lessonRows = lessons ?? []
    const lessonIds = lessonRows.map((lesson) => lesson.id)

    let completedLessonIds = new Set<string>()
    if (lessonIds.length > 0) {
      const { data: progressRows, error: progressError } = await supabase
        .from('lesson_progress')
        .select('lesson_id')
        .eq('user_id', userId)
        .eq('completed', true)
        .in('lesson_id', lessonIds)

      if (progressError) throw progressError
      completedLessonIds = new Set(
        (progressRows ?? []).map((row) => row.lesson_id),
      )
    }

    const courseByModule = new Map(
      moduleRows.map((module) => [module.id, module.course_id]),
    )

    for (const courseId of uniqueCourseIds) {
      const courseLessons = lessonRows.filter(
        (lesson) => courseByModule.get(lesson.module_id) === courseId,
      )
      const totalLessons = courseLessons.length
      const completedLessons = courseLessons.filter((lesson) =>
        completedLessonIds.has(lesson.id),
      ).length

      result.set(courseId, {
        percentage:
          totalLessons > 0
            ? Math.round((completedLessons / totalLessons) * 100)
            : porcentajeSeguro(fallback[courseId]),
        completedLessons,
        totalLessons,
      })
    }
  } catch (error) {
    // Si RLS o la red impiden leer el detalle, conserva el porcentaje de la
    // inscripción en lugar de romper toda la pantalla.
    console.error('No se pudo calcular el progreso por lecciones:', error)
  }

  return result
}

export async function obtenerProgresoCurso(
  userId: string,
  courseId: string,
  fallback?: number | null,
): Promise<CourseProgress> {
  const progress = await obtenerProgresoCursos(userId, [courseId], {
    [courseId]: fallback,
  })
  return (
    progress.get(courseId) ?? {
      percentage: porcentajeSeguro(fallback),
      completedLessons: 0,
      totalLessons: 0,
    }
  )
}
