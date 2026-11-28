import { useEffect, useRef } from 'react'

export function Instrument() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    function paint() {
      if (!canvas) return
      const { width, height } = canvas.getBoundingClientRect()
      if (!width || !height) return
      const ctx = canvas.getContext('2d')
      if (!ctx) return
      const dpr = Math.min(devicePixelRatio || 1, 2)
      canvas.width = width * dpr
      canvas.height = height * dpr
      const scale = Math.min(width / 470, height / 350)
      ctx.setTransform(
        dpr * scale,
        0,
        0,
        dpr * scale,
        (dpr * width) / 2,
        (dpr * height) / 2,
      )
      // Contour lines, like a small topographic illustration printed on paper.
      ctx.rotate(-0.22)
      ctx.strokeStyle = getComputedStyle(canvas).getPropertyValue('--accent')
      ctx.lineWidth = 0.9
      for (let ring = 1; ring <= 18; ring++) {
        ctx.beginPath()
        ctx.globalAlpha = ring % 4 === 0 ? 0.36 : 0.19
        for (let step = 0; step < 180; step++) {
          const angle = step * Math.PI / 90
          const radius = (15 + ring * 6) * (1 + 0.13 * Math.cos(3 * angle) + 0.06 * Math.sin(5 * angle))
          const x = 1.32 * radius * Math.cos(angle) - ring
          const y = 0.84 * radius * Math.sin(angle)
          if (step === 0) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.closePath()
        ctx.stroke()
      }
    }
    const observer = new ResizeObserver(paint)
    observer.observe(canvas)
    paint()
    return () => observer.disconnect()
  }, [])
  return <canvas className="instrument" ref={ref} aria-hidden="true" />
}
