'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { mensajeError } from '@/lib/errors'
import { obtenerProgresoCurso } from '@/lib/progress'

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
  const [completedLessons, setCompletedLessons] = useState(0)
  const [totalLessons, setTotalLessons] = useState(0)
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

    const courseProgress = await obtenerProgresoCurso(user.id, courseId)
    setProgress(courseProgress.percentage)
    setCompletedLessons(courseProgress.completedLessons)
    setTotalLessons(courseProgress.totalLessons)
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

  if (canComplete === false) return <div className="mt-8 rounded border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600"><p>Vista previa: el progreso solo se guarda para alumnos inscritos.</p>{progress !== null && totalLessons > 0 && <p className="mt-2 font-semibold">Progreso del curso: {progress}% ({completedLessons} de {totalLessons} lecciones)</p>}</div>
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
          Progreso del curso: {progress}%{totalLessons > 0 ? ` (${completedLessons} de ${totalLessons} lecciones)` : ''}
        </p>
      )}

  
    </div>
  )
}
