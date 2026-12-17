'use client'

import { useEffect, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'
import { mensajeError } from '@/lib/errors'
import { obtenerProgresoCurso } from '@/lib/progress'

type Props = {
  courseId: string
}

type Enrollment = {
  id: string
  user_id: string
  course_id: string
  enrolled_at: string | null
  progress_percentage: number | null
  completed: boolean | null
  completed_at: string | null
}

export default function EnrollButton({ courseId }: Props) {
  const [loading, setLoading] = useState(false)
  const [checking, setChecking] = useState(true)
  const [enrolled, setEnrolled] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [progress, setProgress] = useState(0)

  const router = useRouter()
  const pathname = usePathname()

  useEffect(() => {
    async function checkEnrollment() {
      setChecking(true)
      setError('')

      try {
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser()

        if (userError) {
          throw userError
        }

        if (!user) {
          setEnrolled(false)
          return
        }

        const { data, error: enrollmentError } = await supabase
          .from('enrollments')
          .select(
            'id, user_id, course_id, enrolled_at, progress_percentage, completed, completed_at'
          )
          .eq('user_id', user.id)
          .eq('course_id', courseId)
          .maybeSingle()

        if (enrollmentError) {
          throw enrollmentError
        }

        if (data) {
          const courseProgress = await obtenerProgresoCurso(
            user.id,
            courseId,
            data.progress_percentage,
          )
          setEnrolled(true)
          setProgress(courseProgress.percentage)
        } else {
          setEnrolled(false)
          setProgress(0)
        }
      } catch (err) {
        console.error('No se pudo consultar la inscripción:', err)

        setError(
          mensajeError(err, 'No se pudo consultar la inscripción.')
        )
      } finally {
        setChecking(false)
      }
    }

    checkEnrollment()
  }, [courseId])

  async function enroll() {
    setLoading(true)
    setMessage('')
    setError('')

    try {
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser()

      if (userError) {
        throw userError
      }

      if (!user) {
        router.push(`/login?next=${encodeURIComponent(pathname || '/cursos')}`)
        return
      }

      const { data: profile, error: profileError } = await supabase.from('profiles').select('activo').eq('id', user.id).maybeSingle()
      if (profileError || !profile) throw new Error('No encontramos tu perfil. Contacta al administrador.')
      if (profile.activo === false) throw new Error('Tu cuenta está desactivada. Contacta al administrador.')

      const { data: existing, error: existingError } = await supabase
        .from('enrollments')
        .select('id')
        .eq('user_id', user.id)
        .eq('course_id', courseId)
        .maybeSingle()

      if (existingError) {
        throw existingError
      }

      if (existing) {
        setEnrolled(true)
        setMessage('Ya estás inscrito en este curso.')
        router.push(`/curso/${courseId}`)
        return
      }

      const { data, error: insertError } = await supabase
        .from('enrollments')
        .insert({
          user_id: user.id,
          course_id: courseId,
          progress_percentage: 0,
          completed: false,
          enrolled_at: new Date().toISOString(),
        })
        .select(
          'id, user_id, course_id, enrolled_at, progress_percentage, completed, completed_at'
        )
        .single()

      if (insertError) {
        if ((insertError as {code?:string}).code === '23505') {
          setEnrolled(true); setMessage('Ya estás inscrito en este curso.'); router.push(`/curso/${courseId}`); return
        }
        throw insertError
      }

      setEnrolled(true)
      setProgress(Number(data?.progress_percentage) || 0)
      setMessage('¡Te has inscrito correctamente!')

      setTimeout(() => {
        router.push(`/curso/${courseId}`)
        router.refresh()
      }, 700)
    } catch (err) {
      console.error('Error al inscribirse:', err)

      setError(
        mensajeError(err, 'No se pudo realizar la inscripción.')
      )
    } finally {
      setLoading(false)
    }
  }

  function continueCourse() {
    router.push(`/curso/${courseId}`)
  }

  if (checking) {
    return (
      <div className="mt-8">
        <button
          disabled
          className="bg-slate-400 text-white px-6 py-3 rounded font-bold"
        >
          Verificando inscripción...
        </button>
      </div>
    )
  }

  return (
    <div className="mt-8">
      {enrolled ? (
        <div>
          <button
            onClick={continueCourse}
            className="bg-[#0056d2] hover:bg-[#00419e] text-white px-6 py-3 rounded font-bold"
          >
            Continuar curso
          </button>

          <p className="text-slate-600 mt-3 text-sm">
            Progreso: {progress}%
          </p>
        </div>
      ) : (
        <button
          onClick={enroll}
          disabled={loading}
          className="bg-[#0056d2] hover:bg-[#00419e] text-white px-6 py-3 rounded font-bold disabled:opacity-50"
        >
          {loading ? 'Inscribiendo...' : 'Inscribirme al curso'}
        </button>
      )}

      {message && (
        <p role="status" className="text-green-700 font-semibold mt-3">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="text-red-700 text-sm mt-3">
          {error}
        </p>
      )}
    </div>
  )
}
