import * as React from 'react'
import { useCursor } from '../hooks/useCursor'
import { accentColorForParticipantId } from '../lib/accentColor'

type CursorProps = {
  username: string
  point: readonly [number, number],
  participantId: string
}

export function Cursor({ username, point, participantId }: CursorProps) {
  const rCursor = React.useRef<HTMLDivElement>(null)
  const [x, y] = point

  const color = accentColorForParticipantId(participantId)

  const animateCursor = React.useCallback((p: number[]) => {
    const elm = rCursor.current
    if (!elm) return
    elm.style.setProperty('transform', `translate(${p[0]}px, ${p[1]}px)`)
  }, [])

  const onPointMove = useCursor(animateCursor)

  React.useLayoutEffect(() => {
    onPointMove([x, y])
  }, [onPointMove, x, y])

  return (
    <div
      ref={rCursor}
      className="group pointer-events-none absolute left-0 top-0 -translate-x-[15px] -translate-y-[15px]"
      title={username}
    >
      <div
        className="pointer-events-none absolute max-w-[14rem] left-[15px] -translate-x-1/2 bottom-10 z-10 whitespace-nowrap rounded-md px-2 py-0.5 text-xs font-medium shadow-md duration-150 dark:bg-neutral-100/95 dark:text-neutral-900"
        style={{ backgroundColor: color, color: 'white' }}
      >
        {username}
      </div>
      <svg
        className="block h-[35px] w-[35px]"
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 35 35"
        fill="none"
        fillRule="evenodd"
      >
        <g fill="rgba(0,0,0,.2)" transform="translate(1,1)">
          <path d="m12 24.4219v-16.015l11.591 11.619h-6.781l-.411.124z" />
          <path d="m21.0845 25.0962-3.605 1.535-4.682-11.089 3.686-1.553z" />
        </g>
        <g fill="white">
          <path d="m12 24.4219v-16.015l11.591 11.619h-6.781l-.411.124z" />
          <path d="m21.0845 25.0962-3.605 1.535-4.682-11.089 3.686-1.553z" />
        </g>
        <g fill={color}>
          <path d="m19.751 24.4155-1.844.774-3.1-7.374 1.841-.775z" />
          <path d="m13 10.814v11.188l2.969-2.866.428-.139h4.768z" />
        </g>
      </svg>
    </div>
  )
}
