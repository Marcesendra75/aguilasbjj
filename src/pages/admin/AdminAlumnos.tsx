import { useCallback, useEffect, useState } from 'react'
import { useOutletContext } from 'react-router-dom'
import { actualizarAlumno, getAlumnos, mensajeDe } from '../../hooks/useAlumnosDB'
import { edad } from '../../lib/fechas'
import type { Alumno, ColorFaixa, EstadoAlumno } from '../../types'

const FAIXAS: ColorFaixa[] = ['blanca', 'azul', 'roxa', 'marrom', 'preta']
const GRUPOS: { estado: EstadoAlumno; titulo: string; acciones: [EstadoAlumno, string][] }[] = [
  { estado: 'pendiente', titulo: 'Esperan tu aprobación', acciones: [['aprobado', 'Aprobar'], ['rechazado', 'Rechazar']] },
  { estado: 'aprobado',  titulo: 'Alumnos',               acciones: [['baja', 'Dar de baja']] },
  { estado: 'baja',      titulo: 'Dados de baja',         acciones: [['aprobado', 'Reactivar']] },
  { estado: 'rechazado', titulo: 'Rechazados',            acciones: [['aprobado', 'Aprobar']] },
]

export default function AdminAlumnos() {
  const avisarCambio = useOutletContext<() => void>()
  const [alumnos, setAlumnos] = useState<Alumno[] | null>(null)
  const [error, setError]     = useState('')

  const cargar = useCallback(async () => {
    try { setAlumnos(await getAlumnos()); setError('') } catch (e) { setError(mensajeDe(e)) }
  }, [])
  // Al volver a la pestaña se actualiza: puede haberse registrado alguien
  useEffect(() => {
    cargar()
    window.addEventListener('focus', cargar)
    return () => window.removeEventListener('focus', cargar)
  }, [cargar])

  const cambiar = async (a: Alumno, cambios: Partial<Pick<Alumno, 'faixa' | 'estado' | 'autorizacion'>>) => {
    try {
      await actualizarAlumno(a.id, cambios)
      setAlumnos(l => l?.map(x => x.id === a.id ? { ...x, ...cambios } : x) ?? l)
      setError('')
      avisarCambio()
    } catch (e) { setError(mensajeDe(e)) }
  }

  return (
    <div className="fichas">
      <p className="form__error" role="alert">{error}</p>
      {!alumnos && !error && <p role="status">Cargando…</p>}
      {alumnos?.length === 0 && <p>Todavía no se registró nadie. Pasales el enlace de ingreso para que creen su cuenta.</p>}

      {GRUPOS.map(({ estado, titulo, acciones }) => {
        const lista = alumnos?.filter(a => a.estado === estado) ?? []
        if (lista.length === 0) return null
        return (
          <section key={estado}>
            <h2>{titulo} ({lista.length})</h2>
            <ul>
              {lista.map(a => {
                const anios = edad(a.fecha_nacimiento)
                return (
                  <li key={a.id} className="ficha">
                    <div className="ficha__datos">
                      <strong>{a.apellido}, {a.nombre}</strong>
                      <span>{anios} años. Celular {a.celular}</span>
                      {anios < 18 && (
                        <label className="ficha__autorizacion">
                          <input type="checkbox" checked={a.autorizacion} onChange={e => cambiar(a, { autorizacion: e.target.checked })} />
                          Es menor: entregó la autorización firmada
                        </label>
                      )}
                    </div>
                    <label className="ficha__faixa">
                      <span className={`cinta cinta--${a.faixa}`} />
                      <select value={a.faixa} aria-label={`Faixa de ${a.nombre}`} onChange={e => cambiar(a, { faixa: e.target.value as ColorFaixa })}>
                        {FAIXAS.map(c => <option key={c} value={c}>Faixa {c}</option>)}
                      </select>
                    </label>
                    <div className="ficha__acciones">
                      {acciones.map(([nuevo, texto]) => (
                        <button key={nuevo} className={`btn ${nuevo === 'aprobado' ? 'btn--rojo' : 'btn--linea'}`} onClick={() => cambiar(a, { estado: nuevo })}>{texto}</button>
                      ))}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}
