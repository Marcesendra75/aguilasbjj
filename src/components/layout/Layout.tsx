import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Navbar  from './Navbar'
import Footer  from './Footer'
import WaFloat from '../ui/WaFloat'

const SITIO = 'Águilas BJJ'
const TITULOS: Record<string, string> = {
  '/':              `${SITIO} | Brazilian Jiu Jitsu`,
  '/horarios':      `Nuestros horarios | ${SITIO}`,
  '/donde-estamos': `Dónde estamos | ${SITIO}`,
}

export default function Layout() {
  const { pathname, hash, key } = useLocation()

  // Título de la pestaña según la página (sin la barra final, si la hubiera)
  useEffect(() => {
    document.title = TITULOS[pathname.replace(/(.)\/$/, '$1')] ?? `Página no encontrada | ${SITIO}`
  }, [pathname])

  // React Router no baja solo hasta las secciones (/#clases) ni vuelve arriba al cambiar de página
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
    else window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, hash, key])

  return (
    <>
      <Navbar />
      <main><Outlet /></main>
      <Footer />
      <WaFloat />
    </>
  )
}
