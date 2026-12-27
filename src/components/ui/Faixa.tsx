import type { ColorFaixa } from '../../types'

/** Cinturón dibujado con SASS. Los colores salen del mapa $faixas en _variables.scss */
export default function Faixa({ color }: { color: ColorFaixa }) {
  return (
    <div className={`faixa faixa--${color}`}>
      <span className="faixa__tela" aria-hidden="true" />
      <span className="faixa__nombre">Faixa {color}</span>
    </div>
  )
}
