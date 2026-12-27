import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useSesion } from '../context/SesionContext'
import { supabase } from '../lib/supabase'

/** Llega desde el enlace del mail "Olvidé mi contraseña" (el enlace ya inicia la sesión) */
export default function NuevaClave() {
  const { sesion } = useSesion()
  const navigate = useNavigate()
  const [error, setError] = useState('')

  if (!sesion) {
    return (
      <div className="ingreso">
        <h1 className="titulo titulo--chico">El enlace venció</h1>
        <p className="ingreso__bajada">Pedí uno nuevo desde "Olvidé mi contraseña".</p>
        <Link className="btn btn--rojo" to="/ingresar">Ir al ingreso</Link>
      </div>
    )
  }

  const guardar = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password') ?? '')
    if (password.length < 8) return setError('Elegí una contraseña de 8 caracteres o más.')
    const { error } = await supabase.auth.updateUser({ password })
    if (error) setError('No pudimos guardarla. Tiene que ser distinta de la anterior.')
    else navigate('/ingresar', { replace: true })
  }

  return (
    <div className="ingreso">
      <h1 className="titulo titulo--chico">Elegí tu nueva contraseña</h1>
      <form className="form" onSubmit={guardar}>
        <label>Contraseña nueva<input name="password" type="password" required autoComplete="new-password" /></label>
        <p className="form__error" role="alert">{error}</p>
        <button className="btn btn--rojo">Guardar contraseña</button>
      </form>
    </div>
  )
}
