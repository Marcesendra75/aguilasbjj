import { cuando, fechaLarga } from '../../lib/fechas'
import type { ClaseProfe } from '../../types'

const MAXIMO = 20

/** Las últimas respuestas de los alumnos, de la más nueva a la más vieja */
export default function VanConfirmando({ clases }: { clases: ClaseProfe[] }) {
  const respuestas = clases
    .filter(c => !c.suspendida)
    .flatMap(c => c.confirmaciones.map(x => ({ ...x, clase: c })))
    .sort((a, b) => b.actualizado.localeCompare(a.actualizado))
    .slice(0, MAXIMO)

  return (
    <section className="van" aria-label="Van confirmando">
      <h2>Van confirmando</h2>
      {respuestas.length === 0 ? <p>Todavía no respondió nadie para las próximas clases.</p> : (
        <ul>
          {respuestas.map(r => (
            <li key={`${r.clase.id}-${r.alumno.id}`}>
              <span className={`cinta cinta--${r.alumno.faixa}`} title={`Faixa ${r.alumno.faixa}`} />
              <span className="van__nombre">{r.alumno.nombre} {r.alumno.apellido}</span>
              <span className={`van__voy${r.voy ? ' van__voy--si' : ''}`}>{r.voy ? 'Va' : 'No va'}</span>
              <span className="van__clase">{fechaLarga(r.clase.fecha)}</span>
              <span className="van__hora">{cuando(r.actualizado)}</span>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
