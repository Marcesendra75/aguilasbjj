import { Link } from 'react-router-dom'
import { CUPON_DESCUENTO, descargarCupon, imagenQr } from '../../lib/cupones'

const QR = imagenQr(CUPON_DESCUENTO)

export default function DescuentoQr() {
  return (
    <section id="descuento" className="descuento">
      <div className="descuento__inner">
        <img className="descuento__qr" src={QR} alt="Código QR del descuento" />
        <div>
          <h2 className="titulo titulo--chico">50% de descuento por un mes</h2>
          <p>Descargá el QR en el celular y mostralo en la academia cuando te anotes.</p>
          <div className="descuento__botones">
            <button className="btn btn--negro" onClick={() => descargarCupon(CUPON_DESCUENTO)}>Descargar QR</button>
            <Link className="btn btn--linea" to="/horarios#cupon">Primero quiero probar gratis</Link>
          </div>
        </div>
      </div>
    </section>
  )
}
