import { useEffect, useState, type CSSProperties } from 'react'

const BITS: { dx: string; dy: string; rot: string; color: string }[] = [
  { dx: '-6.5rem', dy: '-4.2rem', rot: '-28deg', color: '#e23b3b' },
  { dx: '-3.2rem', dy: '-5.4rem', rot: '18deg', color: '#f5c518' },
  { dx: '0.4rem', dy: '-5.8rem', rot: '-12deg', color: '#1f9d57' },
  { dx: '3.6rem', dy: '-4.8rem', rot: '32deg', color: '#2f6fed' },
  { dx: '6.4rem', dy: '-3.4rem', rot: '-20deg', color: '#7a45d6' },
  { dx: '7rem', dy: '-0.4rem', rot: '24deg', color: '#ef5b9c' },
  { dx: '-7rem', dy: '-0.6rem', rot: '-16deg', color: '#f08a24' },
  { dx: '-5.2rem', dy: '2.4rem', rot: '40deg', color: '#149b9b' },
  { dx: '-1.6rem', dy: '3.2rem', rot: '-36deg', color: '#e23b3b' },
  { dx: '1.8rem', dy: '3rem', rot: '14deg', color: '#f5c518' },
  { dx: '5.4rem', dy: '2.2rem', rot: '-22deg', color: '#2f6fed' },
  { dx: '0rem', dy: '-2.2rem', rot: '8deg', color: '#ef5b9c' },
]

function useReducedMotion() {
  const [reduced, setReduced] = useState(() =>
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export function Cheer({ message }: { message: string | null }) {
  const reduced = useReducedMotion()
  if (!message) return null

  return (
    <div className="cheer" role="status">
      {reduced
        ? null
        : BITS.map((bit) => (
            <i
              key={`${bit.dx}-${bit.dy}`}
              className="confetti"
              style={
                {
                  '--dx': bit.dx,
                  '--dy': bit.dy,
                  '--rot': bit.rot,
                  background: bit.color,
                } as CSSProperties
              }
            />
          ))}
      <p>{message}</p>
    </div>
  )
}
