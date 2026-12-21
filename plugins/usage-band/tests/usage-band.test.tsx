import { expect, test } from 'claude-code/testing'

import { duration, viewOf } from '../hooks/register'

const H = 3_600_000
const NOW = Date.parse('2026-12-21T12:00:00Z')
const iso = (ms: number) => new Date(ms).toISOString()

test('unter dem Soll: reicht', () => {
  // 5h-Fenster, 2h vorbei (40 %), 20 % verbraucht
  const v = viewOf({ kind: 'five_hour', percentUsed: 20, resetsAt: iso(NOW + 3 * H) }, NOW)
  expect(v?.isOverPace).toBe(false)
  expect(v?.forecast).toBe('ok')
  expect(v?.free).toBe(80)
})

test('über dem Soll: leer vor dem Reset', () => {
  // 2h vorbei, 80 % verbraucht -> 40 %/h -> noch 0,5h
  const v = viewOf({ kind: 'five_hour', percentUsed: 80, resetsAt: iso(NOW + 3 * H) }, NOW)
  expect(v?.isOverPace).toBe(true)
  expect(v?.forecast).toBe(H / 2)
})

test('kurz nach dem Reset keine Hochrechnung', () => {
  const v = viewOf({ kind: 'seven_day', percentUsed: 5, resetsAt: iso(NOW + 7 * 24 * H - 2 * H) }, NOW)
  expect(v?.forecast).toBe(null)
})

test('unbekannte Fenster werden ausgelassen', () => {
  expect(viewOf({ kind: 'spend_limit', percentUsed: 5, resetsAt: iso(NOW) }, NOW)).toBe(null)
})

test('Dauer', () => {
  expect(duration(2 * H + 5 * 60_000)).toBe('2h 05m')
  expect(duration(30 * H)).toBe('1d 6h')
})

test('das Band zeigt beide Fenster und die Extras', async ($, on) => {
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('clock.now', () => ({ value: NOW }))
  on('clock.every', () => ({ value: undefined }))
  on('session.usage', () => ({
    value: {
      startedAt: NOW - 90 * 60_000,
      context: { percent: 84, tokens: 168_000, window: 200_000 },
      rateLimits: [
        { kind: 'five_hour', percentUsed: 80, resetsAt: iso(NOW + 3 * H) },
        { kind: 'seven_day', percentUsed: 10, resetsAt: iso(NOW + 4 * 24 * H) },
      ],
      promptCache: { isWarm: true, expiresAt: NOW + 4 * 60_000, ttl: '5m' },
    } as never,
  }))

  await $.session.start({ cwd: '/', surface: 'desktop', isInteractive: true })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({
      plugin: 'usage-band',
      component: 'AbovePrompt',
      surface,
      props: { hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 3, bodyColumns: 120, scroll: { offset: 0, bodyRows: 3 }, view: {} } as never,
    })
    expect((await ui.find({ type: 'Text', text: /leer in 30m/ }))?.text).toBe('⚠ leer in 30m')
    expect((await ui.find({ type: 'Text', text: /reicht/ }))?.text).toBe('✓ reicht')
    expect((await ui.find({ type: 'Text', text: /Cache/ }))?.text).toBe('Cache warm 4m')
    expect((await ui.find({ type: 'Text', text: /Session/ }))?.text).toBe('Session 1h 30m')
    expect((await ui.find({ type: 'Text', text: /^84 %$/ }))?.text).toBe('84 %')
    expect((await ui.find({ type: 'Text', text: /168k/ }))?.text).toBe('· 168k/200k')
    await ui.unmount()
  }
})
