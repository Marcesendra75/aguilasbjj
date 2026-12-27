import { createClient } from '@supabase/supabase-js'

const url   = import.meta.env.VITE_SUPABASE_URL  as string | undefined
const clave = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

// Si falta el .env, el sitio público funciona igual y el ingreso avisa que no está conectado.
export const hayConexion = Boolean(url && clave)

export const supabase = createClient(url || 'https://sin-configurar.supabase.co', clave || 'sin-configurar')
