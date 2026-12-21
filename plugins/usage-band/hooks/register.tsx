import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register, SessionUsage } from 'claude-code'

import type { Cache, Context, Limit, Snapshot, Turn } from '../types'

const snapshot = atom({ plugin: 'usage-band', key: 'snapshot' } as const, null)
const lastTurn = atom({ plugin: 'usage-band', key: 'lastTurn' } as const, null)

const HOUR = 3_600_000
const WINDOWS: Record<string, { label: string; ms: number }> = {
  five_hour: { label: '5h', ms: 5 * HOUR },
  seven_day: { label: '7d', ms: 7 * 24 * HOUR },
}
/** Below this share of the window elapsed the average pace says nothing yet. */
const MIN_ELAPSED_FOR_FORECAST = 0.1
const REFRESH_MS = 15_000
const BAR_CELLS = 12
const CONTEXT_BAR_CELLS = 8
/** From this fill on the context bar takes the warning color. */
const CONTEXT_WARN_PERCENT = 80

export type WindowView = {
  label: string
  used: number
  free: number
  elapsed: number
  isOverPace: boolean
  resetsIn: number
  /** null: too early after the reset; 'ok': lasts; else ms until it runs out. */
  forecast: null | 'ok' | number
}

export function viewOf(limit: Limit, now: number): WindowView | null {
  const window = WINDOWS[limit.kind]
  if (window === undefined || limit.resetsAt === undefined) return null
  const resetAt = Date.parse(limit.resetsAt)
  if (Number.isNaN(resetAt)) return null

  const used = Math.max(0, limit.percentUsed)
  const resetsIn = Math.max(0, resetAt - now)
  const elapsedMs = Math.min(window.ms, Math.max(0, window.ms - resetsIn))
  const elapsed = elapsedMs / window.ms

  let forecast: WindowView['forecast'] = null
  if (elapsed >= MIN_ELAPSED_FOR_FORECAST) {
    if (used >= 100) forecast = 0
    else if (used <= 0 || used / elapsed <= 100) forecast = 'ok'
    else forecast = ((100 - used) * elapsedMs) / used
  }

  return {
    label: window.label,
    used,
    free: Math.max(0, 100 - used),
    elapsed,
    isOverPace: used > elapsed * 100,
    resetsIn,
    forecast,
  }
}

export function duration(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60_000))
  const days = Math.floor(minutes / 1440)
  const hours = Math.floor((minutes % 1440) / 60)
  const rest = minutes % 60
  if (days > 0) return `${days}d ${hours}h`
  if (hours > 0) return `${hours}h ${String(rest).padStart(2, '0')}m`
  return `${rest}m`
}

function pct(n: number): string {
  return `${Math.round(n)} %`
}

function tokens(n: number): string {
  return n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)
}

function snapshotOf(usage: SessionUsage, now: number): Snapshot {
  const c = usage.promptCache
  const cache: Cache | null =
    c === undefined
      ? null
      : {
          isWarm: c.isWarm,
          expiresAt: c.expiresAt,
          recacheTokens: c.recacheTokens,
          lastMissCauses: c.lastMissCauses?.map(String),
        }

  const ctx = usage.context
  const context: Context = { percent: ctx.percent, tokens: ctx.tokens, window: ctx.window }

  return {
    now,
    context,
    startedAt: usage.startedAt,
    limits: usage.rateLimits.map(l => ({
      kind: l.kind,
      percentUsed: l.percentUsed,
      resetsAt: l.resetsAt,
    })),
    cache,
  }
}

let ticker: { cancel: () => void } | undefined

async function refresh($: EngineInterface): Promise<Snapshot> {
  const usage = await $.session.usage()
  const now = await $.clock.now()
  const snap = snapshotOf(usage, now)
  await update($, snapshot, () => snap)

  return snap
}

export const register: Register = on => {
  let turnStartedAt = 0
  let tools = 0

  on('session.start', async ($, e, next) => {
    const result = await next(e)
    await refresh($).catch(() => null)
    ticker?.cancel()
    ticker = $.clock.every(REFRESH_MS, () => void refresh($).catch(() => null))

    return result
  })

  on('session.measure', async ($, e, next) => {
    await refresh($).catch(() => null)

    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    turnStartedAt = await $.clock.now()
    tools = 0

    return next(e)
  })

  on('tool.call', ($, e, next) => {
    tools += 1

    return next(e)
  })

  on('turn.complete', async ($, e, next) => {
    if (turnStartedAt > 0) {
      const seconds = Math.round(((await $.clock.now()) - turnStartedAt) / 1000)
      const turn: Turn = { seconds, tools }
      await update($, lastTurn, () => turn)
    }

    return next(e)
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.props.hasSurvey) return next(e)
    const snap = (await read($, snapshot)) ?? (await refresh($).catch(() => null))
    if (snap === null) return next(e)
    if (ticker === undefined) ticker = $.clock.every(REFRESH_MS, () => void refresh($).catch(() => null))

    const { Box, Text } = $.ui.resolve(e)
    const isTerminal = e.surface === 'terminal'
    const barHeight = isTerminal ? 1 : 0.5
    const turn = await read($, lastTurn)

    const views = snap.limits
      .map(l => viewOf(l, snap.now))
      .filter((v): v is WindowView => v !== null)

    const bar = (cells: number, fillPercent: number, fillColor: string, markerAt?: number) => (
      <Box
        position="relative"
        width={cells}
        height={barHeight}
        backgroundColor={isTerminal ? 'userMessageBackground' : 'promptBorder'}
      >
        <Box width={`${Math.max(0, Math.min(100, Math.round(fillPercent)))}%`} height={barHeight} backgroundColor={fillColor} />
        {markerAt === undefined ? null : (
          <Box
            position="absolute"
            top={0}
            left={Math.min(cells - (isTerminal ? 1 : 0.15), markerAt * cells)}
            width={isTerminal ? 1 : 0.15}
            height={barHeight}
            backgroundColor={isTerminal ? undefined : 'text'}
          >
            {isTerminal ? <Text color="text">│</Text> : null}
          </Box>
        )}
      </Box>
    )

    const ctx = snap.context
    const contextCell =
      ctx?.percent === undefined ? null : (
        <Box key="ctx" gap="xs" alignItems="center">
          <Text bold>Ktx</Text>
          {bar(CONTEXT_BAR_CELLS, ctx.percent, ctx.percent >= CONTEXT_WARN_PERCENT ? 'warning' : 'inactive')}
          <Text color={ctx.percent >= CONTEXT_WARN_PERCENT ? 'warning' : undefined}>{pct(ctx.percent)}</Text>
          {ctx.tokens !== undefined ? (
            <Text dimColor>· {tokens(ctx.tokens)}/{tokens(ctx.window)}</Text>
          ) : null}
        </Box>
      )

    const windowCell = (v: WindowView) => {
      const fillColor = v.isOverPace ? 'warning' : 'inactive'
      const forecast =
        v.forecast === null
          ? null
          : v.forecast === 'ok'
            ? <Text color="success">✓ reicht</Text>
            : <Text color="warning">⚠ leer in {duration(v.forecast)}</Text>

      return (
        <Box key={v.label} gap="xs" alignItems="center">
          <Text bold>{v.label}</Text>
          {bar(BAR_CELLS, v.used, fillColor, v.elapsed)}
          <Text color={v.isOverPace ? 'warning' : undefined}>{pct(v.used)}</Text>
          <Text dimColor>· {pct(v.free)} frei · ↻ {duration(v.resetsIn)}</Text>
          {forecast}
        </Box>
      )
    }

    const cache = snap.cache
    const cacheText =
      cache === null
        ? null
        : cache.isWarm
          ? `Cache warm${cache.expiresAt !== undefined ? ` ${duration(cache.expiresAt - snap.now)}` : ''}`
          : `Cache kalt${cache.recacheTokens !== undefined ? ` · ${tokens(cache.recacheTokens)} neu` : ''}${
              cache.lastMissCauses?.length ? ` (${cache.lastMissCauses[0]})` : ''
            }`

    return (
      <Box gap="md" flexWrap="wrap" alignItems="center">
        {views.length > 0 ? views.map(windowCell) : <Text dimColor>Usage: noch kein Messwert</Text>}
        {contextCell}
        {cacheText !== null ? (
          <Text color={cache?.isWarm ? undefined : 'warning'} dimColor={cache?.isWarm}>{cacheText}</Text>
        ) : null}
        {turn !== null ? <Text dimColor>Turn {duration(turn.seconds * 1000).replace(/^0m$/, `${turn.seconds}s`)} · {turn.tools} Tools</Text> : null}
        <Text dimColor>Session {duration(snap.now - snap.startedAt)}</Text>
      </Box>
    )
  })
}
