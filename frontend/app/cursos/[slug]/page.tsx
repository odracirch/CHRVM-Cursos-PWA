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
        <section className="chrvm-panel mx-auto max-w-2xl rounded-3xl p-8 text-center sm:p-12">
          <p className="chrvm-eyebrow">CHRVM Cursos</p>
          <h1 className="mt-3 text-3xl font-black">{error ? 'No se pudo cargar el curso' : 'Curso no encontrado'}</h1>
          <p className="chrvm-muted mt-3">Vuelve al catálogo para seguir explorando.</p>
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

  let enrolled = false
  if (user) {
    const { data: enrollment } = await supabase.from('enrollments').select('id').eq('user_id', user.id).eq('course_id', curso.id).maybeSingle()
    enrolled = Boolean(enrollment)
  }

  return (
    <main className="chrvm-shell py-10 sm:py-14">
      <Link href="/cursos" className="font-black text-cyan-300 hover:text-cyan-200">← Volver a cursos</Link>

      <section className="mt-7 grid gap-8 lg:grid-cols-[1.35fr_.65fr]">
        <div>
          <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950 shadow-2xl shadow-black/40">
            {curso.image_url ? <img src={curso.image_url} alt={curso.title} className="h-72 w-full object-cover sm:h-96" /> : <div className="flex h-72 items-center justify-center text-9xl font-black text-white/20 sm:h-96">C</div>}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-6 pt-24 sm:p-8">
              <span className="rounded-full bg-cyan-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-slate-950">{categoria?.name ?? 'Curso CHRVM'}</span>
              <h1 className="mt-4 max-w-3xl text-4xl font-black leading-tight sm:text-6xl">{curso.title}</h1>
            </div>
          </div>

          <section className="chrvm-panel mt-6 rounded-3xl p-6 sm:p-8">
            <p className="chrvm-eyebrow">Sobre este curso</p>
            <h2 className="mt-2 text-2xl font-black">Aprende paso a paso</h2>
            <p className="chrvm-muted mt-4 whitespace-pre-line text-lg leading-relaxed">{curso.description}</p>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-3">
            {[
              ['A tu ritmo', 'Accede cuando quieras desde celular o computadora.'],
              ['Evaluación', 'Comprueba lo aprendido al finalizar.'],
              ['Constancia', 'Recibe una constancia verificable por folio.'],
            ].map(([title, text]) => (
              <article key={title} className="rounded-3xl border border-white/10 bg-white/[0.035] p-5">
                <h2 className="font-black text-cyan-200">{title}</h2>
                <p className="chrvm-muted mt-2 text-sm leading-relaxed">{text}</p>
              </article>
            ))}
          </section>
        </div>

        <aside className="chrvm-panel h-fit rounded-3xl p-6 lg:sticky lg:top-24">
          <p className="chrvm-eyebrow">Empieza hoy</p>
          <h2 className="mt-2 text-2xl font-black">{enrolled ? 'Ya estás inscrito' : 'Inscríbete al curso'}</h2>
          <p className="chrvm-muted mt-3 leading-relaxed">{enrolled ? 'Continúa con tus lecciones y sigue avanzando.' : 'Crea tu cuenta o inicia sesión para guardar tu progreso.'}</p>
          <ul className="mt-6 space-y-3 text-sm font-bold text-slate-200">
            <li>✓ Acceso en línea</li>
            <li>✓ Progreso guardado</li>
            <li>✓ Evaluación final</li>
            <li>✓ Constancia verificable</li>
          </ul>
          <div className="mt-7">
            {enrolled ? <Link href={`/curso/${curso.id}`} className="chrvm-primary w-full">Continuar curso →</Link> : <EnrollButton courseId={curso.id} />}
          </div>
          {!user && <p className="chrvm-muted mt-4 text-center text-sm">¿Ya tienes cuenta? <Link href="/login" className="font-black text-cyan-300">Inicia sesión</Link></p>}
        </aside>
      </section>
    </main>
  )
}
