// ============================================
// ÁGUILAS BJJ — Consultas a Supabase
// Los permisos los controla la base (supabase/01_alumnos_clases.sql):
// aunque alguien modifique esta página, no puede ver ni tocar lo ajeno.
// ============================================

import { supabase } from '../lib/supabase'
import type { Alumno, ClaseAlumno, ClaseProfe } from '../types'

const MENSAJES: Record<string, string> = {
  clase_suspendida: 'Esta clase está suspendida.',
  clase_empezada:   'La clase ya empezó, no se puede cambiar.',
  sin_permiso:      'Tu cuenta todavía no está aprobada.',
}

const revisar = (error: { message: string } | null): void => {
  if (error) throw new Error(MENSAJES[error.message] ?? 'No pudimos conectarnos. Revisá internet y probá de nuevo.')
}

export const mensajeDe = (e: unknown): string => (e instanceof Error ? e.message : 'Algo salió mal. Probá de nuevo.')

// ── Alumno ────────────────────────────────────────────────────
export async function getProximasClases(): Promise<ClaseAlumno[]> {
  const { data, error } = await supabase.rpc('proximas_clases')
  revisar(error)
  return (data ?? []) as ClaseAlumno[]
}

export async function confirmarClase(clase: number, voy: boolean): Promise<void> {
  const { error } = await supabase.rpc('confirmar_clase', { p_clase: clase, p_voy: voy })
  revisar(error)
}

// ── Profe ─────────────────────────────────────────────────────
export async function getClasesDelMes(desde: string, hasta: string): Promise<ClaseProfe[]> {
  const gen = await supabase.rpc('generar_clases')
  revisar(gen.error)
  const { data, error } = await supabase
    .from('clases')
    .select('id, fecha, desde, hasta, suspendida, motivo, confirmaciones(voy, asistio, actualizado, alumno:alumnos(id, nombre, apellido, faixa))')
    .gte('fecha', desde).lte('fecha', hasta)
    .order('fecha').order('desde')
  revisar(error)
  return (data ?? []) as unknown as ClaseProfe[]
}

export async function suspenderClase(id: number, suspendida: boolean, motivo: string | null): Promise<void> {
  const { error } = await supabase.from('clases').update({ suspendida, motivo }).eq('id', id)
  revisar(error)
}

export async function marcarAsistencia(clase: number, alumno: string, asistio: boolean | null): Promise<void> {
  const { error } = await supabase.from('confirmaciones').update({ asistio }).eq('clase_id', clase).eq('alumno_id', alumno)
  revisar(error)
}

export async function getAlumnos(): Promise<Alumno[]> {
  const { data, error } = await supabase
    .from('alumnos')
    .select('id, nombre, apellido, celular, fecha_nacimiento, faixa, estado, autorizacion')
    .order('apellido').order('nombre')
  revisar(error)
  return (data ?? []) as Alumno[]
}

export async function contarPendientes(): Promise<number> {
  const { data, error } = await supabase.from('alumnos').select('id').eq('estado', 'pendiente')
  revisar(error)
  return data?.length ?? 0
}

export async function actualizarAlumno(id: string, cambios: Partial<Pick<Alumno, 'faixa' | 'estado' | 'autorizacion'>>): Promise<void> {
  const { error } = await supabase.from('alumnos').update(cambios).eq('id', id)
  revisar(error)
}
