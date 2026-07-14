import { useState } from 'react'

const positionClasses = {
  top:    'bottom-full left-1/2 -translate-x-1/2 mb-2',
  bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
  left:   'right-full top-1/2 -translate-y-1/2 mr-2',
  right:  'left-full top-1/2 -translate-y-1/2 ml-2',
}

export default function Tooltip({ children, content, position = 'top' }) {
  const [visible, setVisible] = useState(false)

  if (!content) return children

  return (
    <div
      className="relative inline-flex"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
    >
      {children}
      {visible && (
        <div
          className={`absolute ${positionClasses[position]} z-50 px-2.5 py-1.5 text-xs font-medium text-white bg-stone-800 rounded-lg whitespace-nowrap pointer-events-none`}
        >
          {content}
        </div>
      )}
    </div>
  )
}
