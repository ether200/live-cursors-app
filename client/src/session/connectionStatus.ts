import { ReadyState } from 'react-use-websocket'
import { UNPARSABLE_JSON_OBJECT } from 'react-use-websocket/dist/lib/constants.js'
import type { BroadcastPayload } from '../types/broadcast'

/** Centralized WebSocket / room lifecycle for the live cursors client. */
export const CONNECTION_STATUS = {
  CONNECTING: 'CONNECTING',
  CONNECTED: 'CONNECTED',
  DISCONNECTED: 'DISCONNECTED',
  ERROR: 'ERROR',
} as const

export type ConnectionStatus = (typeof CONNECTION_STATUS)[keyof typeof CONNECTION_STATUS]

export type ConnectionView =
  | { status: typeof CONNECTION_STATUS.CONNECTING }
  | { status: typeof CONNECTION_STATUS.CONNECTED; payload: BroadcastPayload }
  | { status: typeof CONNECTION_STATUS.DISCONNECTED; reason?: string }
  | { status: typeof CONNECTION_STATUS.ERROR; reason: string }

function isBroadcastPayload(value: unknown): value is BroadcastPayload {
  if (!value || typeof value !== 'object') return false
  const o = value as Record<string, unknown>
  return typeof o.selfId === 'string' && o.users !== null && typeof o.users === 'object'
}

/**
 * Pure derivation from `react-use-websocket` readiness and last JSON message.
 * Does not know about React lifecycle; callers merge with e.g. `onError` state if needed.
 */
export function deriveConnectionView(readyState: ReadyState, lastJsonMessage: unknown): ConnectionView {
  if (lastJsonMessage === UNPARSABLE_JSON_OBJECT) {
    return {
      status: CONNECTION_STATUS.ERROR,
      reason: 'No se pudo interpretar el mensaje del servidor.',
    }
  }

  if (readyState === ReadyState.OPEN) {
    if (lastJsonMessage && isBroadcastPayload(lastJsonMessage)) {
      return { status: CONNECTION_STATUS.CONNECTED, payload: lastJsonMessage }
    }
    if (lastJsonMessage != null && typeof lastJsonMessage === 'object' && !isBroadcastPayload(lastJsonMessage)) {
      return {
        status: CONNECTION_STATUS.ERROR,
        reason: 'El servidor envió un formato no reconocido.',
      }
    }
    return { status: CONNECTION_STATUS.CONNECTING }
  }

  if (readyState === ReadyState.CONNECTING || readyState === ReadyState.UNINSTANTIATED) {
    return { status: CONNECTION_STATUS.CONNECTING }
  }

  if (readyState === ReadyState.CLOSING || readyState === ReadyState.CLOSED) {
    return { status: CONNECTION_STATUS.DISCONNECTED, reason: 'Conexión cerrada.' }
  }

  return { status: CONNECTION_STATUS.CONNECTING }
}

/** User-facing copy while the client is not yet in the live room (socket or first payload). */
export function getConnectingLabel(readyState: ReadyState): string {
  switch (readyState) {
    case ReadyState.UNINSTANTIATED:
    case ReadyState.CONNECTING:
      return 'Abriendo conexión…'
    case ReadyState.OPEN:
      return 'Esperando datos del servidor…'
    default:
      return 'Conectando…'
  }
}

export function getDisconnectedLabel(hadSession: boolean, fallbackReason?: string): string {
  if (hadSession) {
    return 'Se perdió la conexión con el servidor.'
  }
  return (
    fallbackReason ??
    'No se pudo conectar al servidor. Comprueba que esté en ejecución.'
  )
}
