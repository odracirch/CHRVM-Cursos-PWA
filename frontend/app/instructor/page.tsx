'use client'

import Link from 'next/link'
import AuthGuard from '@/components/AuthGuard'
import { supabase } from '@/lib/supabase'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

type Course = {
  id: string
  title: string
  published: boolean | null
}

export default function Page() {
  const router = useRouter()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  useEffect(() => {
    async function loadCourses() {
      const {
        data: { user },
      } = await supabase.auth.getUser()

      if (!user) {
        setLoading(false)
        return
      }

      const { data: profile } = await supabase.from('profiles').select('rol').eq('id',user.id).maybeSingle()
      let query = supabase.from('courses').select('id, title, published').order('title',{ascending:true})
      if (profile?.rol !== 'admin') query = query.eq('instructor_id', user.id)
      const { data, error } = await query
      if (error) setError('No se pudieron cargar tus cursos. Intenta de nuevo.')

      setCourses(data ?? [])
      setLoading(false)
    }

    loadCourses()
  }, [])

  return (
    <AuthGuard roles={['instructor', 'admin']}>
      <main className="max-w-6xl mx-auto px-4 py-10">
        <div>
          <h1 className="text-3xl font-black">
            Panel de instructor
          </h1>

          <p className="text-slate-600 mt-2">
            Gestiona tus cursos, módulos, lecciones, evaluaciones y alumnos.
          </p>
        </div>
        <div className="mt-5">
          <button
            type="button"
            onClick={logout}
            className="border border-red-200 text-red-600 rounded-lg px-4 py-2 text-sm font-semibold hover:bg-red-50 transition"
          >
            Cerrar sesión
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mt-8">
          <Link
            href="/instructor/cursos"
            className="card p-6 hover:border-blue-300 transition"
          >
            <h2 className="text-xl font-bold">📚 Mis cursos</h2>
            <p className="text-slate-500 mt-2">
              Consulta y administra tus cursos.
            </p>

            <p className="text-blue-600 font-bold mt-4">
              {loading ? '...' : `${courses.length} curso(s)`}
            </p>
          </Link>

          <Link
            href="/instructor/cursos/nuevo"
            className="card p-6 hover:border-blue-300 transition"
          >
            <h2 className="text-xl font-bold">➕ Nuevo curso</h2>
            <p className="text-slate-500 mt-2">
              Crea un nuevo curso.
            </p>
          </Link>

          <Link
            href="/instructor/certificados"
            className="card p-6 hover:border-blue-300 transition"
          >
            <h2 className="text-xl font-bold">📜 Solicitudes de constancias</h2>
            <p className="text-slate-500 mt-2">
              Revisa y gestiona las solicitudes de tus alumnos.
            </p>
          </Link>
        </div>

        <section className="mt-10">
          <h2 className="text-2xl font-black">
            Mis cursos
          </h2>

          {loading ? (
            <div className="card p-6 mt-4">
              <p className="text-slate-500">
                Cargando...
              </p>
            </div>
          ) : error ? (<div role="alert" className="card mt-4 border-red-200 bg-red-50 p-6 text-red-700">{error}</div>) : courses.length === 0 ? (
            <div className="card p-6 mt-4">
              <p className="text-slate-500">
                No tienes cursos asignados.
              </p>
            </div>
          ) : (
            <div className="space-y-3 mt-4">
              {courses.map((course) => (
                <Link
                  key={course.id}
                  href={`/instructor/cursos/${course.id}`}
                  className="card p-5 flex items-center justify-between gap-4 hover:border-blue-300 transition"
                >
                  <div>
                    <h3 className="font-bold">
                      {course.title}
                    </h3>

                    <p className="text-sm text-slate-500 mt-1">
                      {course.published ? 'Publicado' : 'Borrador'}
                    </p>
                  </div>

                  <span className="text-blue-600 font-semibold">
                    Administrar →
                  </span>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </AuthGuard>
  )
}
