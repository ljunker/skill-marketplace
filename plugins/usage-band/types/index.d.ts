export type Limit = { kind: string; percentUsed: number; resetsAt?: string }

export type Cache = {
  isWarm: boolean
  expiresAt?: number
  recacheTokens?: number
  lastMissCauses?: string[]
}

export type Context = { percent?: number; tokens?: number; window: number }

export type Snapshot = {
  now: number
  /** Absent in values an earlier version stored. */
  context?: Context | null
  startedAt: number
  limits: Limit[]
  cache: Cache | null
}

export type Turn = { seconds: number; tools: number }

declare module 'claude-code' {
  interface PluginState {
    'usage-band': { snapshot: Snapshot | null; lastTurn: Turn | null }
  }
}
