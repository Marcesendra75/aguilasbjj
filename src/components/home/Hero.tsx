import { Link } from 'react-router-dom'
import ConfirmarClase from './ConfirmarClase'

export default function Hero() {
  return (
    <section className="hero">
      <img className="hero__bandera" src="/imagenes/bandera.webp" width="1536" height="1024"
           alt="Bandera de Águilas BJJ: un águila con kimono negro y los brazos cruzados" />
      <ConfirmarClase />
      <div className="hero__franja">
        <h1>Brazilian Jiu Jitsu para empezar de cero o para competir</h1>
        <div className="hero__botones">
          <Link to="/#descuento" className="btn btn--blanco">Descargar mi descuento</Link>
          <Link to="/#clases" className="btn btn--linea">Ver las clases</Link>
        </div>
      </div>
    </section>
  )
}
