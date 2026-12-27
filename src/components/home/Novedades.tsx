import { useRef, useState } from 'react'
import { NOVEDADES } from '../../data/contenido'
import type { Novedad } from '../../types'
import ModalFoto from '../ui/ModalFoto'

/** Varias cards a la vez: 3 en escritorio, 2 en tablet, 1 en celular (también se desliza con el dedo). */
export default function Novedades() {
  const pista = useRef<HTMLDivElement>(null)
  const [modal, setModal] = useState<Novedad | null>(null)

  const mover = (sentido: 1 | -1) => {
    const el = pista.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return
    const paso = card.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0')
    const fin = el.scrollWidth - el.clientWidth
    if (sentido === 1 && el.scrollLeft >= fin - 4) el.scrollTo({ left: 0 })
    else if (sentido === -1 && el.scrollLeft <= 4) el.scrollTo({ left: fin })
    else el.scrollBy({ left: sentido * paso })
  }

  if (NOVEDADES.length === 0) return null

  return (
    <section id="novedades" className="novedades">
      <div className="novedades__inner">
        <div className="novedades__cabecera">
          <div>
            <h2 className="titulo">Novedades BJJ</h2>
            <p>Torneos, seminarios y todo lo que pasa en el jiu-jitsu. Tocá una card para leer la nota.</p>
          </div>
          <div className="flechas">
            <button className="flechas__btn" onClick={() => mover(-1)} aria-label="Novedades anteriores"><i className="ph-bold ph-caret-left" aria-hidden="true" /></button>
            <button className="flechas__btn flechas__btn--rojo" onClick={() => mover(1)} aria-label="Novedades siguientes"><i className="ph-bold ph-caret-right" aria-hidden="true" /></button>
          </div>
        </div>

        <div className="novedades__pista" ref={pista}>
          {NOVEDADES.map((n, i) => (
            <button key={`${i}-${n.src}`} className="novedad" onClick={() => setModal(n)}>
              <span className="novedad__foto"><img src={n.src} alt="" loading="lazy" /></span>
              <span className="novedad__cuerpo">
                <span className="novedad__fecha">{n.fecha}</span>
                <strong>{n.titulo}</strong>
                <span>{n.resumen}</span>
                <span className="novedad__leer">Leer la nota</span>
              </span>
            </button>
          ))}
        </div>
      </div>
      <ModalFoto foto={modal} onClose={() => setModal(null)} />
    </section>
  )
}
