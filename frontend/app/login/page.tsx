'use client'

import { Suspense, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { mensajeError } from '@/lib/errors'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const router = useRouter()
  const searchParams = useSearchParams()
  const next = searchParams.get('next')
  const safeNext = next?.startsWith('/') && !next.startsWith('//') ? next : null
  const errorParam = searchParams.get('error')
  const initialError = errorParam === 'inactivo' ? 'Tu cuenta está desactivada. Contacta al administrador.' : errorParam === 'perfil' ? 'No encontramos tu perfil. Contacta al administrador.' : errorParam ? 'No se pudo completar la confirmación. Intenta iniciar sesión o solicita un enlace nuevo.' : ''

  async function go(e: React.FormEvent) {
    e.preventDefault()

    setErr('')
    setLoading(true)

    try {
      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        })

      if (error) {
        throw new Error(mensajeError(error))
      }

      if (!data.session || !data.user) {
        throw new Error(
          'Supabase no creó una sesión.'
        )
      }

      const { data: profile, error: profileError } =
        await supabase
          .from('profiles')
          .select('rol, activo')
          .eq('id', data.user.id)
          .maybeSingle()

      if (profileError || !profile) {
        await supabase.auth.signOut()
        throw new Error('No encontramos tu perfil. Contacta al administrador.')
      }
      if (profile.activo === false) {
        await supabase.auth.signOut()
        throw new Error('Tu cuenta está desactivada. Contacta al administrador.')
      }
      if (!['admin','instructor','estudiante'].includes(profile.rol)) {
        await supabase.auth.signOut()
        throw new Error('Tu cuenta tiene un rol no válido. Contacta al administrador.')
      }

      if (safeNext) {
        router.replace(safeNext)
      } else if (profile?.rol === 'admin') {
        router.replace('/admin')
      } else if (profile?.rol === 'instructor') {
        router.replace('/instructor')
      } else {
        router.replace('/dashboard')
      }
    } catch (error) {
      console.error(
        'ERROR EN LOGIN:',
        error
      )

      setErr(
        mensajeError(error, 'No se pudo iniciar sesión.')
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="card p-7">

        <h1 className="text-2xl font-black">
          Ingresar
        </h1>

        <p className="text-slate-500 text-sm mt-2">
          Ingresa a tu cuenta de CHRVM Cursos.
        </p>

        <form
          onSubmit={go}
          className="space-y-4 mt-6"
        >
          <label className="block text-sm font-semibold" htmlFor="login-email">Correo electrónico</label>
          <input id="login-email"
            className="chrvm-input"
            placeholder="Correo electrónico"
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            autoComplete="email"
            required
          />

          <label className="block text-sm font-semibold" htmlFor="login-password">Contraseña</label>
          <input id="login-password"
            className="chrvm-input"
            placeholder="Contraseña"
            type="password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            autoComplete="current-password"
            required
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 text-white rounded-lg p-3 font-semibold disabled:opacity-50"
          >
            {loading
              ? 'Ingresando...'
              : 'Entrar'}
          </button>
        </form>
        <p className="text-sm mt-4 text-center">
          <Link
            className="text-brand-600 font-semibold"
            href="/recuperar-password"
          >
            ¿Olvidaste tu contraseña?
          </Link>
        </p>


        {(err || initialError) && (
          <div role="alert" className="text-red-600 text-sm mt-4">
            {err || initialError}
          </div>
        )}

        <p className="text-sm mt-5">
          ¿No tienes cuenta?{' '}

          <Link
            className="text-brand-600 font-semibold"
            href="/registro"
          >
            Regístrate
          </Link>
        </p>

      </div>
    </div>
  )
}


export default function Login() {
  return (
    <Suspense fallback={<div className="max-w-md mx-auto px-4 py-14 text-center">Cargando…</div>}>
      <LoginForm />
    </Suspense>
  )
}
