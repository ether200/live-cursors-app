import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import useWebSocketModule from "react-use-websocket";
import {
  CONNECTION_STATUS,
  deriveConnectionView,
  getConnectingLabel,
  getDisconnectedLabel,
  type ConnectionView,
} from '../session/connectionStatus'
import type { BroadcastPayload } from '../types/broadcast'

function mergeWithManualError(derived: ConnectionView, manualError: string | null): ConnectionView {
  if (derived.status === CONNECTION_STATUS.CONNECTED) return derived
  if (derived.status === CONNECTION_STATUS.ERROR) return derived
  if (manualError) return { status: CONNECTION_STATUS.ERROR, reason: manualError }
  return derived
}

type UseLiveRoomConnectionOptions = {
  username: string
  wsUrl: string
}

export function useLiveRoomConnection({ username, wsUrl }: UseLiveRoomConnectionOptions) {
  const leavingRef = useRef(false)
  /** Latched when we have ever seen a valid broadcast; reset on retry. Used for disconnect copy only. */
  const hadSuccessfulBroadcastRef = useRef(false)

  const [wsConnect, setWsConnect] = useState(true)
  const [manualError, setManualError] = useState<string | null>(null)

  const wsOptions = useMemo(
    () => ({
      queryParams: { username },
      onError: (event: Event) => {
        if (leavingRef.current) return
        const msg =
          'message' in event && typeof (event as ErrorEvent).message === 'string'
            ? (event as ErrorEvent).message
            : 'Error de WebSocket'
        setManualError(msg)
      },
    }),
    [username],
  )

  const useWebSocket = (useWebSocketModule as unknown as { default: typeof useWebSocketModule }).default;

  const { sendJsonMessage, lastJsonMessage, readyState } = useWebSocket<BroadcastPayload>(
    wsUrl,
    wsOptions,
    wsConnect,
  )

  /** Registered after `useWebSocket` so this cleanup runs first on unmount and sets `leavingRef` before the socket closes. */
  useEffect(() => {
    return () => {
      leavingRef.current = true
    }
  }, [])

  const derivedView = useMemo(
    () => deriveConnectionView(readyState, lastJsonMessage),
    [readyState, lastJsonMessage],
  )

  const view = useMemo(
    () => mergeWithManualError(derivedView, manualError),
    [derivedView, manualError],
  )

  const retryConnection = useCallback(() => {
    leavingRef.current = false
    hadSuccessfulBroadcastRef.current = false
    setManualError(null)
    setWsConnect(false)
    queueMicrotask(() => setWsConnect(true))
  }, [])

  const connectingLabel = useMemo(() => getConnectingLabel(readyState), [readyState])

  // Remember that we reached CONNECTED at least once (for friendlier disconnect copy). Ref avoids extra renders.
  /* eslint-disable react-hooks/refs -- intentional latch + read only for DISCONNECTED subtitle */
  if (derivedView.status === CONNECTION_STATUS.CONNECTED) {
    hadSuccessfulBroadcastRef.current = true
  }

  const disconnectedLabel =
    view.status === CONNECTION_STATUS.DISCONNECTED
      ? getDisconnectedLabel(hadSuccessfulBroadcastRef.current, view.reason)
      : ''
  /* eslint-enable react-hooks/refs */

  return {
    view,
    retryConnection,
    readyState,
    sendJsonMessage,
    wsConnect,
    connectingLabel,
    disconnectedLabel,
  }
}
