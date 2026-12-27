import { useState } from 'react'
import type { Foto } from '../../types'
import ModalFoto from './ModalFoto'

/** Card grande con descripción, flechas y miniaturas debajo. Click en la foto → modal. */
export default function Carrusel({ fotos }: { fotos: Foto[] }) {
  const [i, setI] = useState(0)
  const [modal, setModal] = useState<Foto | null>(null)
  const actual = fotos[i]
  const mover = (paso: number) => setI(v => (v + paso + fotos.length) % fotos.length)

  if (!actual) return null

  return (
    <div className="carrusel">
      <div className="carrusel__card">
        <button className="carrusel__foto" onClick={() => setModal(actual)} aria-label={`Ver en grande: ${actual.titulo}`}>
          <img src={actual.src} alt={actual.titulo} />
        </button>
        <div className="carrusel__pie">
          <div aria-live="polite">
            <h3>{actual.titulo}</h3>
            <p>{actual.texto}</p>
          </div>
          <div className="flechas">
            <button className="flechas__btn" onClick={() => mover(-1)} aria-label="Foto anterior"><i className="ph-bold ph-caret-left" aria-hidden="true" /></button>
            <button className="flechas__btn flechas__btn--rojo" onClick={() => mover(1)} aria-label="Foto siguiente"><i className="ph-bold ph-caret-right" aria-hidden="true" /></button>
          </div>
        </div>
      </div>

      <div className="carrusel__miniaturas">
        {fotos.map((f, n) => (
          <button
            key={`${n}-${f.src}`}
            className={`carrusel__mini${n === i ? ' carrusel__mini--activa' : ''}`}
            onClick={() => setI(n)}
            aria-label={f.titulo}
            aria-current={n === i}
          >
            <img src={f.src} alt="" loading="lazy" />
          </button>
        ))}
      </div>

      <ModalFoto foto={modal} onClose={() => setModal(null)} />
    </div>
  )
}
