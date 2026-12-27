// ============================================
// ÁGUILAS BJJ — Tipos
// ============================================

export interface Foto {
  src: string
  titulo: string
  texto: string
}

export interface Novedad extends Foto {
  fecha: string
  /** Texto corto de la card. `texto` es la nota completa que se lee en el modal. */
  resumen: string
}

export type Dia = 'Lunes' | 'Martes' | 'Miércoles' | 'Jueves' | 'Viernes' | 'Sábado'

export interface Clase {
  id: string
  dia: Dia
  /** Inicio y fin, en formato 24 h: '21:30' */
  desde: string
  hasta: string
}

export type ColorFaixa = 'blanca' | 'azul' | 'roxa' | 'marrom' | 'preta'

// ── Alumnos y clases (base de datos) ─────────────────────────

export type EstadoAlumno = 'pendiente' | 'aprobado' | 'rechazado' | 'baja'

export interface Alumno {
  id: string
  nombre: string
  apellido: string
  celular: string
  fecha_nacimiento: string
  faixa: ColorFaixa
  estado: EstadoAlumno
  autorizacion: boolean
}

/** Clase como la ve el alumno, con su propia respuesta */
export interface ClaseAlumno {
  id: number
  fecha: string
  desde: string
  hasta: string
  suspendida: boolean
  motivo: string | null
  voy: boolean | null
  abierta: boolean
}

export interface Confirmacion {
  voy: boolean
  asistio: boolean | null
  actualizado: string
  alumno: Pick<Alumno, 'id' | 'nombre' | 'apellido' | 'faixa'>
}

/** Clase como la ve el profe, con todas las respuestas */
export interface ClaseProfe {
  id: number
  fecha: string
  desde: string
  hasta: string
  suspendida: boolean
  motivo: string | null
  confirmaciones: Confirmacion[]
}
