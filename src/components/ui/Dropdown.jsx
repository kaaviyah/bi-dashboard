import { useState, useRef, useEffect } from 'react'

export default function Dropdown({ trigger, items, align = 'left' }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const onDown = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onDown)
    return () => document.removeEventListener('mousedown', onDown)
  }, [])

  const alignClass = align === 'right' ? 'right-0' : 'left-0'

  return (
    <div ref={ref} className="relative inline-block">
      <div onClick={() => setOpen((o) => !o)}>{trigger}</div>
      {open && (
        <div
          className={`absolute ${alignClass} top-full mt-1.5 z-30 bg-white rounded-xl shadow-lg border border-stone-100 py-1 min-w-[160px]`}
        >
          {items.map((item, i) =>
            item.divider ? (
              <div key={i} className="my-1 border-t border-stone-100" />
            ) : (
              <button
                key={i}
                onClick={() => { item.onClick?.(); setOpen(false) }}
                className={`w-full text-left px-4 py-2 text-sm transition-colors ${
                  item.danger
                    ? 'text-rose-500 hover:bg-rose-50'
                    : 'text-stone-700 hover:bg-stone-50'
                }`}
              >
                {item.label}
              </button>
            )
          )}
        </div>
      )}
    </div>
  )
}
