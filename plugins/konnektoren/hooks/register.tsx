import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ServerName } from '../types'

const PANE = 'konnektoren'
const TITLE = 'Konnektoren'

// The servers switched off for the current project, mirrored from $.store so
// the pane redraws when the list changes.
const disabled = atom({ plugin: 'konnektoren', key: 'disabled' } as const, [], {
  shape: 'disabled-1',
})

// A switch drawn as the desktop draws its own: green track on, grey off.
const switchSvg = (isOn: boolean) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="36" height="20" viewBox="0 0 36 20">` +
  `<rect width="36" height="20" rx="10" fill="${isOn ? '#34C759' : 'rgba(120,120,128,0.36)'}"/>` +
  `<circle cx="${isOn ? 26 : 10}" cy="10" r="8" fill="#ffffff"/></svg>`
const SWITCH_ON = switchSvg(true)
const SWITCH_OFF = switchSvg(false)

// The desktop app's own plumbing (sessions, panes, settings): switching one
// off would break the app, so the pane leaves them out.
function isAppInternal(name: string): boolean {
  return name.startsWith('ccd_')
}

// Only states worth a word; a connected server shows none.
const STATE_NOTE: Record<string, string> = {
  pending: 'verbindet …',
  failed: 'Fehler',
  'needs-auth': 'Anmeldung nötig',
  disabled: 'deaktiviert',
}

// The desktop app relays claude.ai connectors under an internal id.
const KNOWN_NAMES: Record<string, string> = {
  '1a59c906-04da-521d-bda7-7f71b9f9e01c': 'Claude Docs',
  '89552da1-4aff-4c7e-be8e-7479f3a71f1e': 'Gmail',
  'a5a34a0d-2937-457d-8b98-ab180e87c52e': 'Midjourney',
  'c51354d3-b00e-4864-9fab-b68d86ff6f96': 'Adobe',
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function displayName(name: string): string {
  const known = KNOWN_NAMES[name]
  if (known !== undefined) return known
  if (UUID.test(name)) return `Konnektor ${name.slice(0, 8)}`
  if (name.startsWith('claude.ai ')) return name.slice('claude.ai '.length)
  if (name.startsWith('plugin:')) return name.split(':').at(-1) ?? name
  return name
}

// How a server's name shows up inside its tools' names (mcp__<name>__tool).
const toolPrefix = (server: string) =>
  `mcp__${server.replace(/[^a-zA-Z0-9_-]/g, '_')}__`

async function storeKey($: EngineInterface) {
  return `disabled:${await $.session.root()}`
}

async function loadList($: EngineInterface): Promise<ServerName[]> {
  const saved = await $.store.get(await storeKey($))
  return Array.isArray(saved) ? (saved as ServerName[]) : []
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const list = await loadList($)
    await update($, disabled, () => list)
    await $.command.register({
      name: 'konnektoren',
      description: 'Seitenleiste zum Ein- und Ausschalten der Konnektoren öffnen',
    })

    return next(e)
  })

  on('command.run', { command: 'konnektoren' }, async $ => {
    await $.ui.open({ id: PANE, title: TITLE })

    return { text: 'Konnektoren-Seitenleiste geöffnet.' }
  })

  // At session start: keep a switched-off server from connecting at all.
  on('mcp.connect', async ($, e, next) => {
    const list = await loadList($)
    if (list.includes(e.server)) {
      return {
        value: {
          isConnected: false,
          reason: 'disabled',
          message: `${e.server} ist für dieses Projekt ausgeschaltet.`,
        },
      }
    }

    return next(e)
  })

  // Mid-session: hide the tools of a switched-off server from the model.
  on('tool.offer', async ($, e, next) => {
    if (!e.tool.startsWith('mcp__')) return next(e)
    const list = await read($, disabled)
    const isOff = list.some(
      server =>
        e.provider.plugin === `mcp:${server}` || e.tool.startsWith(toolPrefix(server)),
    )
    if (isOff) return { isOffered: false, breakPromptCache: true }

    const answer = await next(e)
    return { ...answer, breakPromptCache: true }
  })

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const elements = $.ui.resolve(e)
    const { Box, Button, Text } = elements
    const Svg = 'Svg' in elements ? elements.Svg : undefined
    const { value: servers } = await $.state.get({ plugin: 'engine', key: 'servers' })
    const off = await read($, disabled)

    const toggle = async (name: string, state: string) => {
      const list = await loadList($)
      const isOff = list.includes(name)
      const nextList = isOff ? list.filter(s => s !== name) : [...list, name]
      await $.store.set(await storeKey($), nextList)
      await update($, disabled, () => nextList)
      $.ui.invalidate('tool.offer')

      if (isOff && state !== 'connected') {
        const result = await $.mcp.connect(name)
        if (!result.isConnected) $.ui.toast(result.message)
      }
    }

    if (servers === undefined || servers.length === 0) {
      return <Text dimColor>Keine Konnektoren gefunden.</Text>
    }

    const isTerminal = e.surface === 'terminal'
    const rows = servers.filter(server => !isAppInternal(server.name)).sort((a, b) =>
      displayName(a.name).localeCompare(displayName(b.name), 'de'),
    )

    return (
      <Box flexDirection="column" gap="xs">
        {rows.map(server => {
          const isOn = !off.includes(server.name)
          const note = isOn ? STATE_NOTE[server.state] : undefined
          const name = displayName(server.name)

          const knob = isTerminal || Svg === undefined ? (
            <Text color={isOn ? 'success' : 'inactive'}>{isOn ? '[ ●]' : '[○ ]'}</Text>
          ) : (
            <Svg source={isOn ? SWITCH_ON : SWITCH_OFF} alt={isOn ? 'an' : 'aus'} width={36} height={20} />
          )

          return (
            <Button
              key={server.name}
              plain
              label={`${name}: ${isOn ? 'an' : 'aus'}`}
              onPress={() => toggle(server.name, server.state)}
            >
              <Box
                flexDirection="row"
                alignItems="center"
                justifyContent="space-between"
                gap="md"
                paddingX="sm"
                paddingY="xs"
              >
                <Box flexDirection="column" flexShrink={1}>
                  <Text dimColor={!isOn}>{name}</Text>
                  {note !== undefined && <Text color="warning">{note}</Text>}
                </Box>
                {knob}
              </Box>
            </Button>
          )
        })}
        <Text dimColor>Gilt nur für dieses Projekt.</Text>
      </Box>
    )
  })
}
