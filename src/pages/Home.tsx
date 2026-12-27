import { Link } from 'react-router-dom'
import Hero          from '../components/home/Hero'
import SeccionZigzag from '../components/home/SeccionZigzag'
import Novedades     from '../components/home/Novedades'
import DescuentoQr   from '../components/home/DescuentoQr'
import Faixa         from '../components/ui/Faixa'
import { ACADEMIA, CLASES, PROFE } from '../data/contenido'

export default function Home() {
  return (
    <>
      <Hero />

      <SeccionZigzag id="academia" titulo="Nuestra academia 2027" fotos={ACADEMIA}>
        <p>Así entrenamos, competimos y compartimos el tatami este año.</p>
        <p>Tocá una foto para verla en grande.</p>
      </SeccionZigzag>

      <SeccionZigzag id="clases" titulo="Nuestras clases" fotos={CLASES} invertida>
        <p>Entrenamos dos veces por semana. Si nunca pisaste un tatami, escribinos y te decimos cómo arrancar.</p>
        <Link to="/horarios" className="btn btn--negro">Nuestros horarios</Link>
      </SeccionZigzag>

      <SeccionZigzag id="profe" titulo="Nuestro profe" fotos={PROFE.fotos}>
        <h3>{PROFE.nombre}</h3>
        <p>{PROFE.historia}</p>
        <Faixa color={PROFE.faixa} />
      </SeccionZigzag>

      <Novedades />
      <DescuentoQr />
    </>
  )
}
