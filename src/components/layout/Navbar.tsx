import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'

const LINKS = [
  { to: '/#academia',     label: 'Nuestra academia' },
  { to: '/#clases',       label: 'Nuestras clases' },
  { to: '/#profe',        label: 'Nuestro profe' },
  { to: '/#novedades',    label: 'Novedades BJJ' },
  { to: '/horarios',      label: 'Horarios' },
  { to: '/donde-estamos', label: 'Dónde estamos' },
  { to: '/#descuento',    label: 'Descuento QR' },
]

export default function Navbar() {
  const [abierto, setAbierto] = useState(false)
  const location = useLocation()

  useEffect(() => { setAbierto(false) }, [location])

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="navbar__logo">
          <img src="/imagenes/aguila.webp" alt="" width="71" height="60" />
          <span>
            Águilas BJJ
            <small>Brazilian Jiu Jitsu</small>
          </span>
        </Link>

        <Link to="/ingresar" className="navbar__confirmar">Confirmar clase</Link>

        <button
          className="navbar__hamburguesa"
          aria-label={abierto ? 'Cerrar menú' : 'Abrir menú'}
          aria-expanded={abierto}
          aria-controls="menu"
          onClick={() => setAbierto(v => !v)}
        >
          <i className={`ph-bold ${abierto ? 'ph-x' : 'ph-list'}`} aria-hidden="true" />
        </button>

        <nav id="menu" className={`navbar__menu${abierto ? ' navbar__menu--abierto' : ''}`} aria-label="Principal">
          {LINKS.map(({ to, label }) =>
            to.includes('#')
              ? <Link key={to} to={to} className="navbar__link">{label}</Link>
              : <NavLink key={to} to={to} className={({ isActive }) => `navbar__link${isActive ? ' navbar__link--activo' : ''}`}>{label}</NavLink>
          )}
          <Link to="/ingresar" className="navbar__confirmar navbar__confirmar--menu">Confirmar clase</Link>
        </nav>
      </div>
    </header>
  )
}
