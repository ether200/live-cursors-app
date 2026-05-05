import throttle from 'lodash.throttle'
import { useEffect, useMemo } from 'react'
import { ReadyState } from 'react-use-websocket'
import { Cursor } from './Cursor'
import { displayNameFromUser } from '../lib/displayName'
import { useLiveRoomConnection } from '../hooks/useLiveRoomConnection'
import { CONNECTION_STATUS } from '../session/connectionStatus'
import type { UsersMap } from '../types/broadcast'
import config from '../constants/config'

function otherUsers(selfId: string, users: UsersMap) {
  return Object.entries(users).filter(([id]) => id !== selfId)
}

type LiveRoomProps = {
  username: string
  onLeave: () => void
}

export function LiveRoom({ username, onLeave }: LiveRoomProps) {
  const {
    view,
    retryConnection,
    readyState,
    sendJsonMessage,
    wsConnect,
    connectingLabel,
    disconnectedLabel,
  } = useLiveRoomConnection({ username, wsUrl: config.WS_URL })

  const throttledSend = useMemo(
    () =>
      throttle((msg: { x: number; y: number }) => {
        sendJsonMessage(msg)
      }, config.THROTTLE_MS),
    [sendJsonMessage],
  )

  useEffect(() => {
    if (!wsConnect) return
    if (readyState !== ReadyState.OPEN) return

    sendJsonMessage({ x: 0, y: 0 })

    const onMove = (e: MouseEvent) => {
      throttledSend({ x: e.clientX, y: e.clientY })
    }
    
    window.addEventListener('mousemove', onMove)

    return () => {
      window.removeEventListener('mousemove', onMove)
      throttledSend.cancel()
    }
  }, [wsConnect, readyState, sendJsonMessage, throttledSend])

  if (view.status === CONNECTION_STATUS.ERROR) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-neutral-50 px-4 text-center dark:bg-neutral-950">
        <p className="text-sm font-medium text-red-700 dark:text-red-400">Algo salió mal</p>
        <p className="max-w-sm text-xs text-neutral-600 dark:text-neutral-400">{view.reason}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            onClick={retryConnection}
          >
            Reintentar
          </button>
          <button
            type="button"
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            onClick={onLeave}
          >
            Volver al inicio
          </button>
        </div>
        <p className="text-xs text-neutral-500">Sesión: {username}</p>
      </div>
    )
  }

  if (view.status === CONNECTION_STATUS.DISCONNECTED) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-neutral-50 px-4 text-center dark:bg-neutral-950">
        <p className="text-sm font-medium text-neutral-800 dark:text-neutral-200">Desconectado</p>
        <p className="max-w-sm text-xs text-neutral-600 dark:text-neutral-400">{disconnectedLabel}</p>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-800 dark:bg-white dark:text-neutral-900 dark:hover:bg-neutral-200"
            onClick={retryConnection}
          >
            Volver a conectar
          </button>
          <button
            type="button"
            className="rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
            onClick={onLeave}
          >
            Volver al inicio
          </button>
        </div>
        <p className="text-xs text-neutral-500">Sesión: {username}</p>
      </div>
    )
  }

  if (view.status !== CONNECTION_STATUS.CONNECTED) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-2 bg-neutral-50 text-neutral-600 dark:bg-neutral-950 dark:text-neutral-400">
        <p className="text-sm">{connectingLabel}</p>
        <p className="text-xs text-neutral-500">Sesión: {username}</p>
      </div>
    )
  }

  const { selfId, users } = view.payload
  const peers = otherUsers(selfId, users)

  return (
    <div className="relative min-h-dvh bg-neutral-50 text-neutral-900 dark:bg-neutral-950 dark:text-neutral-100">
      <div className="pointer-events-none absolute inset-0 z-0">
        {peers.map(([id, user]) => {
          const x = user.state.x ?? 0
          const y = user.state.y ?? 0
          const label = displayNameFromUser(user, 'Usuario')
          return <Cursor key={id} username={label} point={[x, y]} participantId={id as string} />
        })}
      </div>

      <header className="pointer-events-auto relative z-10 border-b border-neutral-200/80 bg-white/90 px-4 py-3 backdrop-blur dark:border-neutral-800 dark:bg-neutral-900/90">
        <div className="mx-auto flex max-w-3xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
              En vivo
            </p>
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 shrink-0 rounded-full bg-emerald-500"
                  title="En línea"
                  aria-hidden
                />
                <span className="sr-only">En línea</span>
              </span>
              <span>
                Conectado como <span className="font-semibold text-neutral-900 dark:text-white">{username}</span>
              </span>
            </p>
          </div>
          <div className="flex flex-col items-stretch gap-2 sm:flex-row sm:items-center sm:gap-3">
            <p className="text-xs text-neutral-500 dark:text-neutral-400 sm:text-right">
              {peers.length === 0
                ? 'Nadie más en la sala'
                : `${peers.length} ${peers.length === 1 ? 'persona' : 'personas'} en la sala`}
            </p>
            <button
              type="button"
              className="shrink-0 rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-medium text-neutral-800 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-900 dark:text-neutral-200 dark:hover:bg-neutral-800"
              onClick={onLeave}
            >
              Salir
            </button>
          </div>
        </div>
      </header>

      <aside className="pointer-events-auto relative z-10 mx-auto mt-4 max-w-3xl px-4">
        <h2 className="mb-2 text-xs font-medium uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
          Otros participantes
        </h2>
        {peers.length === 0 ? (
          <p className="rounded-lg border border-dashed border-neutral-200 bg-white/80 px-3 py-6 text-center text-sm text-neutral-500 dark:border-neutral-800 dark:bg-neutral-900/50 dark:text-neutral-400">
            Cuando alguien más entre, verás su cursor y su nombre aquí.
          </p>
        ) : (
          <ul className="flex flex-wrap gap-2">
            {peers.map(([id, user]) => (
              <div key={id} className="rounded-full border border-neutral-200 bg-white px-3 py-1 text-xs font-medium text-neutral-800 shadow-sm dark:border-neutral-700 dark:bg-neutral-900 dark:text-neutral-200">
                {displayNameFromUser(user, 'Usuario')}
              </div>
              ))}
          </ul>
        )}
      </aside>
    </div>
  )
}
