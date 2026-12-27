import { linkWhatsapp } from '../../lib/contacto'

export default function WaFloat() {
  return (
    <a
      className="wa-float"
      href={linkWhatsapp('Hola! Quiero información sobre las clases de jiu-jitsu.')}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escribinos por WhatsApp"
    >
      <i className="ph-bold ph-whatsapp-logo" aria-hidden="true" />
    </a>
  )
}
