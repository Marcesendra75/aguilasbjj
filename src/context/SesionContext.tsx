import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { hayConexion, supabase } from '../lib/supabase'
import type { Alumno } from '../types'

interface Sesion {
  cargando: boolean
  sesion: Session | null
  esProfe: boolean
  alumno: Alumno | null
  error: boolean
  recargar: () => void
  salir: () => Promise<void>
}

const Contexto = createContext<Sesion | null>(null)

export function SesionProvider({ children }: { children: ReactNode }) {
  const [sesion, setSesion]     = useState<Session | null>(null)
  const [esProfe, setEsProfe]   = useState(false)
  const [alumno, setAlumno]     = useState<Alumno | null>(null)
  const [error, setError]       = useState(false)
  const [cargando, setCargando] = useState(hayConexion)
  const [version, setVersion]   = useState(0)
  const [lista, setLista]       = useState(false)

  useEffect(() => {
    if (!hayConexion) return
    const { data } = supabase.auth.onAuthStateChange((_evento, s) => { setSesion(s); setLista(true) })
    return () => data.subscription.unsubscribe()
  }, [])

  const usuario = sesion?.user.id
  useEffect(() => {
    if (!lista) return
    let vivo = true
    setError(false)
    if (!usuario) { setEsProfe(false); setAlumno(null); setCargando(false); return }
    setCargando(true)
    Promise.all([
      supabase.rpc('es_profe'),
      supabase.from('alumnos').select('*').eq('id', usuario).maybeSingle(),
    ]).then(([profe, ficha]) => {
      if (!vivo) return
      setError(Boolean(profe.error || ficha.error))
      setEsProfe(profe.data === true)
      setAlumno((ficha.data as Alumno | null) ?? null)
      setCargando(false)
    })
    return () => { vivo = false }
  }, [usuario, lista, version])

  const recargar = useCallback(() => setVersion(v => v + 1), [])
  const salir = useCallback(async () => { await supabase.auth.signOut({ scope: 'local' }) }, [])

  return (
    <Contexto.Provider value={{ cargando, sesion, esProfe, alumno, error, recargar, salir }}>
      {children}
    </Contexto.Provider>
  )
}

export function useSesion(): Sesion {
  const c = useContext(Contexto)
  if (!c) throw new Error('useSesion se usa dentro de SesionProvider')
  return c
}
