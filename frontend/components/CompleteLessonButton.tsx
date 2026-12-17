'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { mensajeError } from '@/lib/errors'

type Props = {
  lessonId: string
  courseId: string
}

export default function CompleteLessonButton({
  lessonId,
  courseId,
}: Props) {
  const [loading, setLoading] = useState(false)
  const [completed, setCompleted] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [message, setMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [canComplete, setCanComplete] = useState<boolean | null>(null)

  async function loadProgress() {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) { setCanComplete(false); return }
    const { data: enrollmentCheck } = await supabase.from('enrollments').select('id').eq('user_id',user.id).eq('course_id',courseId).maybeSingle()
    setCanComplete(Boolean(enrollmentCheck))

    const { data: current } = await supabase
      .from('lesson_progress')
      .select('completed')
      .eq('user_id', user.id)
      .eq('lesson_id', lessonId)
      .maybeSingle()

    setCompleted(!!current?.completed)

    const { data: modules, error: modulesError } = await supabase
      .from('modules')
      .select('id')
      .eq('course_id', courseId)

    if (modulesError) {
      console.error('Error cargando módulos:', modulesError)
      return
    }

    const moduleIds = modules?.map((m) => m.id) ?? []

    if (!moduleIds.length) {
      setProgress(0)
      return
    }

    const { data: lessons, error: lessonsError } = await supabase
      .from('lessons')
      .select('id')
      .in('module_id', moduleIds)
      .eq('published', true)

    if (lessonsError) {
      console.error('Error cargando lecciones:', lessonsError)
      return
    }

    const lessonIds = lessons?.map((l) => l.id) ?? []

    if (!lessonIds.length) {
      setProgress(0)
      return
    }

    const { data: completedLessons, error: progressError } =
      await supabase
        .from('lesson_progress')
        .select('lesson_id')
        .eq('user_id', user.id)
        .eq('completed', true)
        .in('lesson_id', lessonIds)

    if (progressError) {
      console.error(
        'Error cargando progreso:',
        progressError
      )
      return
    }

    const percentage = Math.round(
      ((completedLessons?.length ?? 0) /
        lessonIds.length) *
        100
    )

    setProgress(percentage)

    // El porcentaje oficial lo recalcula un trigger en Supabase a partir de
    // lesson_progress. El navegador nunca escribe progress_percentage.
    const { data: enrollment } = await supabase
      .from('enrollments')
      .select('progress_percentage')
      .eq('user_id', user.id)
      .eq('course_id', courseId)
      .maybeSingle()

    if (enrollment) {
      setProgress(Number(enrollment.progress_percentage) || 0)
    }
  }


  async function markCompleted() {
    setLoading(true)
    setMessage(''); setErrorMessage('')

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        throw new Error('Debes iniciar sesión.')
      }

      const { error } = await supabase
        .from('lesson_progress')
        .upsert(
          {
            user_id: user.id,
            lesson_id: lessonId,
            completed: true,
            completed_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: 'user_id,lesson_id',
          }
        )

      if (error) throw error

      await loadProgress()

      setCompleted(true)

      setMessage(
        'Lección completada correctamente.'
      )
    } catch (error) {
      console.error(error)

      setErrorMessage(
        mensajeError(error, 'No se pudo completar la lección.')
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProgress()
  }, [lessonId, courseId])

  if (canComplete === false) return <p className="mt-8 rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600">Vista previa: el progreso solo se guarda para alumnos inscritos.</p>
  return (
    <div className="mt-8">
      <button
        onClick={markCompleted}
        disabled={loading || completed}
        className="bg-blue-600 hover:bg-blue-500 text-white px-6 py-3 rounded-xl font-semibold disabled:opacity-50"
      >
        {loading
          ? 'Guardando...'
          : completed
            ? '✓ Lección completada'
            : 'Marcar como completada'}
      </button>

      {message && (
        <p role="status" className="font-semibold mt-3 text-green-600">
          {message}
        </p>
      )}

      {errorMessage && <p role="alert" className="font-semibold mt-3 text-red-600">{errorMessage}</p>}
      {progress !== null && (
        <p className="text-slate-500 mt-3">
          Progreso del curso: {progress}%
        </p>
      )}

  
    </div>
  )
}
