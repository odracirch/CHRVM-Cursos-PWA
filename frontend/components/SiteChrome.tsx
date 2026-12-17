'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const isHome = pathname === '/'
  const isInstructor = pathname === '/instructor' || pathname.startsWith('/instructor/')
  const isAdmin = pathname === '/admin' || pathname.startsWith('/admin/')
  const homeHref = isInstructor ? '/instructor' : isAdmin ? '/admin' : '/dashboard'
  const coursesHref = isInstructor ? '/instructor/cursos' : isAdmin ? '/admin/cursos' : '/mis-cursos'

  return (
    <>
      {!isHome && (
        <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="chrvm-shell flex min-h-[72px] flex-wrap items-center gap-x-5 gap-y-3 py-3">
            <Link href="/" className="flex items-center gap-2 whitespace-nowrap" aria-label="CHRVM Cursos">
              <span className="flex h-9 w-9 items-center justify-center rounded bg-[#0056d2] text-xl font-black text-white">C</span>
              <span className="text-[28px] font-black leading-none tracking-tight text-[#0056d2]">CHRVM</span>
            </Link>
            <Link href="/cursos" className="hidden rounded border border-[#0056d2] px-4 py-2 text-sm font-bold text-[#0056d2] hover:bg-blue-50 md:block">Explorar</Link>
            <form action="/cursos" className="order-3 flex w-full min-w-0 flex-1 lg:order-none lg:w-auto">
              <input name="q" placeholder="¿Qué quieres aprender?" className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-400 px-4 py-2.5 text-sm outline-none focus:border-[#0056d2]" />
              <button type="submit" aria-label="Buscar cursos" className="rounded-r bg-[#0056d2] px-4 font-black text-white hover:bg-[#00419e]">⌕</button>
            </form>
            <nav className="ml-auto flex items-center gap-1 text-sm font-semibold text-slate-700 sm:gap-3">
              <Link href={homeHref} className="hidden px-2 py-2 hover:text-[#0056d2] sm:block">Inicio</Link>
              <Link href={coursesHref} className="px-2 py-2 hover:text-[#0056d2]">Mi aprendizaje</Link>
              <Link href="/login" className="px-2 py-2 text-[#0056d2] hover:underline">Iniciar sesión</Link>
              <Link href="/registro" className="hidden rounded bg-[#0056d2] px-4 py-2.5 font-bold text-white hover:bg-[#00419e] sm:block">Únete gratis</Link>
            </nav>
          </div>
        </header>
      )}
      <main>{children}</main>
      {!isHome && (
        <footer className="mt-20 border-t border-slate-200 bg-[#f5f7fa]">
          <div className="chrvm-shell grid gap-8 py-12 text-sm text-slate-600 sm:grid-cols-3">
            <div>
              <p className="text-2xl font-black text-[#0056d2]">CHRVM</p>
              <p className="mt-2 max-w-xs leading-relaxed">Cursos prácticos para desarrollar habilidades digitales y avanzar a tu ritmo.</p>
            </div>
            <div>
              <p className="font-black text-slate-900">Aprende</p>
              <div className="mt-3 grid gap-2">
                <Link href="/cursos" className="hover:text-[#0056d2] hover:underline">Explorar cursos</Link>
                <Link href="/mis-cursos" className="hover:text-[#0056d2] hover:underline">Mi aprendizaje</Link>
                <Link href="/certificados" className="hover:text-[#0056d2] hover:underline">Mis constancias</Link>
              </div>
            </div>
            <div>
              <p className="font-black text-slate-900">Cuenta</p>
              <div className="mt-3 grid gap-2">
                <Link href="/login" className="hover:text-[#0056d2] hover:underline">Iniciar sesión</Link>
                <Link href="/registro" className="hover:text-[#0056d2] hover:underline">Crear cuenta</Link>
                <Link href="/perfil" className="hover:text-[#0056d2] hover:underline">Mi perfil</Link>
              </div>
            </div>
          </div>
          <div className="border-t border-slate-200 py-5 text-center text-xs text-slate-500">© 2026 CHRVM Cursos</div>
        </footer>
      )}
    </>
  )
}
