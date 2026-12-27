import { Link } from 'react-router-dom'
import { DIAS, EDAD_MINIMA, HORARIOS } from '../data/contenido'
import CuponPrueba from '../components/ui/CuponPrueba'

export default function Horarios() {
  return (
    <div className="pagina">
      <h1 className="titulo">Nuestros horarios</h1>
      <p className="pagina__bajada">
        Entrenamos a partir de los {EDAD_MINIMA} años. Si es tu primera vez, vení con ropa cómoda.
      </p>

      <div className="semana">
        {DIAS.filter(dia => HORARIOS.some(c => c.dia === dia)).map(dia => (
          <section key={dia} className="semana__dia">
            <h2>{dia}</h2>
            <ul>
              {HORARIOS.filter(c => c.dia === dia).map(c => (
                <li key={c.id} className="clase">
                  <strong>{c.desde} a {c.hasta}</strong>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <div className="ya-entreno">
        <p>¿Ya entrenás con nosotros? Avisanos si venís a la próxima clase.</p>
        <Link className="btn btn--blanco" to="/ingresar">Confirmar clase</Link>
      </div>

      <CuponPrueba />
    </div>
  )
}
