import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import CompleteLessonButton from '@/components/CompleteLessonButton'

export const dynamic = 'force-dynamic'

export default async function LessonPage({
  params,
}: {
  params: Promise<{
    id: string
    lesson: string
  }>
}) {
  const { id, lesson } = await params
  const supabase = await createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect(`/login?next=/curso/${id}/leccion/${lesson}`)
  }

  const { data: leccion, error } = await supabase
    .from('lessons')
    .select(`
      id,
      title,
      description,
      duration_minutes,
      position,
      content,
      video_url,
      published,
      module_id,
      modules (
        id,
        title,
        position,
        courses (
          id,
          title,
          slug
        )
      )
    `)
    .eq('id', lesson)
    .eq('published', true)
    .single()

  if (error || !leccion) {
    notFound()
  }

  const modulo = Array.isArray(leccion.modules)
    ? leccion.modules[0]
    : leccion.modules

  const curso = modulo?.courses
    ? Array.isArray(modulo.courses)
      ? modulo.courses[0]
      : modulo.courses
    : null

  if (!curso || curso.id !== id) {
    notFound()
  }

  const [{ data: profile }, { data: enrollment }] = await Promise.all([
    supabase
      .from('profiles')
      .select('rol, activo')
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('enrollments')
      .select('id')
      .eq('user_id', user.id)
      .eq('course_id', curso.id)
      .maybeSingle(),
  ])

  const { data: courseOwner } = await supabase
    .from('courses')
    .select('instructor_id')
    .eq('id', curso.id)
    .maybeSingle()

  const canAccess =
    profile?.activo !== false &&
    (Boolean(enrollment) ||
      profile?.rol === 'admin' ||
      courseOwner?.instructor_id === user.id)

  if (!canAccess) {
    redirect(`/cursos/${curso.slug}?acceso=inscripcion`)
  }

  const { data: modulosCurso, error: modulosError } = await supabase
    .from('modules')
    .select('id, title, position')
    .eq('course_id', curso.id)
    .order('position', { ascending: true })

  if (modulosError) {
    console.error('Error cargando módulos del curso:', modulosError)
  }

  const modulos = modulosCurso ?? []
  const moduleIds = modulos.map((item) => item.id)

  const { data: leccionesCurso, error: leccionesError } = moduleIds.length
    ? await supabase
        .from('lessons')
        .select('id, title, module_id, position')
        .in('module_id', moduleIds)
        .eq('published', true)
    : { data: [], error: null }

  if (leccionesError) {
    console.error('Error cargando lecciones del curso:', leccionesError)
  }

  const lecciones = (leccionesCurso ?? []).sort((a, b) => {
    const moduloA = modulos.find((item) => item.id === a.module_id)
    const moduloB = modulos.find((item) => item.id === b.module_id)

    const posicionModuloA = moduloA?.position ?? 0
    const posicionModuloB = moduloB?.position ?? 0

    if (posicionModuloA !== posicionModuloB) {
      return posicionModuloA - posicionModuloB
    }

    return (a.position ?? 0) - (b.position ?? 0)
  })

  const indiceActual = lecciones.findIndex(
    (item) => item.id === leccion.id
  )

  const leccionAnterior =
    indiceActual > 0
      ? lecciones[indiceActual - 1]
      : null

  const leccionSiguiente =
    indiceActual >= 0 && indiceActual < lecciones.length - 1
      ? lecciones[indiceActual + 1]
      : null

  const videoUrl = leccion.video_url?.trim() ?? ''
  const youtubeId = videoUrl.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/)?.[1]
  const vimeoId = videoUrl.match(/vimeo\.com\/(\d+)/)?.[1]
  const embedUrl = youtubeId ? `https://www.youtube-nocookie.com/embed/${youtubeId}` : vimeoId ? `https://player.vimeo.com/video/${vimeoId}` : null

  return (

    <main className="mx-auto max-w-6xl px-4 py-10">
      <Link
        href={`/curso/${curso.id}`}
        className="text-blue-600 font-semibold"
      >
        ← Volver al curso
      </Link>

      <div className="mt-6">
        <p className="text-sm text-blue-600 font-semibold">
          {modulo.title}
        </p>

        <h1 className="mt-2 break-words text-4xl font-bold md:text-5xl">
          {leccion.title}
        </h1>

        {leccion.duration_minutes > 0 && (
          <p className="text-slate-500 mt-3">
            ⏱️ {leccion.duration_minutes} minutos
          </p>
        )}
      </div>

      <article className="card p-7 md:p-10 mt-8">
        {leccion.description && (
          <p className="text-lg text-slate-600 mb-8">
            {leccion.description}
          </p>
        )}

        {videoUrl && (
          <div className="mb-8 overflow-hidden rounded-xl bg-black">
            {embedUrl ? <iframe title={`Video: ${leccion.title}`} src={embedUrl} className="aspect-video w-full" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen /> : <video controls preload="metadata" className="aspect-video w-full" src={videoUrl} />}
          </div>
        )}

        <div className="prose max-w-none">
          {leccion.content ? (
            <div className="whitespace-pre-wrap break-words">
              {leccion.content}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-xl p-6">
              <h2 className="text-2xl font-bold">
                Contenido de la lección
              </h2>

              <p className="text-slate-600 mt-3">
                El contenido detallado de esta lección estará
                disponible próximamente.
              </p>
            </div>
          )}
        </div>
      </article>

      <nav aria-label="Temario del curso" className="card mt-8 p-6"><h2 className="text-xl font-bold">Temario</h2><ol className="mt-4 space-y-2">{lecciones.map((item,index)=><li key={item.id}><Link aria-current={item.id===leccion.id?'page':undefined} href={`/curso/${curso.id}/leccion/${item.id}`} className={`block rounded px-3 py-2 ${item.id===leccion.id?'bg-blue-50 font-bold text-[#0056d2]':'hover:bg-slate-50'}`}>{index+1}. {item.title}</Link></li>)}</ol></nav>
      <div className="flex flex-wrap justify-between items-center gap-4 mt-8">
        <Link
          href={`/curso/${curso.id}`}
          className="border border-slate-300 bg-white px-5 py-3 rounded-xl font-semibold"
        >
          ← Contenido del curso
        </Link>

        <CompleteLessonButton
          lessonId={leccion.id}
          courseId={curso.id}
        />
      </div>

      {(leccionAnterior || leccionSiguiente) && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
          {leccionAnterior ? (
            <Link
              href={`/curso/${curso.id}/leccion/${leccionAnterior.id}`}
              className="border border-slate-300 bg-white hover:bg-slate-50 px-5 py-4 rounded-xl font-semibold"
            >
              <span className="block text-xs text-slate-500 mb-1">
                Lección anterior
              </span>

              ← {leccionAnterior.title}
            </Link>
          ) : (
            <div />
          )}

          {leccionSiguiente ? (
            <Link
              href={`/curso/${curso.id}/leccion/${leccionSiguiente.id}`}
              className="border border-blue-600 bg-blue-600 text-white hover:opacity-90 px-5 py-4 rounded-xl font-semibold text-right"
            >
              <span className="block text-xs opacity-80 mb-1">
                Siguiente lección
              </span>

              {leccionSiguiente.title} →
            </Link>
          ) : (
            <div />
          )}
        </div>
      )}
    </main>
  )
}
