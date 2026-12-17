import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase-server'
import EnrollButton from '@/components/EnrollButton'

export const dynamic = 'force-dynamic'

export default async function CursoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const supabase = await createSupabaseServerClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: curso, error } = await supabase
    .from('courses')
    .select('id, title, slug, description, image_url, published, category_id')
    .eq('slug', slug)
    .eq('published', true)
    .maybeSingle()

  if (error || !curso) {
    return (
      <main className="chrvm-shell py-16">
        <section className="mx-auto max-w-2xl rounded-xl border border-slate-200 p-8 text-center shadow-sm sm:p-12">
          <p className="chrvm-eyebrow">CHRVM Cursos</p>
          <h1 className="mt-3 text-3xl font-bold">{error ? 'No se pudo cargar el curso' : 'Curso no encontrado'}</h1>
          <p className="mt-3 text-slate-600">Vuelve al catálogo para seguir explorando.</p>
          <Link href="/cursos" className="chrvm-primary mt-7">Volver a cursos</Link>
        </section>
      </main>
    )
  }

  let categoria = null
  if (curso.category_id) {
    const { data } = await supabase.from('courses_category').select('id, name, slug').eq('id', curso.category_id).maybeSingle()
    categoria = data
  }

  const { data: evaluacion } = await supabase.from('evaluations').select('id').eq('course_id',curso.id).eq('published',true).limit(1).maybeSingle()
  let enrolled = false
  if (user) {
    const { data: enrollment } = await supabase.from('enrollments').select('id').eq('user_id', user.id).eq('course_id', curso.id).maybeSingle()
    enrolled = Boolean(enrollment)
  }

  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-[#f5f7fa]">
        <div className="chrvm-shell grid gap-10 py-10 sm:py-14 lg:grid-cols-[1.35fr_.65fr]">
          <div>
            <p className="text-sm font-semibold text-slate-600">
              <Link href="/cursos" className="text-[#0056d2] hover:underline">Explorar</Link>
              <span className="mx-2">›</span>{categoria?.name ?? 'Curso'}
            </p>
            <h1 className="mt-5 max-w-4xl text-4xl font-bold leading-tight tracking-tight sm:text-5xl">{curso.title}</h1>
            <p className="mt-5 max-w-3xl whitespace-pre-line text-lg leading-relaxed text-slate-600">{curso.description}</p>
            <div className="mt-7 flex flex-wrap gap-3 text-sm font-semibold text-slate-700">
              <span className="rounded-full bg-white px-4 py-2 shadow-sm">En línea</span>
              <span className="rounded-full bg-white px-4 py-2 shadow-sm">A tu ritmo</span>
              {evaluacion && <span className="rounded-full bg-white px-4 py-2 shadow-sm">Evaluación final</span>}
              {evaluacion && <span className="rounded-full bg-white px-4 py-2 shadow-sm">Constancia verificable</span>}
            </div>
          </div>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="h-52 bg-gradient-to-br from-[#0056d2] to-[#0b2f66]">
              {curso.image_url ? <img src={curso.image_url} alt={curso.title} className="h-full w-full object-cover" /> : <span className="flex h-full items-center justify-center text-8xl font-black text-white/30">C</span>}
            </div>
            <div className="p-6">
              <p className="text-sm font-bold uppercase tracking-wider text-[#0056d2]">{categoria?.name ?? 'Curso CHRVM'}</p>
              <h2 className="mt-2 text-2xl font-bold">{enrolled ? 'Continúa tu aprendizaje' : 'Empieza este curso'}</h2>
              <p className="mt-2 text-slate-600">{enrolled ? 'Ya estás inscrito. Retoma tus lecciones cuando quieras.' : 'Inscríbete para guardar tu progreso y acceder a las lecciones.'}</p>
              <div className="[&_button]:w-full">
                {enrolled ? <Link href={`/curso/${curso.id}`} className="chrvm-primary mt-6 w-full">Continuar curso</Link> : <EnrollButton courseId={curso.id} />}
              </div>
              {!user && <p className="mt-4 text-center text-sm text-slate-600">¿Ya tienes cuenta? <Link href={`/login?next=${encodeURIComponent(`/cursos/${curso.slug}`)}`} className="font-bold text-[#0056d2] hover:underline">Inicia sesión</Link></p>}
            </div>
          </div>
        </div>
      </section>

      <section className="chrvm-shell grid gap-12 py-14 lg:grid-cols-[1.35fr_.65fr]">
        <div>
          <nav className="flex gap-7 overflow-x-auto border-b border-slate-200 text-sm font-bold text-slate-600">
            <a href="#acerca" className="border-b-4 border-[#0056d2] pb-3 text-slate-900">Acerca de</a>
            <a href="#aprenderas" className="pb-3 hover:text-[#0056d2]">Lo que aprenderás</a>
            <a href="#constancia" className="pb-3 hover:text-[#0056d2]">Constancia</a>
          </nav>
          <section id="acerca" className="scroll-mt-28 py-9">
            <h2 className="text-3xl font-bold">Acerca de este curso</h2>
            <p className="mt-4 whitespace-pre-line text-lg leading-relaxed text-slate-600">{curso.description}</p>
          </section>
          <section id="aprenderas" className="scroll-mt-28 border-t border-slate-200 py-9">
            <h2 className="text-3xl font-bold">Cómo avanzarás</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {[
                ['Lecciones guiadas', 'Avanza módulo por módulo a tu propio ritmo.'],
                ['Evaluación', 'Comprueba lo aprendido al finalizar.'],
                ['Progreso guardado', 'Continúa desde cualquier dispositivo.'],
              ].map(([title, text]) => (
                <article key={title} className="rounded-xl border border-slate-200 p-5">
                  <h3 className="font-bold text-[#0056d2]">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
                </article>
              ))}
            </div>
          </section>
          <section id="constancia" className="scroll-mt-28 border-t border-slate-200 py-9">
            <h2 className="text-3xl font-bold">Obtén una constancia verificable</h2>
            <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">{evaluacion ? 'Al completar el curso y aprobar su evaluación, podrás recibir una constancia con folio para verificar su autenticidad.' : 'Este curso todavía no tiene evaluación final publicada, por lo que aún no emite constancia.'}</p>
          </section>
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-[#f5f7fa] p-6 lg:sticky lg:top-28">
          <h2 className="text-xl font-bold">Este curso incluye</h2>
          <ul className="mt-5 space-y-3 font-semibold text-slate-700">
            <li>✓ Acceso en línea</li>
            <li>✓ Aprendizaje a tu ritmo</li>
            <li>✓ Progreso guardado</li>
            {evaluacion && <li>✓ Evaluación final</li>}
            {evaluacion && <li>✓ Constancia verificable</li>}
          </ul>
          <Link href="/cursos" className="mt-7 inline-block font-bold text-[#0056d2] hover:underline">← Explorar otros cursos</Link>
        </aside>
      </section>
    </main>
  )
}
