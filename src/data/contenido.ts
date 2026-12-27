// ============================================
// ÁGUILAS BJJ — Contenido del sitio
// Fotos, textos y horarios. En la etapa del administrador
// estos datos pasan a la base y se cargan desde el panel.
// ============================================

import type { Clase, ColorFaixa, Dia, Foto, Novedad } from '../types'

const M = '/imagenes/muestra'

export const ACADEMIA: Foto[] = [
  { src: `${M}/escudo.webp`, titulo: 'El equipo',     texto: 'Acá va la foto grupal de la academia.' },
  { src: `${M}/cabeza.webp`, titulo: 'Competencias',  texto: 'Acá van las fotos de torneos y podios.' },
  { src: `${M}/garra.webp`,  titulo: 'El tatami',     texto: 'Acá va una foto del lugar donde entrenan.' },
  { src: `${M}/nombre.webp`, titulo: 'Graduaciones',  texto: 'Acá van las entregas de cinturones.' },
  { src: `${M}/trazos.webp`, titulo: 'Seminarios',    texto: 'Acá van los encuentros con invitados.' },
]

export const CLASES: Foto[] = [
  { src: `${M}/kimono.webp`, titulo: 'Miércoles',       texto: 'De 21:30 a 23:00.' },
  { src: `${M}/garra.webp`,  titulo: 'Viernes',         texto: 'De 21:30 a 23:00.' },
  { src: `${M}/cabeza.webp`, titulo: 'Tu primera clase', texto: 'Vení con ropa cómoda, no hace falta experiencia.' },
]

export const PROFE: { nombre: string; historia: string; faixa: ColorFaixa; fotos: Foto[] } = {
  nombre: '[Nombre del profe]',
  historia: '[Tu historia en dos o tres frases: cuándo empezaste, con quién te graduaste y qué buscás transmitir en cada clase.]',
  faixa: 'roxa',
  fotos: [
    { src: `${M}/kimono.webp`, titulo: 'En clase',                texto: 'Acá va una foto tuya enseñando.' },
    { src: `${M}/garra.webp`,  titulo: 'Graduación a faixa roxa', texto: 'Acá va la foto de la entrega del cinturón violeta.' },
    { src: `${M}/cabeza.webp`, titulo: 'Compitiendo',             texto: 'Acá van tus fotos de torneos.' },
    { src: `${M}/escudo.webp`, titulo: 'Con el equipo',           texto: 'Acá va una foto con los alumnos.' },
  ],
}

const NOTA = '[Acá va el texto completo de la novedad: qué pasó, cuándo, dónde y cómo anotarse si corresponde.]'

export const NOVEDADES: Novedad[] = [
  { src: `${M}/trazos.webp`, fecha: '[Fecha]', titulo: 'Próximo torneo',           resumen: 'Dónde es, categorías y cómo anotarte.',     texto: NOTA },
  { src: `${M}/cabeza.webp`, fecha: '[Fecha]', titulo: 'Seminario en la academia', resumen: 'Quién viene y qué se va a trabajar.',       texto: NOTA },
  { src: `${M}/nombre.webp`, fecha: '[Fecha]', titulo: 'Graduaciones',             resumen: 'Quiénes cambiaron de faixa.',               texto: NOTA },
  { src: `${M}/garra.webp`,  fecha: '[Fecha]', titulo: 'Cambios en el reglamento', resumen: 'Qué se puede y qué no en cada categoría.',  texto: NOTA },
]

// ── Horarios ─────────────────────────────────────────────────
export const EDAD_MINIMA = 16

export const DIAS: Dia[] = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

// La página muestra solo los días que tienen clase
export const HORARIOS: Clase[] = [
  { id: 'mie-1', dia: 'Miércoles', desde: '21:30', hasta: '23:00' },
  { id: 'vie-1', dia: 'Viernes',   desde: '21:30', hasta: '23:00' },
]
