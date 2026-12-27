import { useEffect, useRef } from 'react'
import type { Foto } from '../../types'

interface Props {
  foto: (Foto & { fecha?: string }) | null
  onClose: () => void
}

/** Modal grande con <dialog>: el navegador ya resuelve la tecla Escape y el foco. */
export default function ModalFoto({ foto, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    if (!foto) return
    ref.current?.showModal()
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [foto])

  if (!foto) return null

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={foto.titulo}
      onClose={onClose}
      onClick={e => { if (e.target === e.currentTarget) ref.current?.close() }}
    >
      <div className="modal__caja">
        <img src={foto.src} alt={foto.titulo} className="modal__img" />
        <div className="modal__texto">
          {foto.fecha && <p className="modal__fecha">{foto.fecha}</p>}
          <h3>{foto.titulo}</h3>
          <p>{foto.texto}</p>
        </div>
        <button className="modal__cerrar" onClick={() => ref.current?.close()} aria-label="Cerrar">
          <i className="ph-bold ph-x" aria-hidden="true" />
        </button>
      </div>
    </dialog>
  )
}
