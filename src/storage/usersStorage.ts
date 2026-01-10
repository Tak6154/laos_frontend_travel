import { STORAGE_KEYS } from './keys'
import { readJson, writeJson } from './storage'
import type { StoredUser } from '../types/storage'

export function getUsers(): StoredUser[] {
  return readJson<StoredUser[]>(localStorage, STORAGE_KEYS.users, [])
}

export function setUsers(users: StoredUser[]) {
  writeJson(localStorage, STORAGE_KEYS.users, users)
}
