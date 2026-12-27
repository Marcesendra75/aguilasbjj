// Las fechas de la base llegan como 'AAAA-MM-DD'. Se leen al mediodía para que
// el huso horario nunca las corra al día anterior.
const leer = (iso: string): Date => new Date(`${iso}T12:00:00`)

const mayuscula = (t: string): string => t.charAt(0).toUpperCase() + t.slice(1)

export const aIso = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`

/** 'Miércoles 30 de diciembre' */
export const fechaLarga = (iso: string): string =>
  mayuscula(leer(iso).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(',', ''))

/** 'Hoy 14:05', 'Ayer 21:10' o '24/12 18:30' */
export const cuando = (instante: string): string => {
  const d = new Date(instante), h = new Date()
  const ayer = new Date(h.getFullYear(), h.getMonth(), h.getDate() - 1)
  const dia = aIso(d) === aIso(h) ? 'Hoy' : aIso(d) === aIso(ayer) ? 'Ayer' : `${d.getDate()}/${d.getMonth() + 1}`
  return `${dia} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

export const mesYAnio = (d: Date): string =>
  mayuscula(d.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }))

/** '21:30:00' → '21:30' */
export const hora = (h: string): string => h.slice(0, 5)

export const edad = (nacimiento: string): number => {
  const n = leer(nacimiento), h = new Date()
  const cumplio = h.getMonth() > n.getMonth() || (h.getMonth() === n.getMonth() && h.getDate() >= n.getDate())
  return h.getFullYear() - n.getFullYear() - (cumplio ? 0 : 1)
}
