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
      let seed = 43909
      const random = () =>
        (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296
      for (let i = 0; i < 520; i++) {
        ctx.fillStyle = 'rgba(233,198,154,' + random() * 0.43 + ')'
        const x = ((random() - 0.5) * width) / scale
        const y = ((random() - 0.5) * height) / scale
        const size = 0.28 + random() * 0.9
        ctx.fillRect(x, y, size, size)
      }
      ctx.save()
      ctx.rotate(-0.35)
      const ellipse = (
        rx: number,
        ry: number,
        color: string,
        start = 0,
        end = Math.PI * 2,
      ) => {
        ctx.beginPath()
        ctx.ellipse(0, 0, rx, ry, 0, start, end)
        ctx.strokeStyle = color
        ctx.lineWidth = 0.65
        ctx.stroke()
      }
      for (let k = 0; k < 14; k++)
        ellipse(
          135 + k * 4.4,
          32 + k * 1.65,
          'rgba(208,156,104,' + (0.13 + random() * 0.38) + ')',
        )
      const radius = 97
      const halo = ctx.createRadialGradient(
        0,
        0,
        radius * 0.8,
        0,
        0,
        radius * 1.26,
      )
      halo.addColorStop(0, '#b3824c22')
      halo.addColorStop(1, '#ac723f00')
      ctx.fillStyle = halo
      ctx.fillRect(-130, -130, 260, 260)
      ctx.beginPath()
      ctx.arc(0, 0, radius, 0, Math.PI * 2)
      ctx.save()
      ctx.clip()
      const globe = ctx.createRadialGradient(-58, -57, 4, -8, -8, 114)
      globe.addColorStop(0, '#d3ab79')
      globe.addColorStop(0.32, '#a27a4d')
      globe.addColorStop(0.7, '#5b432d')
      globe.addColorStop(1, '#151611')
      ctx.fillStyle = globe
      ctx.fillRect(-100, -100, 200, 200)
      for (let j = -108; j < 110; j += 1.55) {
        ctx.beginPath()
        for (let x = -102; x <= 102; x += 1.8) {
          const arch = Math.sqrt(Math.max(0, 1 - (x / 101) ** 2))
          const y =
            j +
            10 * arch +
            3 * Math.sin(x * 0.043 + j * 0.032) +
            1.4 * Math.sin(x * 0.102 - j * 0.045)
          if (x === -102) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.strokeStyle =
          j % 2 > 0 ? 'rgba(225,199,156,.31)' : 'rgba(25,19,13,.50)'
        ctx.lineWidth = 0.45 + random()
        ctx.stroke()
      }
      for (let i = 0; i < 26000; i++) {
        const x = random() * 202 - 101,
          y = random() * 202 - 101
        ctx.fillStyle =
          random() < 0.54 ? 'rgba(20,15,10,.4)' : 'rgba(245,223,183,.34)'
        ctx.fillRect(x, y, 0.45 + random() * 0.65, 0.7)
      }
      ctx.restore()
      ellipse(radius, radius, '#ba987160')
      for (let k = 0; k < 14; k++)
        ellipse(
          135 + k * 4.4,
          32 + k * 1.65,
          'rgba(222,178,123,' + (0.22 + random() * 0.5) + ')',
          0,
          Math.PI,
        )
      ctx.restore()
      for (const [x, y] of [
        [-172, -80],
        [157, 76],
        [111, -125],
        [-97, 114],
      ]) {
        ctx.strokeStyle = '#bd926e80'
        ctx.beginPath()
        ctx.moveTo(x - 3.5, y)
        ctx.lineTo(x + 3.5, y)
        ctx.moveTo(x, y - 3.5)
        ctx.lineTo(x, y + 3.5)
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
