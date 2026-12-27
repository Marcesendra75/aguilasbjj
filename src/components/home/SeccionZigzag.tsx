import type { ReactNode } from 'react'
import type { Foto } from '../../types'
import Carrusel from '../ui/Carrusel'

interface Props {
  id: string
  titulo: string
  fotos: Foto[]
  /** true: carrusel a la izquierda, fondo plateado y bordes en diagonal */
  invertida?: boolean
  children: ReactNode
}

export default function SeccionZigzag({ id, titulo, fotos, invertida = false, children }: Props) {
  return (
    <section id={id} className={`zigzag${invertida ? ' zigzag--invertida' : ''}`}>
      <div className="zigzag__inner">
        <div className="zigzag__texto">
          <h2 className="titulo">{titulo}</h2>
          {children}
        </div>
        <Carrusel fotos={fotos} />
      </div>
    </section>
  )
}
