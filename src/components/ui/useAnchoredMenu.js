import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'

export default function useAnchoredMenu() {
  const [open, setOpen] = useState(false)
  const [rect, setRect] = useState(null)
  const anchorRef = useRef(null)
  const menuRef   = useRef(null)

  const place = useCallback(() => {
    const el = anchorRef.current
    if (!el) return
    const r = el.getBoundingClientRect()
    setRect({ left: r.left, top: r.bottom + 6, width: r.width })
  }, [])

  useLayoutEffect(() => {
    if (!open) return
    place()
    const reposition = () => place()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open, place])

  useEffect(() => {
    if (!open) return
    const onDown = (e) => {
      if (anchorRef.current?.contains(e.target)) return
      if (menuRef.current?.contains(e.target)) return
      setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [open])

  return { open, setOpen, rect, anchorRef, menuRef }
}
