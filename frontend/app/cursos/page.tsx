import Link from 'next/link'
import { createSupabaseServerClient } from '@/lib/supabase-server'

export const dynamic = 'force-dynamic'

export default async function CursosPage({ searchParams }: { searchParams: Promise<{ categoria?: string; q?: string }> }) {
  const { categoria, q } = await searchParams
  const supabase = await createSupabaseServerClient()
  const { data: categorias, error: categoriasError } = await supabase.from('courses_category').select('id, name, slug').order('name')
  const categoriaSeleccionada = categoria ? (categorias ?? []).find((item) => item.slug === categoria) : null

  let cursosQuery = supabase.from('courses').select('id, title, slug, description, image_url, published, category_id').eq('published', true)
  if (categoriaSeleccionada) cursosQuery = cursosQuery.eq('category_id', categoriaSeleccionada.id)
  const { data: cursosData, error } = await cursosQuery.order('created_at')
  const categoriasMap = new Map((categorias ?? []).map((item) => [item.id, item.name]))
  const normalize=(v:string)=>v.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es-MX'); const term=q?.trim()?normalize(q.trim()):''; const categoriaInvalida=Boolean(categoria&&!categoriaSeleccionada); const cursos=categoriaInvalida?[]:(cursosData??[]).filter((curso)=>!term||normalize(`${curso.title} ${curso.description??''} ${curso.category_id?categoriasMap.get(curso.category_id)??'':''}`).includes(term))
  return (
    <main className="bg-white">
      <section className="border-b border-slate-200 bg-[#f5f7fa]">
        <div className="chrvm-shell py-12 sm:py-16">
          <nav aria-label="Ruta" className="text-sm font-semibold text-slate-600"><Link href="/" className="hover:text-[#0056d2]">Inicio</Link> <span className="mx-1">›</span> <span aria-current="page" className="text-[#0056d2]">Explorar cursos</span></nav>
          <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">Explora cursos y aprende nuevas habilidades</h1>
          <p className="mt-4 max-w-3xl text-lg leading-relaxed text-slate-600">Encuentra cursos prácticos de tecnología, ofimática y cultura digital. Aprende a tu ritmo y obtén una constancia verificable.</p>
          <form action="/cursos" className="mt-8 flex max-w-3xl">
            {categoriaSeleccionada && <input type="hidden" name="categoria" value={categoriaSeleccionada.slug} />}
            <label className="sr-only" htmlFor="catalog-search">Buscar cursos</label><input id="catalog-search" name="q" defaultValue={q ?? ''} placeholder="Buscar cursos, temas o habilidades" className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-400 px-4 py-3.5 outline-none focus:border-[#0056d2]" />
            <button type="submit" className="rounded-r bg-[#0056d2] px-6 font-bold text-white hover:bg-[#00419e]">Buscar</button>
          </form>
        </div>
      </section>

      <section className="chrvm-shell grid gap-10 py-12 lg:grid-cols-[250px_1fr]">
        <aside>
          <h2 className="text-lg font-bold">Filtrar por</h2>
          <div className="mt-5 border-t border-slate-200 pt-5">
            <h3 className="font-bold">Categoría</h3>
            <nav className="mt-3 grid gap-1">
              <Link href={q ? `/cursos?q=${encodeURIComponent(q)}` : '/cursos'} className={`rounded px-3 py-2.5 text-sm font-semibold ${!categoriaSeleccionada ? 'bg-blue-50 text-[#0056d2]' : 'text-slate-700 hover:bg-slate-50'}`}>Todas las categorías</Link>
              {(categorias ?? []).map((item) => (
                <Link key={item.id} href={`/cursos?categoria=${encodeURIComponent(item.slug)}${q ? `&q=${encodeURIComponent(q)}` : ''}`} className={`rounded px-3 py-2.5 text-sm font-semibold ${categoria === item.slug ? 'bg-blue-50 text-[#0056d2]' : 'text-slate-700 hover:bg-slate-50'}`}>{item.name}</Link>
              ))}
            </nav>
          </div>
          <div className="mt-7 rounded-xl bg-[#f5f7fa] p-5">
            <h3 className="font-bold">¿Ya estás inscrito?</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">Continúa tus cursos y revisa tu progreso.</p>
            <Link href="/mis-cursos" className="mt-4 inline-block font-bold text-[#0056d2] hover:underline">Ir a mi aprendizaje →</Link>
          </div>
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-5">
            <p className="font-semibold text-slate-700">{error ? 'Resultados' : `${cursos.length} ${cursos.length === 1 ? 'curso disponible' : 'cursos disponibles'}`}</p>
            {(categoria || q) && <Link href="/cursos" className="text-sm font-bold text-[#0056d2] hover:underline">Limpiar filtros</Link>}
          </div>

          {(error || categoriasError) ? (
            <section className="mt-8 rounded-xl border border-red-200 bg-red-50 p-8 text-center">
              <h2 className="text-2xl font-bold text-red-800">No se pudieron cargar los cursos</h2>
              <p className="mt-2 text-red-700">Inténtalo de nuevo en unos momentos.</p>
            </section>
          ) : cursos.length === 0 ? (
            <section className="mt-8 rounded-xl border border-slate-200 p-10 text-center">
              <h2 className="text-2xl font-bold">{categoriaInvalida ? 'Esa categoría no existe' : 'No encontramos cursos con ese criterio'}</h2>
              <p className="mt-2 text-slate-600">Prueba otra palabra o explora todas las categorías.</p>
              <Link href="/cursos" className="chrvm-primary mt-6">Ver todo el catálogo</Link>
            </section>
          ) : (
            <section className="mt-7 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {cursos.map((curso) => (
                <article key={curso.id} className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-lg">
                  <div className="h-44 overflow-hidden bg-gradient-to-br from-[#0056d2] to-[#0b2f66]">
                    {curso.image_url ? <img src={curso.image_url} alt={curso.title} loading="lazy" className="h-full w-full object-cover transition duration-300 group-hover:scale-105" /> : <span className="flex h-full items-center justify-center text-7xl font-black text-white/30">C</span>}
                  </div>
                  <div className="p-6">
                    <p className="text-sm font-bold text-[#0056d2]">{curso.category_id ? categoriasMap.get(curso.category_id) ?? 'Sin categoría' : 'Sin categoría'}</p>
                    <h2 className="mt-2 text-xl font-bold leading-snug">{curso.title}</h2>
                    <p className="mt-3 line-clamp-3 min-h-16 text-slate-600">{curso.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-sm font-semibold text-slate-600"><span>En línea</span><span>Constancia</span></div>
                    <Link href={`/cursos/${encodeURIComponent(curso.slug)}`} className="chrvm-secondary mt-5 w-full">Ver curso</Link>
                  </div>
                </article>
              ))}
            </section>
          )}
        </div>
      </section>
    </main>
  )
}
