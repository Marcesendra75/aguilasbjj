import { lazy, Suspense } from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Layout       from './components/layout/Layout'
import Home         from './pages/Home'
import Horarios     from './pages/Horarios'
import DondeEstamos from './pages/DondeEstamos'
import NotFound     from './pages/NotFound'

// El área privada se descarga solo cuando alguien entra: el sitio público no la carga
const AreaPrivada     = lazy(() => import('./components/layout/AreaPrivada'))
const Ingresar        = lazy(() => import('./pages/Ingresar'))
const NuevaClave      = lazy(() => import('./pages/NuevaClave'))
const Alumno          = lazy(() => import('./pages/Alumno'))
const AdminPanel      = lazy(() => import('./pages/admin/AdminPanel'))
const AdminCalendario = lazy(() => import('./pages/admin/AdminCalendario'))
const AdminAlumnos    = lazy(() => import('./pages/admin/AdminAlumnos'))

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={null}>
        <Routes>
          {/* Alumnos y panel del profe — SIN navbar/footer */}
          <Route element={<AreaPrivada />}>
            <Route path="ingresar"    element={<Ingresar />} />
            <Route path="nueva-clave" element={<NuevaClave />} />
            <Route path="alumno"      element={<Alumno />} />
            <Route path="admin" element={<AdminPanel />}>
              <Route index          element={<AdminCalendario />} />
              <Route path="alumnos" element={<AdminAlumnos />} />
            </Route>
          </Route>

          {/* Sitio público — CON navbar/footer */}
          <Route path="/" element={<Layout />}>
            <Route index                element={<Home />} />
            <Route path="horarios"      element={<Horarios />} />
            <Route path="donde-estamos" element={<DondeEstamos />} />
            <Route path="*"             element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
