// ============================================
// Mapa con Leaflet + OpenStreetMap (mismo sistema que Pet's Care)
// ============================================

import { useEffect, useRef, useState } from 'react'
import L, { Map as LeafletMap, Marker } from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { UBICACION } from '../../lib/contacto'

const CENTRO_MENDOZA: [number, number] = [-32.8908, -68.8272]

const iconoAcademia = L.divIcon({
  html: '<div class="pin"><img src="/imagenes/aguila.webp" alt="" /></div>',
  className: '',
  iconSize: [56, 56],
  iconAnchor: [28, 66],
})
const iconoPersona = L.divIcon({ html: '<div class="pin-persona"></div>', className: '', iconSize: [22, 22] })

export default function MapaAcademia() {
  const divRef     = useRef<HTMLDivElement>(null)
  const mapRef     = useRef<LeafletMap | null>(null)
  const personaRef = useRef<Marker | null>(null)
  const [aviso, setAviso] = useState('')

  useEffect(() => {
    if (!divRef.current || mapRef.current) return
    const map = L.map(divRef.current, {
      center: UBICACION ?? CENTRO_MENDOZA,
      zoom: UBICACION ? 16 : 12,
      scrollWheelZoom: false,
    })
    mapRef.current = map
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map)
    if (UBICACION) L.marker(UBICACION, { icon: iconoAcademia, alt: 'Águilas BJJ' }).addTo(map)

    const t = setTimeout(() => map.invalidateSize(), 150)
    return () => { clearTimeout(t); map.remove(); mapRef.current = null; personaRef.current = null }
  }, [])

  const verMiUbicacion = () => {
    if (!navigator.geolocation) { setAviso('Tu navegador no permite usar la ubicación.'); return }
    setAviso('Buscando tu ubicación…')
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const map = mapRef.current
        if (!map) return
        const yo: [number, number] = [coords.latitude, coords.longitude]
        personaRef.current?.remove()
        personaRef.current = L.marker(yo, { icon: iconoPersona, alt: 'Tu ubicación' }).addTo(map)
        if (UBICACION) {
          map.fitBounds([yo, UBICACION], { padding: [70, 70] })
          const km = map.distance(yo, UBICACION) / 1000
          setAviso(`Estás a ${km.toLocaleString('es-AR', { maximumFractionDigits: 1 })} km en línea recta.`)
        } else {
          map.setView(yo, 14)
          setAviso('')
        }
      },
      () => setAviso('No pudimos leer tu ubicación. Revisá el permiso del navegador.'),
      { timeout: 10000 }
    )
  }

  return (
    <div className="mapa">
      <div ref={divRef} className="mapa__lienzo" />
      <div className="mapa__barra">
        <button className="btn btn--rojo" onClick={verMiUbicacion}>Ver mi ubicación</button>
        <p role="status">{aviso}</p>
      </div>
    </div>
  )
}
