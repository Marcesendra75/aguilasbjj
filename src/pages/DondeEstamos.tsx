import { Link } from 'react-router-dom'
import MapaAcademia from '../components/ui/MapaAcademia'
import { HORARIOS } from '../data/contenido'
import { DIRECCION, REFERENCIA, UBICACION } from '../lib/contacto'

export default function DondeEstamos() {
  const ruta = UBICACION
    ? `https://www.google.com/maps/dir/?api=1&destination=${UBICACION[0]},${UBICACION[1]}`
    : null

  return (
    <div className="pagina">
      <h1 className="titulo">Dónde estamos</h1>
      <div className="ubicacion">
        <MapaAcademia />
        <div className="ubicacion__datos">
          <div>
            <h2>Dirección</h2>
            <p>{DIRECCION}</p>
            <p>{REFERENCIA}</p>
          </div>
          <div>
            <h2>Horarios</h2>
            {HORARIOS.map(c => <p key={c.id}>{c.dia} de {c.desde} a {c.hasta}</p>)}
          </div>
          <div className="ubicacion__botones">
            {ruta && <a className="btn btn--rojo" href={ruta} target="_blank" rel="noopener noreferrer">Cómo llegar con Google Maps</a>}
            <Link className="btn btn--negro" to="/horarios">Nuestros horarios</Link>
          </div>
        </div>
      </div>
    </div>
  )
}
