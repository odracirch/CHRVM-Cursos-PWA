'use client'
import Link from 'next/link'
import { useEffect,useState } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function SiteChrome({children}:{children:React.ReactNode}){
 const router=useRouter(); const [user,setUser]=useState<{id:string}|null>(null); const [profile,setProfile]=useState<{nombre:string|null;rol:string|null;activo:boolean|null}|null>(null)
 useEffect(()=>{let active=true; async function load(){const {data}=await supabase.auth.getUser(); if(!active)return; setUser(data.user); if(data.user){const {data:p}=await supabase.from('profiles').select('nombre,rol,activo').eq('id',data.user.id).maybeSingle(); if(active)setProfile(p)}else setProfile(null)} load(); const {data:listener}=supabase.auth.onAuthStateChange(()=>load()); return()=>{active=false;listener.subscription.unsubscribe()}},[])
 async function logout(){await supabase.auth.signOut(); setUser(null);setProfile(null); router.replace('/login')}
 const panel=profile?.rol==='admin'?'/admin':profile?.rol==='instructor'?'/instructor':'/mis-cursos'; const panelLabel=profile?.rol==='admin'?'Administración':profile?.rol==='instructor'?'Panel instructor':'Mi aprendizaje'
 return <div className="min-h-screen bg-white text-slate-900">
 <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Saltar al contenido</a>
 <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur"><div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
 <Link href="/" className="text-2xl font-black tracking-tight text-[#0056d2]" aria-label="CHRVM Cursos, inicio">CHRVM <span className="font-semibold text-slate-700">Cursos</span></Link>
 <Link href="/cursos" className="rounded border border-[#0056d2] px-3 py-2 text-sm font-semibold text-[#0056d2] hover:bg-blue-50">Explorar</Link>
 <form action="/cursos" className="order-3 flex min-w-0 flex-1 basis-full sm:order-none sm:basis-auto" role="search"><label className="sr-only" htmlFor="site-search">Buscar cursos</label><input id="site-search" name="q" placeholder="¿Qué quieres aprender?" className="min-w-0 flex-1 rounded-l border border-r-0 border-slate-400 px-4 py-2.5 text-sm outline-none focus:border-[#0056d2]"/><button className="rounded-r bg-[#0056d2] px-4 py-2.5 text-sm font-semibold text-white" aria-label="Buscar">Buscar</button></form>
 {user?<><Link href={panel} className="text-sm font-semibold hover:text-[#0056d2]">{panelLabel}</Link><Link href="/perfil" className="hidden text-sm font-semibold hover:text-[#0056d2] sm:block">{profile?.nombre||'Mi perfil'}</Link><button onClick={logout} className="rounded border border-slate-300 px-3 py-2 text-sm font-semibold">Salir</button></>:<><Link href="/login" className="text-sm font-semibold hover:text-[#0056d2]">Iniciar sesión</Link><Link href="/registro" className="rounded bg-[#0056d2] px-3 py-2 text-sm font-semibold text-white hover:bg-[#00419e]">Únete gratis</Link></>}
 </div></header>
 <div id="contenido">{children}</div>
 <footer className="mt-16 border-t border-slate-200 bg-slate-50"><div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm sm:grid-cols-3"><div><p className="text-xl font-black text-[#0056d2]">CHRVM Cursos</p><p className="mt-2 text-slate-600">Aprende a tu ritmo, completa evaluaciones y obtén tu constancia.</p></div><nav aria-label="Aprendizaje"><p className="font-bold">Aprendizaje</p><ul className="mt-3 space-y-2 text-slate-600"><li><Link href="/cursos">Explorar cursos</Link></li><li><Link href="/mis-cursos">Mi aprendizaje</Link></li><li><Link href="/certificados">Mis constancias</Link></li></ul></nav><nav aria-label="Cuenta"><p className="font-bold">Cuenta</p><ul className="mt-3 space-y-2 text-slate-600"><li><Link href="/perfil">Mi perfil</Link></li><li><Link href="/login">Iniciar sesión</Link></li><li><Link href="/registro">Crear cuenta</Link></li></ul></nav></div></footer>
 </div>
}
