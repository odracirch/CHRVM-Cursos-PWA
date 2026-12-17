import Link from 'next/link'
export default function NotFound(){return <main className="mx-auto max-w-2xl px-4 py-16 text-center"><h1 className="text-3xl font-bold">Página no encontrada</h1><p className="mt-3 text-slate-600">El enlace puede haber cambiado.</p><Link href="/cursos" className="chrvm-primary mt-6 inline-block">Explorar cursos</Link></main>}
