import { useState, useRef, useEffect, useLayoutEffect, useCallback } from 'react'

/**
 * Anchors a popover menu to a trigger button, positioned with `position: fixed`
 * so the menu can be portaled to <body> and escape any `overflow: auto/hidden`
 * ancestor that would otherwise clip it (e.g. the Chart Builder's scrollable panel).
 *
 * Returns:
 *   open, setOpen    — menu open state
 *   rect             — { left, top, width } viewport coords for the menu (null until placed)
 *   anchorRef        — attach to the trigger button
 *   menuRef          — attach to the portaled menu (so outside-click ignores it)
 */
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

  // Position on open, and keep it anchored while scrolling/resizing.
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

  // Close on outside click — the menu lives in a portal, so check both refs.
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
