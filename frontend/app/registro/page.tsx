'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { supabase } from '@/lib/supabase'
import { mensajeError } from '@/lib/errors'

export default function Register() {
  const [v, setV] = useState({
    email: '',
    first_name: '',
    last_name: '',
    password: '',
  })

  const [msg, setMsg] = useState('')
  const [err, setErr] = useState('')
  const [loading, setLoading] = useState(false)

  const router = useRouter()

  async function go(e: React.FormEvent) {
    e.preventDefault()

    setMsg('')
    setErr('')
    setLoading(true)

    try {
      const { data, error } = await supabase.auth.signUp({
        email: v.email.trim().toLowerCase(),
        password: v.password,
        options: {
          data: {
            first_name: v.first_name.trim(),
            last_name: v.last_name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })

      if (error) {
        throw new Error(mensajeError(error))
      }

      if (data.session) {
        router.push('/dashboard')
        return
      }

      setMsg(
        'Cuenta creada. Revisa tu correo electrónico para confirmar tu cuenta.'
      )
    } catch (error) {
      setErr(
        mensajeError(error, 'No se pudo crear la cuenta.')
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="card p-7">
        <h1 className="text-2xl font-black">
          Crear cuenta
        </h1>

        <p className="text-slate-500 text-sm mt-2">
          Regístrate gratis en CHRVM Cursos.
        </p>

        <form
          onSubmit={go}
          className="space-y-3 mt-6"
        >
          <input
            className="w-full border rounded-lg p-3"
            placeholder="Nombre" aria-label="Nombre" autoComplete="given-name"
            value={v.first_name}
            onChange={(e) =>
              setV({
                ...v,
                first_name: e.target.value,
              })
            }
            required
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Apellidos" aria-label="Apellidos" autoComplete="family-name"
            value={v.last_name}
            onChange={(e) =>
              setV({
                ...v,
                last_name: e.target.value,
              })
            }
            required
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Correo electrónico" aria-label="Correo electrónico" autoComplete="email"
            type="email"
            value={v.email}
            onChange={(e) =>
              setV({
                ...v,
                email: e.target.value,
              })
            }
            required
          />

          <input
            className="w-full border rounded-lg p-3"
            placeholder="Contraseña" aria-label="Contraseña" autoComplete="new-password"
            type="password"
            value={v.password}
            onChange={(e) =>
              setV({
                ...v,
                password: e.target.value,
              })
            }
            minLength={8} aria-describedby="password-help"
            required
          />

          <p id="password-help" className="text-xs text-slate-500">Usa al menos 8 caracteres.</p><button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-600 text-white rounded-lg p-3 font-semibold disabled:opacity-50"
          >
            {loading
              ? 'Creando cuenta...'
              : 'Registrarme'}
          </button>
        </form>

        {err && (
          <p role="alert" className="text-red-600 text-sm mt-4">
            {err}
          </p>
        )}

        {msg && (<div role="status" className="mt-4"><p className="text-green-600 text-sm">{msg}</p><button type="button" className="mt-3 text-sm font-semibold text-[#0056d2]" onClick={async()=>{const {error}=await supabase.auth.resend({type:'signup',email:v.email.trim().toLowerCase(),options:{emailRedirectTo:`${window.location.origin}/auth/callback`}}); setMsg(error?'No se pudo reenviar todavía. Espera unos minutos.':'Correo de confirmación reenviado.')}}>Reenviar correo de confirmación</button></div>)}

        <p className="text-sm mt-5">
          ¿Ya tienes cuenta?{' '}
          <Link
            className="text-brand-600 font-semibold"
            href="/login"
          >
            Inicia sesión
          </Link>
        </p>
      </div>
    </div>
  )
}
