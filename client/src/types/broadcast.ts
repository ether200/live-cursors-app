export type CursorState = {
  x?: number
  y?: number
}

export type UserRecord = {
  username?: string | string[]
  state: CursorState
}

export type UsersMap = Record<string, UserRecord>

export type BroadcastPayload = {
  selfId: string
  users: UsersMap
}
