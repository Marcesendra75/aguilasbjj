// ============================================
// ÁGUILAS BJJ — Cupones con QR
// Se dibujan en canvas y se bajan como PNG
// (misma librería que la credencial de SEOSEP)
// ============================================

import qrcode from 'qrcode-generator'
import { DIRECCION, REFERENCIA } from './contacto'

export interface Cupon {
  /** Texto grande de la imagen, en dos líneas */
  lineas: [string, string]
  /** Aclaración debajo */
  detalle: string
  codigo: string
  archivo: string
}

// Paso 1: la primera semana, gratis (se descarga en Horarios)
export const CUPON_PRUEBA: Cupon = {
  lineas: ['Una semana', 'sin cargo'],
  detalle: 'Para tu primera semana de clases',
  codigo: 'SEMANAGRATIS',
  archivo: 'semana-gratis-aguilas-bjj.png',
}

// Paso 2: si se queda, el primer mes con descuento (se descarga en el inicio)
export const CUPON_DESCUENTO: Cupon = {
  lineas: ['50% de descuento', 'por un mes'],
  detalle: 'Para anotarte después de tu semana de prueba',
  codigo: 'AGUILAS50',
  archivo: 'descuento-50-aguilas-bjj.png',
}

function crearQr(cupon: Cupon) {
  const qr = qrcode(0, 'M')
  qr.addData(`Aguilas BJJ - ${cupon.lineas.join(' ')} - Codigo ${cupon.codigo}`)
  qr.make()
  return qr
}

/** Imagen del QR para mostrar en la página */
export const imagenQr = (cupon: Cupon): string => crearQr(cupon).createDataURL(8, 16)

export function descargarCupon(cupon: Cupon): void {
  const W = 1080, H = 1500, LADO = 660
  const canvas = document.createElement('canvas')
  canvas.width = W; canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  const texto = (t: string, y: number, fuente: string) => {
    ctx.font = fuente
    ctx.fillText(t, W / 2, y, W - 100)
  }
  const TITULO = '"Barlow Condensed", sans-serif'

  ctx.fillStyle = '#000';    ctx.fillRect(0, 0, W, H)
  ctx.fillStyle = '#d70204'; ctx.fillRect(0, 0, W, 430)
  ctx.textAlign = 'center'
  ctx.fillStyle = '#fff'
  texto('Águilas BJJ', 100, `italic 800 64px ${TITULO}`)
  texto(cupon.lineas[0], 245, `italic 800 140px ${TITULO}`)
  texto(cupon.lineas[1], 380, `italic 800 140px ${TITULO}`)

  // QR sobre fondo blanco con margen, para que cualquier celular lo lea
  const qr = crearQr(cupon)
  const x0 = (W - LADO) / 2, y0 = 520
  ctx.fillRect(x0 - 40, y0 - 40, LADO + 80, LADO + 80)
  const n = qr.getModuleCount()
  const c = LADO / n
  ctx.fillStyle = '#000'
  for (let f = 0; f < n; f++)
    for (let k = 0; k < n; k++)
      if (qr.isDark(f, k)) ctx.fillRect(Math.floor(x0 + k * c), Math.floor(y0 + f * c), Math.ceil(c), Math.ceil(c))

  ctx.fillStyle = '#fff'
  texto(cupon.detalle, 1300, '600 44px Barlow, sans-serif')
  texto(`Código ${cupon.codigo}`, 1360, '400 38px Barlow, sans-serif')
  texto(`${DIRECCION}. ${REFERENCIA}`, 1430, '400 36px Barlow, sans-serif')

  canvas.toBlob(blob => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = cupon.archivo
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 10000)
  }, 'image/png')
}
