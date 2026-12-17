import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

const benefits = [
  { icon: '◷', title: 'Aprende a tu ritmo', text: 'Estudia desde tu celular o computadora, cuando tengas tiempo.' },
  { icon: '✓', title: 'Mide tu avance', text: 'Lecciones, evaluaciones y progreso real en un solo panel.' },
  { icon: '◆', title: 'Constancia verificable', text: 'Al completar tu curso obtén una constancia con folio de verificación.' },
]

export default async function Home() {
  const supabase = await createSupabaseServerClient()
  const [{ data: categorias }, { data: cursos }] = await Promise.all([
    supabase.from('courses_category').select('id, name, slug').order('name'),
    supabase.from('courses').select('id, title, slug, description, image_url, category_id').eq('published', true).order('created_at').limit(3),
  ])
  const categoryNames = new Map((categorias ?? []).map((item) => [item.id, item.name]))

  return (
    <div className="min-h-screen overflow-hidden">
      <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060b16]/90 backdrop-blur-xl">
        <div className="chrvm-shell flex min-h-16 items-center justify-between gap-3 py-3">
          <Link href="/" className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700 text-2xl font-black text-white">C</span>
            <span className="leading-none">
              <span className="block text-xl font-black tracking-tight">CHRVM</span>
              <span className="block text-xs font-bold uppercase tracking-[0.24em] text-cyan-300">Cursos</span>
            </span>
          </Link>
          <nav className="flex items-center gap-1 sm:gap-2">
            <Link href="/cursos" className="rounded-lg px-3 py-2 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white">Cursos</Link>
            <Link href="/login" className="rounded-lg px-3 py-2 text-sm font-bold text-white hover:bg-white/10">Iniciar sesión</Link>
            <Link href="/registro" className="rounded-lg bg-amber-400 px-3 py-2 text-sm font-black text-slate-950 hover:bg-amber-300 sm:px-5">Crear cuenta</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="chrvm-shell grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <p className="chrvm-eyebrow">Tecnología · Ofimática · Cultura digital</p>
            <h1 className="mt-5 text-5xl font-black leading-[0.98] tracking-tight sm:text-7xl">
              Aprende habilidades digitales. <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-amber-300 bg-clip-text text-transparent">Avanza a tu ritmo.</span>
            </h1>
            <p className="chrvm-muted mt-6 max-w-2xl text-lg leading-relaxed sm:text-xl">
              Cursos prácticos con lecciones, evaluaciones y constancia verificable. Empieza hoy desde cualquier dispositivo.
            </p>
            <form action="/cursos" className="chrvm-panel mt-8 flex flex-col gap-2 rounded-2xl p-2 sm:flex-row">
              <input name="q" placeholder="¿Qué quieres aprender? Java, Excel, IA…" className="chrvm-input border-0 bg-transparent shadow-none focus:shadow-none" />
              <button className="chrvm-primary shrink-0" type="submit">Buscar cursos</button>
            </form>
            <div className="mt-6 flex flex-wrap gap-2">
              {(categorias ?? []).map((categoria) => (
                <Link key={categoria.id} href={`/cursos?categoria=${categoria.slug}`} className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-sm font-bold text-slate-200 transition hover:border-cyan-300/50 hover:bg-cyan-400/10">
                  {categoria.name}
                </Link>
              ))}
            </div>
          </div>

          <div className="chrvm-panel relative rounded-[2rem] p-5 sm:p-7">
            <div className="absolute -right-10 -top-10 h-36 w-36 rounded-full bg-cyan-400/20 blur-3xl" />
            <p className="chrvm-eyebrow">Tu ruta de aprendizaje</p>
            <h2 className="mt-3 text-3xl font-black">Todo tu avance, en un solo lugar</h2>
            <div className="mt-7 space-y-3">
              {['Explora el catálogo', 'Inscríbete y toma las lecciones', 'Aprueba la evaluación', 'Recibe tu constancia'].map((step, index) => (
                <div key={step} className="flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.04] p-4">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600/25 font-black text-cyan-200">{index + 1}</span>
                  <p className="font-bold text-slate-100">{step}</p>
                </div>
              ))}
            </div>
            <Link href="/mis-cursos" className="chrvm-secondary mt-6 w-full">Continuar aprendiendo →</Link>
          </div>
        </section>

        <section className="chrvm-shell pb-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="chrvm-eyebrow">Catálogo CHRVM</p>
              <h2 className="mt-2 text-3xl font-black sm:text-4xl">Cursos para empezar hoy</h2>
            </div>
            <Link href="/cursos" className="font-black text-cyan-300 hover:text-cyan-200">Ver todos los cursos →</Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {(cursos ?? []).map((curso) => (
              <article key={curso.id} className="chrvm-panel group overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40">
                <div className="relative h-44 overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950">
                  {curso.image_url ? <img src={curso.image_url} alt={curso.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-7xl font-black text-white/20">C</span>}
                  <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-black uppercase tracking-wider text-cyan-200 backdrop-blur">{curso.category_id ? categoryNames.get(curso.category_id) ?? 'Curso' : 'Curso'}</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-black leading-snug">{curso.title}</h3>
                  <p className="chrvm-muted mt-3 line-clamp-3 min-h-16">{curso.description}</p>
                  <Link href={`/cursos/${curso.slug}`} className="chrvm-secondary mt-5 w-full">Ver curso</Link>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-y border-white/10 bg-white/[0.025]">
          <div className="chrvm-shell grid gap-5 py-14 md:grid-cols-3">
            {benefits.map((benefit) => (
              <article key={benefit.title} className="rounded-3xl border border-white/10 bg-[#0c1527]/80 p-6">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-400/15 text-2xl font-black text-cyan-300">{benefit.icon}</span>
                <h2 className="mt-5 text-xl font-black">{benefit.title}</h2>
                <p className="chrvm-muted mt-2 leading-relaxed">{benefit.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="chrvm-shell py-16">
          <div className="overflow-hidden rounded-[2rem] bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950 p-8 sm:p-12">
            <p className="chrvm-eyebrow text-amber-300">Empieza gratis</p>
            <h2 className="mt-3 max-w-2xl text-3xl font-black sm:text-5xl">Tu próximo nivel empieza con una lección.</h2>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/registro" className="chrvm-primary">Crear mi cuenta</Link>
              <Link href="/cursos" className="chrvm-secondary bg-black/20">Explorar cursos</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-white/10 bg-black/20">
        <div className="chrvm-shell flex flex-col gap-3 py-8 text-sm text-slate-400 sm:flex-row sm:justify-between">
          <p><span className="font-black text-white">CHRVM Cursos</span> · Educación digital práctica.</p>
          <p>© 2026 CHRVM Cursos</p>
        </div>
      </footer>
    </div>
  )
}
