import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <div className="pagina">
      <h1 className="titulo">Esta página no existe</h1>
      <p className="pagina__bajada">Puede que el enlace esté mal escrito o que la hayamos movido.</p>
      <Link className="btn btn--rojo" to="/">Volver al inicio</Link>
    </div>
  )
}
