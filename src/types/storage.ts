import type { Persona } from './persona'

export type StoredUser = {
  email: string
  username: string
  password: string
}

export type HistoryEntry = {
  id: string
  createdAt: number
  persona: Persona
}
