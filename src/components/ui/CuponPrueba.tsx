import { Link } from 'react-router-dom'
import { CUPON_PRUEBA, descargarCupon, imagenQr } from '../../lib/cupones'
import { linkWhatsapp } from '../../lib/contacto'

const QR = imagenQr(CUPON_PRUEBA)

/** Cupón de la semana gratis, debajo de los horarios */
export default function CuponPrueba() {
  return (
    <section id="cupon" className="cupon">
      <div className="cupon__texto">
        <h2 className="titulo titulo--chico">¿Querés venir a probar?</h2>
        <p className="cupon__oferta">Descargá tu cupón de una semana sin cargo.</p>
        <p>Mostralo en la academia en tu primera clase.</p>
        <div className="cupon__botones">
          <button className="btn btn--blanco" onClick={() => descargarCupon(CUPON_PRUEBA)}>Descargar cupón</button>
          <a className="btn btn--linea" href={linkWhatsapp('Hola! Quiero ir a probar la semana sin cargo.')} target="_blank" rel="noopener noreferrer">
            Escribir por WhatsApp
          </a>
        </div>
        <p className="cupon__despues">
          ¿Te gustó y te quedás? <Link to="/#descuento">Descargá el 50% de descuento por un mes</Link>
        </p>
      </div>
      <img className="cupon__qr" src={QR} alt="Código QR del cupón de una semana sin cargo" />
    </section>
  )
}
