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
    <div className="min-h-screen bg-white text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="chrvm-shell flex min-h-[72px] flex-wrap items-center gap-x-5 gap-y-3 py-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded bg-[#0056d2] text-xl font-black text-white">C</span>
            <span className="text-[28px] font-black leading-none tracking-tight text-[#0056d2]">CHRVM</span>
          </Link>
          <Link href="/cursos" className="hidden rounded border border-[#0056d2] px-4 py-2 text-sm font-bold text-[#0056d2] hover:bg-blue-50 md:block">Explorar</Link>
          <form action="/cursos" className="order-3 flex w-full min-w-0 flex-1 lg:order-none lg:w-auto">
            <input name="q" placeholder="¿Qué quieres aprender?" className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-400 px-4 py-2.5 text-sm outline-none focus:border-[#0056d2]" />
            <button type="submit" aria-label="Buscar cursos" className="rounded-r bg-[#0056d2] px-4 font-black text-white hover:bg-[#00419e]">⌕</button>
          </form>
          <nav className="ml-auto flex items-center gap-2 text-sm font-semibold">
            <Link href="/login" className="px-2 py-2 text-[#0056d2] hover:underline">Iniciar sesión</Link>
            <Link href="/registro" className="rounded bg-[#0056d2] px-4 py-2.5 font-bold text-white hover:bg-[#00419e]">Únete gratis</Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="bg-[#f5f7fa]">
          <div className="chrvm-shell grid items-center gap-12 py-16 lg:grid-cols-2 lg:py-24">
            <div>
              <h1 className="max-w-2xl text-5xl font-bold leading-[1.08] tracking-tight sm:text-6xl">Aprende habilidades digitales para avanzar en tu futuro</h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-slate-600">Cursos prácticos de tecnología, ofimática y cultura digital, con evaluaciones y constancia verificable.</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href="/registro" className="chrvm-primary px-7 py-3.5">Únete gratis</Link>
                <Link href="/cursos" className="chrvm-secondary px-7 py-3.5">Explorar cursos</Link>
              </div>
              <p className="mt-5 text-sm text-slate-500">Aprende a tu ritmo, desde cualquier dispositivo.</p>
            </div>
            <div className="relative mx-auto w-full max-w-xl">
              <div className="absolute -left-6 -top-6 h-28 w-28 rounded-full bg-blue-100" />
              <div className="absolute -bottom-8 -right-4 h-36 w-36 rounded-full bg-amber-100" />
              <div className="chrvm-panel relative rounded-2xl p-6 sm:p-8">
                <p className="chrvm-eyebrow">Tu aprendizaje</p>
                <h2 className="mt-2 text-3xl font-bold">Una ruta clara, paso a paso</h2>
                <div className="mt-7 space-y-4">
                  {['Elige un curso', 'Completa las lecciones', 'Aprueba la evaluación', 'Recibe tu constancia'].map((step, index) => (
                    <div key={step} className="flex items-center gap-4 border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-50 font-black text-[#0056d2]">{index + 1}</span>
                      <p className="font-semibold">{step}</p>
                    </div>
                  ))}
                </div>
                <Link href="/mis-cursos" className="mt-7 inline-block font-bold text-[#0056d2] hover:underline">Continuar aprendiendo →</Link>
              </div>
            </div>
          </div>
        </section>

        <section className="chrvm-shell py-14">
          <h2 className="text-3xl font-bold">Explora por categoría</h2>
          <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(categorias ?? []).map((categoria) => (
              <Link key={categoria.id} href={`/cursos?categoria=${categoria.slug}`} className="group rounded-xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-xl font-black text-[#0056d2]">{categoria.name.charAt(0)}</span>
                <h3 className="mt-4 text-xl font-bold group-hover:text-[#0056d2]">{categoria.name}</h3>
                <p className="mt-2 text-sm text-slate-600">Ver cursos disponibles →</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="bg-[#f5f7fa] py-16">
          <div className="chrvm-shell">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="chrvm-eyebrow">Catálogo CHRVM</p>
                <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Cursos para empezar hoy</h2>
              </div>
              <Link href="/cursos" className="font-bold text-[#0056d2] hover:underline">Ver todos los cursos →</Link>
            </div>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {(cursos ?? []).map((curso) => (
                <article key={curso.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
                  <div className="h-44 overflow-hidden bg-gradient-to-br from-[#0056d2] to-[#0b2f66]">
                    {curso.image_url ? <img src={curso.image_url} alt={curso.title} className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-7xl font-black text-white/30">C</span>}
                  </div>
                  <div className="p-6">
                    <p className="text-sm font-bold text-[#0056d2]">{curso.category_id ? categoryNames.get(curso.category_id) ?? 'Curso' : 'Curso'}</p>
                    <h3 className="mt-2 text-xl font-bold leading-snug">{curso.title}</h3>
                    <p className="mt-3 line-clamp-3 min-h-16 text-slate-600">{curso.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-slate-600"><span>En línea</span><span>Constancia</span></div>
                    <Link href={`/cursos/${curso.slug}`} className="chrvm-secondary mt-5 w-full">Ver curso</Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="chrvm-shell grid gap-6 py-16 md:grid-cols-3">
          {benefits.map((benefit) => (
            <article key={benefit.title} className="rounded-xl border border-slate-200 p-7">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50 text-2xl font-black text-[#0056d2]">{benefit.icon}</span>
              <h2 className="mt-5 text-xl font-bold">{benefit.title}</h2>
              <p className="mt-2 leading-relaxed text-slate-600">{benefit.text}</p>
            </article>
          ))}
        </section>

        <section className="chrvm-shell pb-20">
          <div className="rounded-2xl bg-[#0b2f66] px-7 py-12 text-white sm:px-12">
            <h2 className="max-w-2xl text-3xl font-bold sm:text-4xl">Empieza a aprender con CHRVM Cursos</h2>
            <p className="mt-3 max-w-2xl text-blue-100">Crea tu cuenta, inscríbete en un curso y guarda tu progreso en un solo lugar.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/registro" className="rounded bg-white px-7 py-3.5 text-center font-bold text-[#0056d2] hover:bg-blue-50">Únete gratis</Link>
              <Link href="/cursos" className="rounded border border-white px-7 py-3.5 text-center font-bold text-white hover:bg-white/10">Explorar cursos</Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-[#f5f7fa]">
        <div className="chrvm-shell flex flex-col gap-3 py-10 text-sm text-slate-600 sm:flex-row sm:justify-between">
          <p><span className="text-xl font-black text-[#0056d2]">CHRVM</span> · Educación digital práctica.</p>
          <p>© 2026 CHRVM Cursos</p>
        </div>
      </footer>
    </div>
  )
}
