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

  const nav = [
    { href: homeHref, label: 'Inicio' },
    { href: '/cursos', label: 'Explorar cursos' },
    { href: coursesHref, label: 'Mi aprendizaje' },
  ]

  return (
    <>
      {!isHome && (
        <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060b16]/90 backdrop-blur-xl">
          <div className="chrvm-shell flex min-h-16 items-center justify-between gap-4 py-3">
            <Link href="/" className="flex items-center gap-3 whitespace-nowrap">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 to-blue-700 text-xl font-black text-white shadow-lg shadow-blue-950/50">C</span>
              <span className="leading-none">
                <span className="block text-lg font-black tracking-tight">CHRVM</span>
                <span className="block text-xs font-bold uppercase tracking-[0.22em] text-cyan-300">Cursos</span>
              </span>
            </Link>
            <nav className="flex items-center gap-1 overflow-x-auto sm:gap-2">
              {nav.map((item) => (
                <Link key={item.href} href={item.href} className="whitespace-nowrap rounded-lg px-3 py-2 text-sm font-bold text-slate-300 transition hover:bg-white/10 hover:text-white">
                  {item.label}
                </Link>
              ))}
              <Link href="/login" className="ml-1 hidden whitespace-nowrap rounded-lg bg-amber-400 px-4 py-2 text-sm font-black text-slate-950 transition hover:bg-amber-300 sm:block">
                Iniciar sesión
              </Link>
            </nav>
          </div>
        </header>
      )}
      <main>{children}</main>
      {!isHome && (
        <footer className="mt-20 border-t border-white/10 bg-black/20">
          <div className="chrvm-shell flex flex-col gap-3 py-8 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
            <p><span className="font-black text-white">CHRVM Cursos</span> · Aprende habilidades digitales a tu ritmo.</p>
            <p>© 2026 CHRVM Cursos</p>
          </div>
        </footer>
      )}
    </>
  )
}
