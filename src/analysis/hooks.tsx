import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [width, setWidth] = useState(0)
  useLayoutEffect(() => {
    const element = ref.current
    if (!element) return
    setWidth(element.clientWidth)
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width))
    observer.observe(element)
    return () => observer.disconnect()
  }, [])
  return { ref, width }
}

interface TooltipState { x: number; y: number; content: ReactNode }

export function useTooltip() {
  const [tooltip, setTooltip] = useState<TooltipState | null>(null)
  const show = (x: number, y: number, content: ReactNode) => setTooltip({ x, y, content })
  const hide = () => setTooltip(null)
  const element = tooltip ? (
    <div className="analysis-tooltip" role="status" style={{ left: tooltip.x, top: tooltip.y }}>
      {tooltip.content}
    </div>
  ) : null
  return { show, hide, element }
}
