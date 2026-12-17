import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export default async function CursosPage({ searchParams }: { searchParams: Promise<{ categoria?: string; q?: string }> }) {
  const { categoria, q } = await searchParams
  const supabase = await createSupabaseServerClient()
  const { data: categorias } = await supabase.from('courses_category').select('id, name, slug').order('name')
  const categoriaSeleccionada = categoria ? (categorias ?? []).find((item) => item.slug === categoria) : null

  let cursosQuery = supabase.from('courses').select('id, title, slug, description, image_url, published, category_id').eq('published', true)
  if (categoriaSeleccionada) cursosQuery = cursosQuery.eq('category_id', categoriaSeleccionada.id)
  const { data: cursosData, error } = await cursosQuery.order('created_at')
  const term = q?.trim().toLocaleLowerCase('es-MX')
  const cursos = (cursosData ?? []).filter((curso) => !term || `${curso.title} ${curso.description ?? ''}`.toLocaleLowerCase('es-MX').includes(term))
  const categoriasMap = new Map((categorias ?? []).map((item) => [item.id, item.name]))

  return (
    <main className="chrvm-shell py-12 sm:py-16">
      <p className="chrvm-eyebrow">Catálogo CHRVM</p>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-5">
        <div>
          <h1 className="text-4xl font-black tracking-tight sm:text-6xl">Explora cursos</h1>
          <p className="chrvm-muted mt-3 max-w-2xl text-lg">Encuentra una habilidad nueva y aprende paso a paso, desde cualquier dispositivo.</p>
        </div>
        <Link href="/mis-cursos" className="chrvm-secondary">Mi aprendizaje</Link>
      </div>

      <form action="/cursos" className="chrvm-panel mt-9 flex flex-col gap-2 rounded-2xl p-2 sm:flex-row">
        {categoria && <input type="hidden" name="categoria" value={categoria} />}
        <input name="q" defaultValue={q ?? ''} placeholder="Buscar por tema: Java, Excel, inteligencia artificial…" className="chrvm-input border-0 bg-transparent shadow-none focus:shadow-none" />
        <button type="submit" className="chrvm-primary shrink-0">Buscar</button>
      </form>

      <div className="mt-6 flex gap-2 overflow-x-auto pb-2">
        <Link href={q ? `/cursos?q=${encodeURIComponent(q)}` : '/cursos'} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-black transition ${!categoria ? 'bg-cyan-400 text-slate-950' : 'border border-white/15 bg-white/5 text-slate-300 hover:border-cyan-300/50 hover:text-white'}`}>Todas</Link>
        {(categorias ?? []).map((item) => (
          <Link key={item.id} href={`/cursos?categoria=${item.slug}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-black transition ${categoria === item.slug ? 'bg-cyan-400 text-slate-950' : 'border border-white/15 bg-white/5 text-slate-300 hover:border-cyan-300/50 hover:text-white'}`}>
            {item.name}
          </Link>
        ))}
      </div>

      {error ? (
        <section className="chrvm-panel mt-10 rounded-3xl p-8 text-center">
          <h2 className="text-2xl font-black">No se pudieron cargar los cursos</h2>
          <p className="chrvm-muted mt-2">Inténtalo de nuevo en unos momentos.</p>
        </section>
      ) : cursos.length === 0 ? (
        <section className="chrvm-panel mt-10 rounded-3xl p-10 text-center">
          <p className="text-5xl font-black text-cyan-300">⌕</p>
          <h2 className="mt-4 text-2xl font-black">No encontramos cursos con ese criterio</h2>
          <p className="chrvm-muted mt-2">Prueba otra palabra o explora todas las categorías.</p>
          <Link href="/cursos" className="chrvm-primary mt-6">Ver todo el catálogo</Link>
        </section>
      ) : (
        <section className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cursos.map((curso) => (
            <article key={curso.id} className="chrvm-panel group overflow-hidden rounded-3xl transition duration-300 hover:-translate-y-1 hover:border-cyan-300/40">
              <div className="relative h-48 overflow-hidden bg-gradient-to-br from-blue-700 via-indigo-800 to-slate-950">
                {curso.image_url ? <img src={curso.image_url} alt={curso.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-8xl font-black text-white/20">C</span>}
                <span className="absolute left-4 top-4 rounded-full bg-black/55 px-3 py-1 text-xs font-black uppercase tracking-wider text-cyan-200 backdrop-blur">{curso.category_id ? categoriasMap.get(curso.category_id) ?? 'Sin categoría' : 'Sin categoría'}</span>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-black leading-tight">{curso.title}</h2>
                <p className="chrvm-muted mt-3 line-clamp-3 min-h-[4.5rem] leading-relaxed">{curso.description}</p>
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5 text-sm font-bold text-slate-300">
                  <span>En línea</span><span className="text-amber-300">Constancia</span>
                </div>
                <Link href={`/cursos/${curso.slug}`} className="chrvm-primary mt-5 w-full">Ver curso →</Link>
              </div>
            </article>
          ))}
        </section>
      )}
    </main>
  )
}
