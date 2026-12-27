import { useState, type FormEvent } from 'react'
import { Navigate } from 'react-router-dom'
import { useSesion } from '../context/SesionContext'
import { EDAD_MINIMA } from '../data/contenido'
import { edad } from '../lib/fechas'
import { supabase } from '../lib/supabase'
import type { ColorFaixa } from '../types'

type Modo = 'entrar' | 'registro' | 'olvide'

const FAIXAS: ColorFaixa[] = ['blanca', 'azul', 'roxa', 'marrom', 'preta']
const TITULOS: Record<Modo, string> = { entrar: 'Confirmá tu clase', registro: 'Crear mi cuenta', olvide: 'Recuperar contraseña' }
const BOTONES: Record<Modo, string> = { entrar: 'Entrar', registro: 'Crear mi cuenta', olvide: 'Enviarme el enlace' }

const traducir = (m: string): string => {
  if (/invalid login/i.test(m))              return 'El mail o la contraseña no coinciden.'
  if (/already registered/i.test(m))         return 'Ese mail ya tiene una cuenta. Entrá con tu contraseña.'
  if (/not confirmed/i.test(m))              return 'Primero confirmá tu mail con el enlace que te enviamos.'
  if (/password/i.test(m))                   return 'Elegí una contraseña más larga, de 8 caracteres o más.'
  if (/rate limit|too many|security/i.test(m)) return 'Demasiados intentos. Esperá unos minutos y probá de nuevo.'
  return 'No pudimos conectarnos. Revisá los datos y probá de nuevo.'
}

export default function Ingresar() {
  const { sesion, esProfe } = useSesion()
  const [modo, setModo]         = useState<Modo>('entrar')
  const [error, setError]       = useState('')
  const [aviso, setAviso]       = useState('')
  const [enviando, setEnviando] = useState(false)

  if (sesion) return <Navigate to={esProfe ? '/admin' : '/alumno'} replace />

  const cambiar = (m: Modo) => { setModo(m); setError(''); setAviso('') }

  const enviar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    const v = (k: string) => String(f.get(k) ?? '').trim()
    const email = v('email'), password = String(f.get('password') ?? '')
    setError(''); setAviso('')

    if (modo === 'registro') {
      const celular = v('celular').replace(/\D/g, '')
      if (celular.length < 8 || celular.length > 15) return setError('Revisá el celular: poné el número con la característica.')
      if (edad(v('nacimiento')) < EDAD_MINIMA) return setError(`Las clases son a partir de los ${EDAD_MINIMA} años.`)
      if (password.length < 8) return setError('Elegí una contraseña de 8 caracteres o más.')
    }

    setEnviando(true)
    try {
      if (modo === 'entrar') {
        const { error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) setError(traducir(error.message))
      } else if (modo === 'registro') {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: { emailRedirectTo: `${window.location.origin}/ingresar`, data: {
            nombre: v('nombre'), apellido: v('apellido'), celular: v('celular'),
            fecha_nacimiento: v('nacimiento'), faixa: v('faixa'),
          } },
        })
        if (error) setError(traducir(error.message))
        else if (!data.session) setAviso('Te enviamos un mail. Abrí el enlace para confirmar tu cuenta y después entrá.')
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/nueva-clave` })
        if (error) setError(traducir(error.message))
        else setAviso('Si ese mail tiene una cuenta, te va a llegar un enlace para elegir otra contraseña.')
      }
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="ingreso">
      <h1 className="titulo titulo--chico">{TITULOS[modo]}</h1>
      {modo === 'entrar' && <p className="ingreso__bajada">Entrá con tu cuenta para avisar si venís. Si es la primera vez, creala abajo.</p>}
      {modo === 'registro' && <p className="ingreso__bajada">Te registrás una sola vez. Cuando el profe te apruebe, vas a poder confirmar tus clases.</p>}

      <form className="form" onSubmit={enviar} key={modo}>
        {modo === 'registro' && (
          <>
            <div className="form__fila">
              <label>Nombre<input name="nombre" required minLength={2} maxLength={60} autoComplete="given-name" /></label>
              <label>Apellido<input name="apellido" required minLength={2} maxLength={60} autoComplete="family-name" /></label>
            </div>
            <label>Celular<input name="celular" type="tel" required maxLength={25} autoComplete="tel" placeholder="261 555 1234" /></label>
            <div className="form__fila">
              <label>Fecha de nacimiento<input name="nacimiento" type="date" required min="1920-01-01" autoComplete="bday" /></label>
              <label>Faixa
                <select name="faixa" defaultValue="blanca">
                  {FAIXAS.map(c => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </label>
            </div>
          </>
        )}
        <label>Mail<input name="email" type="email" required autoComplete="email" /></label>
        {modo !== 'olvide' && (
          <label>Contraseña<input name="password" type="password" required autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} /></label>
        )}
        <p className="form__error" role="alert">{error}</p>
        {aviso && <p className="form__aviso" role="status">{aviso}</p>}
        <button className="btn btn--rojo" disabled={enviando}>
          {enviando ? 'Un momento…' : BOTONES[modo]}
        </button>
      </form>

      <div className="ingreso__otros">
        {modo === 'entrar'
          ? <><button onClick={() => cambiar('registro')}>Soy nuevo, crear mi cuenta</button><button onClick={() => cambiar('olvide')}>Olvidé mi contraseña</button></>
          : <button onClick={() => cambiar('entrar')}>Ya tengo cuenta, entrar</button>}
      </div>
    </div>
  )
}
