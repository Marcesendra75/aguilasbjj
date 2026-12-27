import { useCallback, useEffect, useState } from 'react'
import { Link, Navigate, NavLink, Outlet, useLocation } from 'react-router-dom'
import { useSesion } from '../../context/SesionContext'
import { contarPendientes } from '../../hooks/useAlumnosDB'

const clase = ({ isActive }: { isActive: boolean }) => `panel__tab${isActive ? ' panel__tab--activa' : ''}`

/** Panel del profe. La base además rechaza cualquier consulta de quien no sea profe. */
export default function AdminPanel() {
  const { sesion, esProfe } = useSesion()
  const { pathname } = useLocation()
  const [pendientes, setPendientes] = useState(0)

  // Si falla no se muestra el aviso: la pestaña de alumnos ya informa el error
  const contar = useCallback(() => { contarPendientes().then(setPendientes).catch(() => {}) }, [])

  useEffect(() => {
    if (!esProfe) return
    contar()
    window.addEventListener('focus', contar)
    return () => window.removeEventListener('focus', contar)
  }, [esProfe, pathname, contar])

  if (!sesion) return <Navigate to="/ingresar" replace />
  if (!esProfe) return <Navigate to="/alumno" replace />

  return (
    <div className="panel">
      <nav className="panel__tabs" aria-label="Panel del profe">
        <NavLink to="/admin" end className={clase}>Clases</NavLink>
        <NavLink to="/admin/alumnos" className={clase}>
          Alumnos{pendientes > 0 && <span className="panel__cuenta" aria-label={`${pendientes} por aprobar`}>{pendientes}</span>}
        </NavLink>
      </nav>

      {pendientes > 0 && pathname !== '/admin/alumnos' && (
        <div className="panel__aviso">
          <p>{pendientes === 1 ? 'Hay 1 alumno nuevo esperando tu aprobación' : `Hay ${pendientes} alumnos nuevos esperando tu aprobación`}</p>
          <Link className="btn btn--rojo" to="/admin/alumnos">Ver y aprobar</Link>
        </div>
      )}

      <Outlet context={contar} />
    </div>
  )
}
