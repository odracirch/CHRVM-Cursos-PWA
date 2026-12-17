'use client'

import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Certificate = {
  id: string
  user_id: string
  course_id: string
  folio: string
  issued_at: string | null
}

export default function Verify() {
  const params = useParams()
  const folio = String(params.folio)

  const [certificate, setCertificate] =
    useState<Certificate | null>(null)

  const [student, setStudent] =
    useState<string>('')

  const [course, setCourse] =
    useState<string>('')

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    async function verifyCertificate() {
      setLoading(true)

      const { data: rpcData, error: rpcError } = await supabase.rpc('verify_certificate', { p_folio: folio })
      if (!rpcError && rpcData?.length) {
        const row = rpcData[0]
        setCertificate({ id: row.folio, user_id: '', course_id: '', folio: row.folio, issued_at: row.issued_at })
        setStudent(row.student_name || 'Estudiante'); setCourse(row.course_title || 'Curso'); setLoading(false); return
      }
      const { data, error } = await supabase
        .from('certificates')
        .select(
          'id, user_id, course_id, folio, issued_at'
        )
        .eq('folio', folio)
        .maybeSingle()

      if (error) {
        console.error(
          'Error verificando constancia:',
          error
        )
        setLoadError(true); setCertificate(null); setLoading(false); return
      }
      if (!data) {
        setCertificate(null)
        setLoading(false)
        return
      }

      setCertificate(data)

      const [
        { data: profileData, error: profileError },
        { data: courseData, error: courseError },
      ] = await Promise.all([
        supabase
          .from('profiles')
          .select('nombre, apellidos')
          .eq('id', data.user_id)
          .maybeSingle(),

        supabase
          .from('courses')
          .select('title')
          .eq('id', data.course_id)
          .maybeSingle(),
      ])

      if (profileError || courseError || !profileData || !courseData) setLoadError(true)
      setStudent(
        [profileData?.nombre, profileData?.apellidos]
          .filter(Boolean)
          .join(' ') || 'Estudiante'
      )

      setCourse(
        courseData?.title ||
          'Curso'
      )

      setLoading(false)
    }

    verifyCertificate()
  }, [folio])

  if (loading) {
    return (
      <div className="max-w-xl mx-auto px-4 py-14">
        <div className="card p-8 text-center">
          <p className="text-slate-600">
            Verificando constancia...
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-xl mx-auto px-4 py-14">
      <div className="card p-8 text-center">

        {certificate ? (
          <>
            <div className="text-5xl">
              ✓
            </div>

            <h1 className="text-3xl font-black mt-3">
              Constancia válida
            </h1>

            <p className="mt-5">
              {student}
            </p>

            <p className="font-bold mt-2">
              {course}
            </p>

            <p className="text-sm text-slate-500 mt-4">
              Folio: {certificate.folio}
            </p>

            {certificate.issued_at && (
              <p className="text-sm text-slate-500 mt-2">
                Fecha de emisión:{' '}
                {new Date(
                  certificate.issued_at
                ).toLocaleDateString(
                  'es-MX'
                )}
              </p>
            )}
          </>
        ) : (
          <>
            <div className="text-5xl">
              ✕
            </div>

            <h1 className="text-2xl font-black mt-3">
              {loadError ? 'No se pudo verificar por ahora' : 'Constancia no encontrada'}
            </h1>

            <p className="text-slate-500 mt-2">
              {loadError ? 'Hubo un problema temporal. Intenta de nuevo en unos minutos.' : 'El folio no pudo verificarse.'}
            </p>
          </>
        )}

      </div>
    </div>
  )
}
