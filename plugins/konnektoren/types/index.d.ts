export type ServerName = string

declare module 'claude-code' {
  interface PluginState {
    konnektoren: { disabled: Shaped<ServerName[]> }
  }
}
