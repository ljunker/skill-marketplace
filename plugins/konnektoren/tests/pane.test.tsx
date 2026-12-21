import { expect, test } from 'claude-code/testing'

const PANE = {
  plugin: 'konnektoren',
  component: 'Pane',
  requestId: 'konnektoren',
  surface: 'terminal',
  props: {
    title: 'Konnektoren',
    isFocused: false,
    bodyColumns: 40,
    placement: 'dock',
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

test('ein Klick schaltet einen Konnektor aus und wieder ein', async ($, on) => {
  const store: Record<string, unknown> = {}
  on('session.root', () => ({ value: '/projekt' }))
  on('store.get', (_, e) => ({ value: store[e.key] }))
  on('store.set', (_, e) => {
    store[e.key] = e.value
    return { value: undefined }
  })
  on('mcp.connect', () => ({ value: { isConnected: true, server: '89552da1-4aff-4c7e-be8e-7479f3a71f1e' } }))
  on('state.get', (_, e, next) =>
    (e.plugin as string) === 'engine'
      ? { value: { value: [{ name: '89552da1-4aff-4c7e-be8e-7479f3a71f1e', scope: 'user', state: 'connected' }], version: 1 } }
      : next(e),
  )

  const ui = await $.ui.mount(PANE)
  expect(await ui.find({ type: 'Text', text: 'Gmail' })).toBeDefined()
  expect(await ui.find({ type: 'Text', text: '[ ●]' })).toBeDefined()

  await ui.press({ key: '89552da1-4aff-4c7e-be8e-7479f3a71f1e' })
  expect(await ui.find({ type: 'Text', text: '[○ ]' })).toBeDefined()
  expect(store['disabled:/projekt']).toEqual(['89552da1-4aff-4c7e-be8e-7479f3a71f1e'])

  await ui.press({ key: '89552da1-4aff-4c7e-be8e-7479f3a71f1e' })
  expect(await ui.find({ type: 'Text', text: '[ ●]' })).toBeDefined()
  expect(store['disabled:/projekt']).toEqual([])
  await ui.unmount()

  const desk = await $.ui.mount({ ...PANE, surface: 'desktop' })
  expect(await desk.find({ type: 'Text', text: 'Gmail' })).toBeDefined()
  await desk.unmount()
})
