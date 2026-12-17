'use client'
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <main className="mx-auto max-w-2xl px-4 py-16 text-center"><h1 className="text-3xl font-bold">Algo salió mal</h1><p className="mt-3 text-slate-600">No se pudo cargar esta pantalla. Revisa tu conexión e intenta de nuevo.</p><button onClick={reset} className="chrvm-primary mt-6">Reintentar</button></main>}
