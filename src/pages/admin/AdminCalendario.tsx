import { useCallback, useEffect, useMemo, useState } from 'react'
import { getAlumnos, getClasesDelMes, marcarAsistencia, mensajeDe, suspenderClase } from '../../hooks/useAlumnosDB'
import { aIso, fechaLarga, hora, mesYAnio } from '../../lib/fechas'
import type { Alumno, ClaseProfe, Confirmacion } from '../../types'
import VanConfirmando from './VanConfirmando'

const DIAS = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do']
const van = (c: ClaseProfe): Confirmacion[] => c.confirmaciones.filter(x => x.voy)

export default function AdminCalendario() {
  const [mes, setMes]       = useState(() => { const h = new Date(); return new Date(h.getFullYear(), h.getMonth(), 1) })
  const [clases, setClases] = useState<ClaseProfe[]>([])
  const [elegida, setElegida] = useState<number | null>(null)
  const [motivo, setMotivo] = useState('')
  const [error, setError]   = useState('')
  const [cargando, setCargando] = useState(true)
  const hoy = aIso(new Date())

  const desde = aIso(mes)
  const hasta = aIso(new Date(mes.getFullYear(), mes.getMonth() + 1, 0))

  const cargar = useCallback(async () => {
    try { setClases(await getClasesDelMes(desde, hasta)); setError('') }
    catch (e) { setError(mensajeDe(e)) }
    finally { setCargando(false) }
  }, [desde, hasta])

  useEffect(() => {
    let vivo = true
    setCargando(true)
    getClasesDelMes(desde, hasta).then(l => {
      if (!vivo) return
      setClases(l); setError('')
      // Abre directo la próxima clase del mes
      setElegida((l.find(c => c.fecha >= hoy) ?? l[l.length - 1])?.id ?? null)
    }).catch(e => vivo && setError(mensajeDe(e))).finally(() => vivo && setCargando(false))
    return () => { vivo = false }
  }, [desde, hasta, hoy])

  useEffect(() => {
    window.addEventListener('focus', cargar)
    return () => window.removeEventListener('focus', cargar)
  }, [cargar])

  // Lista de abajo: siempre las próximas 4 semanas, sin importar el mes que se mire
  const [proximas, setProximas] = useState<ClaseProfe[]>([])
  const [aprobados, setAprobados] = useState<Alumno[]>([])
  useEffect(() => {
    let vivo = true
    const h = new Date()
    Promise.all([
      getClasesDelMes(aIso(h), aIso(new Date(h.getFullYear(), h.getMonth(), h.getDate() + 28))),
      getAlumnos(),
    ]).then(([l, a]) => {
      if (!vivo) return
      setProximas(l)
      setAprobados(a.filter(x => x.estado === 'aprobado'))
    }).catch(e => { if (vivo) setError(mensajeDe(e)) })
    return () => { vivo = false }
  }, [clases])

  const dias = useMemo(() => {
    const huecos = (mes.getDay() + 6) % 7
    const total = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
    return [...Array<null>(huecos).fill(null), ...Array.from({ length: total }, (_, i) => aIso(new Date(mes.getFullYear(), mes.getMonth(), i + 1)))]
  }, [mes])

  const mover = (n: number) => { setClases([]); setElegida(null); setMes(m => new Date(m.getFullYear(), m.getMonth() + n, 1)) }
  const hacer = async (accion: Promise<void>) => {
    try { await accion; await cargar() } catch (e) { setError(mensajeDe(e)) }
  }

  const clase = clases.find(c => c.id === elegida)
  const confirmados = clase ? van(clase) : []
  const sinResponder = clase && !clase.suspendida && clase.fecha >= hoy
    ? aprobados.filter(a => !clase.confirmaciones.some(x => x.alumno.id === a.id))
    : []
  const faltan = clase ? clase.confirmaciones.filter(x => !x.voy) : []

  return (
    <>
      <div className="agenda">
        <section aria-label="Calendario">
          <div className="agenda__mes">
            <button onClick={() => mover(-1)} aria-label="Mes anterior"><i className="ph-bold ph-caret-left" aria-hidden="true" /></button>
            <h1>{mesYAnio(mes)}</h1>
            <button onClick={() => mover(1)} aria-label="Mes siguiente"><i className="ph-bold ph-caret-right" aria-hidden="true" /></button>
          </div>
          <div className="agenda__grilla">
            {DIAS.map(d => <span key={d} className="agenda__semana">{d}</span>)}
            {dias.map((d, i) => {
              if (!d) return <span key={`h${i}`} />
              const c = clases.find(x => x.fecha === d)
              const numero = Number(d.slice(8))
              if (!c) return <span key={d} className={`agenda__dia${d === hoy ? ' agenda__dia--hoy' : ''}`}>{numero}</span>
              return (
                <button
                  key={d}
                  className={`agenda__dia agenda__dia--clase${c.suspendida ? ' agenda__dia--suspendida' : ''}${c.id === elegida ? ' agenda__dia--elegido' : ''}`}
                  aria-pressed={c.id === elegida}
                  aria-label={`${fechaLarga(d)}, ${c.suspendida ? 'suspendida' : `${van(c).length} confirmados`}`}
                  onClick={() => { setElegida(c.id); setMotivo('') }}
                >
                  {numero}
                  <strong>{c.suspendida ? '—' : van(c).length}</strong>
                </button>
              )
            })}
          </div>
          <p className="agenda__ayuda">El número grande es la cantidad de confirmados.</p>
        </section>

        <section className="lista" aria-label="Confirmados de la clase">
          <p className="form__error" role="alert">{error}</p>
          {!clase ? <p>{cargando ? 'Cargando…' : 'No hay clases en este mes.'}</p> : (
            <>
              <h2>{fechaLarga(clase.fecha)}</h2>
              <p>{hora(clase.desde)} a {hora(clase.hasta)}</p>

              {clase.suspendida ? (
                <>
                  <p className="lista__total">Clase suspendida{clase.motivo ? `: ${clase.motivo}` : ''}</p>
                  <button className="btn btn--blanco" onClick={() => hacer(suspenderClase(clase.id, false, null))}>Volver a activarla</button>
                </>
              ) : (
                <p className="lista__total">{confirmados.length === 1 ? '1 confirmado' : `${confirmados.length} confirmados`}</p>
              )}

              <ul>
                {confirmados.map(({ alumno: a, asistio }) => (
                  <li key={a.id}>
                    <span className={`cinta cinta--${a.faixa}`} title={`Faixa ${a.faixa}`} />
                    <span className="lista__nombre">{a.nombre} {a.apellido}</span>
                    {clase.fecha <= hoy && !clase.suspendida && (
                      <label className="lista__vino">
                        <input type="checkbox" checked={asistio === true} onChange={e => hacer(marcarAsistencia(clase.id, a.id, e.target.checked ? true : null))} />
                        Vino
                      </label>
                    )}
                  </li>
                ))}
              </ul>
              {faltan.length > 0 && <p className="lista__no">No vienen: {faltan.map(x => `${x.alumno.nombre} ${x.alumno.apellido}`).join(', ')}</p>}
              {sinResponder.length > 0 && <p className="lista__no">Sin responder: {sinResponder.map(a => `${a.nombre} ${a.apellido}`).join(', ')}</p>}

              {!clase.suspendida && clase.fecha >= hoy && (
                <form className="lista__suspender" onSubmit={e => { e.preventDefault(); hacer(suspenderClase(clase.id, true, motivo.trim() || null)) }}>
                  <label>Motivo (opcional)<input value={motivo} onChange={e => setMotivo(e.target.value)} maxLength={120} placeholder="Feriado" /></label>
                  <button className="btn btn--linea">Suspender esta clase</button>
                </form>
              )}
            </>
          )}
        </section>
      </div>
      <VanConfirmando clases={proximas} />
    </>
  )
}
