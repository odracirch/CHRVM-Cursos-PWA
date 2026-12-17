'use client'

import { useEffect, useMemo, useState } from 'react'
import { usePathname, useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

export default function AuthGuard({children,roles}:{children:React.ReactNode;roles?:string[]}){
 const [ok,setOk]=useState(false); const [checking,setChecking]=useState(true); const router=useRouter(); const pathname=usePathname(); const rolesKey=useMemo(()=>roles?.join(',')??'',[roles])
 useEffect(()=>{let active=true; async function check(){setChecking(true); const {data:{user},error}=await supabase.auth.getUser(); const next=encodeURIComponent(pathname||'/dashboard'); if(error||!user){if(active){setOk(false);setChecking(false)} router.replace(`/login?next=${next}`);return} const {data:profile,error:profileError}=await supabase.from('profiles').select('rol, activo').eq('id',user.id).maybeSingle(); if(profileError||!profile){await supabase.auth.signOut(); if(active){setOk(false);setChecking(false)} router.replace('/login?error=perfil');return} if(profile.activo===false){await supabase.auth.signOut(); if(active){setOk(false);setChecking(false)} router.replace('/login?error=inactivo');return} const allowed=rolesKey?rolesKey.split(','):[]; if(allowed.length&&!allowed.includes(profile.rol)){if(active){setOk(false);setChecking(false)} router.replace('/dashboard?error=rol');return} if(active){setOk(true);setChecking(false)}} check(); return()=>{active=false}},[router,pathname,rolesKey])
 if(checking||!ok)return <div className="mx-auto max-w-4xl p-10 text-center" role="status">Verificando sesión…</div>
 return <>{children}</>
}
