// ============================================
// ÁGUILAS BJJ — Datos de contacto
// Es el único lugar donde se cargan. Se usan en todo el sitio.
// ============================================

// Formato internacional sin "+" ni espacios: 54 (Argentina) + 9 (celular) + característica + número.
// TODO: cargar el número. Mientras esté vacío, WhatsApp abre sin destinatario.
export const WHATSAPP_NUMERO = ''

export const DIRECCION  = 'José Ingenieros 178, Godoy Cruz'
export const REFERENCIA = 'Casi San Martín Sur'
export const INSTAGRAM = '[usuario]'

// Coordenadas del pin. Si la academia se muda: Google Maps → click derecho sobre el lugar → copiar.
export const UBICACION: [number, number] | null = [-32.939368, -68.849799]

export const linkWhatsapp = (mensaje: string): string =>
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensaje)}`
