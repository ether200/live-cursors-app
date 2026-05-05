import type { UserRecord } from '../types/broadcast'

export function displayNameFromUser(user: UserRecord, fallback: string): string {
  const raw = user.username
  if (Array.isArray(raw)) return raw[0]?.trim() || fallback
  if (typeof raw === 'string' && raw.trim()) return raw.trim()
  return fallback
}
