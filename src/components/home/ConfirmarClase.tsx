import { Link } from 'react-router-dom'
import { HORARIOS } from '../../data/contenido'

const DIAS = HORARIOS.map(c => c.dia).join(' y ').replace(/ y (.)/, (_, l: string) => ` y ${l.toLowerCase()}`)
const [PRIMERA] = HORARIOS

/** Botón central debajo de la bandera: se ve al entrar, sin bajar */
export default function ConfirmarClase() {
  return (
    <div className="confirmar">
      <Link to="/ingresar" className="confirmar__btn">Confirmar clase</Link>
      <p>{DIAS} de {PRIMERA.desde} a {PRIMERA.hasta}</p>
    </div>
  )
}
