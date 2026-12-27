import { useCallback, useEffect, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useSesion } from '../context/SesionContext'
import { confirmarClase, getProximasClases, mensajeDe } from '../hooks/useAlumnosDB'
import { linkWhatsapp } from '../lib/contacto'
import { fechaLarga, hora } from '../lib/fechas'
import type { ClaseAlumno } from '../types'

const ESPERA: Record<string, [string, string]> = {
  pendiente: ['Tu cuenta está en revisión', 'El profe tiene que aprobarla. Cuando lo haga, entrá de nuevo y vas a ver las clases acá.'],
  rechazado: ['Tu cuenta no fue aprobada', 'Si creés que es un error, escribile al profe.'],
  baja:      ['Tu cuenta está dada de baja', 'Si querés volver a entrenar, escribile al profe.'],
}

export default function AlumnoPage() {
  const { sesion, esProfe, alumno, recargar } = useSesion()
  const aprobado = alumno?.estado === 'aprobado'
  const [clases, setClases]     = useState<ClaseAlumno[] | null>(null)
  const [error, setError]       = useState('')
  const [guardando, setGuardando] = useState<number | null>(null)

  const cargar = useCallback(() => {
    getProximasClases().then(c => { setClases(c); setError('') }).catch(e => setError(mensajeDe(e)))
  }, [])

  // Al volver a la pestaña se actualiza: puede haber una clase suspendida
  useEffect(() => {
    if (!aprobado) return
    cargar()
    window.addEventListener('focus', cargar)
    return () => window.removeEventListener('focus', cargar)
  }, [aprobado, cargar])

  if (!sesion) return <Navigate to="/ingresar" replace />
  if (esProfe) return <Navigate to="/admin" replace />

  if (!alumno || !aprobado) {
    const [titulo, texto] = ESPERA[alumno?.estado ?? 'rechazado']
    return (
      <div className="ingreso">
        <h1 className="titulo titulo--chico">{titulo}</h1>
        <p className="ingreso__bajada">{texto}</p>
        <div className="ingreso__botones">
          <button className="btn btn--rojo" onClick={recargar}>Ver si ya me aprobaron</button>
          <a className="btn btn--linea" href={linkWhatsapp('Hola profe! Me registré en la página de Águilas BJJ.')} target="_blank" rel="noopener noreferrer">Escribirle al profe</a>
        </div>
      </div>
    )
  }

  const responder = async (c: ClaseAlumno, voy: boolean) => {
    setGuardando(c.id); setError('')
    try {
      await confirmarClase(c.id, voy)
      setClases(l => l?.map(x => x.id === c.id ? { ...x, voy } : x) ?? l)
    } catch (e) {
      cargar()
      setError(mensajeDe(e))
    } finally {
      setGuardando(null)
    }
  }

  return (
    <div className="ingreso">
      <h1 className="titulo titulo--chico">Hola, {alumno.nombre}. ¿Venís a entrenar?</h1>
      <p className="form__error" role="alert">{error}</p>
      {!clases && !error && <p role="status">Cargando clases…</p>}
      {clases?.length === 0 && <p>No hay clases programadas.</p>}

      <ul className="voy">
        {clases?.map(c => (
          <li key={c.id} className={`voy__clase${c.suspendida ? ' voy__clase--suspendida' : ''}`}>
            <h2>{fechaLarga(c.fecha)}</h2>
            <p>{hora(c.desde)} a {hora(c.hasta)}</p>
            {c.suspendida ? (
              <p className="voy__motivo">Sin clase{c.motivo ? `: ${c.motivo}` : ''}</p>
            ) : !c.abierta ? (
              <p className="voy__motivo">La clase ya empezó. {c.voy ? 'Confirmaste que ibas.' : ''}</p>
            ) : (
              <div className="voy__botones">
                <button className={`voy__btn${c.voy === true ? ' voy__btn--si' : ''}`} aria-pressed={c.voy === true} disabled={guardando === c.id} onClick={() => responder(c, true)}>Voy</button>
                <button className={`voy__btn${c.voy === false ? ' voy__btn--no' : ''}`} aria-pressed={c.voy === false} disabled={guardando === c.id} onClick={() => responder(c, false)}>No voy</button>
              </div>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
