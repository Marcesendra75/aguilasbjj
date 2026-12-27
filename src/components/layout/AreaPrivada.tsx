import { Link, Outlet } from 'react-router-dom'
import { SesionProvider, useSesion } from '../../context/SesionContext'
import { hayConexion } from '../../lib/supabase'

function Contenido() {
  const { cargando, sesion, error, recargar, salir } = useSesion()

  return (
    <>
      <header className="barra">
        <Link to="/" className="barra__logo">
          <img src="/imagenes/aguila.webp" alt="" width="57" height="48" />
          Águilas BJJ
        </Link>
        {sesion && <button className="barra__salir" onClick={salir}>Salir</button>}
      </header>
      <main className="area">
        {!hayConexion ? (
          <div className="area__aviso">
            <h1 className="titulo titulo--chico">El ingreso todavía no está habilitado</h1>
            <p>Falta conectar la base de datos: completá el archivo .env y reiniciá el sitio.</p>
          </div>
        ) : cargando ? (
          <p role="status">Cargando…</p>
        ) : error ? (
          <div className="area__aviso">
            <p>No pudimos cargar tu cuenta. Revisá internet y probá de nuevo.</p>
            <button className="btn btn--rojo" onClick={recargar}>Reintentar</button>
          </div>
        ) : <Outlet />}
      </main>
    </>
  )
}

/** Marco de ingreso, alumnos y panel del profe: sin navbar ni footer del sitio */
export default function AreaPrivada() {
  return <SesionProvider><Contenido /></SesionProvider>
}
