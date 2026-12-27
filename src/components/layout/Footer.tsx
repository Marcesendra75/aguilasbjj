import { Link } from 'react-router-dom'
import { DIRECCION, INSTAGRAM, REFERENCIA, linkWhatsapp } from '../../lib/contacto'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <img src="/imagenes/aguila.webp" alt="" width="143" height="120" loading="lazy" />
        <div>
          <strong>Águilas BJJ</strong>
          <p>Brazilian Jiu Jitsu</p>
          <p>{DIRECCION}</p>
          <p>{REFERENCIA}</p>
          <Link to="/donde-estamos">Ver en el mapa</Link>
        </div>
        <div>
          <strong>Contacto</strong>
          <p>Instagram: {INSTAGRAM}</p>
          <a href={linkWhatsapp('Hola! Quiero información de la academia.')} target="_blank" rel="noopener noreferrer">Escribir por WhatsApp</a>
        </div>
      </div>
    </footer>
  )
}
