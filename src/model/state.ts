export const STORAGE_KEY = 'sdk-playground:v1'

export const MODES = ['viewOnly', 'interactive', 'measured'] as const
export const CTA_MODES = ['open', 'host'] as const
export const SCENES = ['home', 'product', 'feed'] as const
export const DEVICES = ['desktop', 'mobile'] as const
export const POSITIONS = ['top', 'featured', 'inline'] as const

export type Mode = (typeof MODES)[number]
export type CtaNavigation = (typeof CTA_MODES)[number]
export type SceneId = (typeof SCENES)[number]
export type Device = (typeof DEVICES)[number]
export type Position = (typeof POSITIONS)[number]

export interface PlacementRow {
  token: string
  position: Position
}

export interface PlaygroundState {
  api: string
  appToken: string
  mode: Mode
  cta: CtaNavigation
  live: boolean
  assertion: string
  rows: PlacementRow[]
  scene: SceneId
  device: Device
  rtl: boolean
  outlines: boolean
  panel: boolean
}

export interface Prefill {
  api: string
  app: string
  p1: string
}

export interface StoredRaw {
  current: string | null
  legacyV2: string | null
  legacy: string | null
}

export interface ConnectionSettings {
  api: string
  appToken: string
  mode: Mode
  cta: CtaNavigation
  live: boolean
  assertion: string
}

export const POSITION_LABELS: Record<Position, Record<SceneId, string>> = {
  top: {
    home: 'Under the header',
    product: '“See it styled”, beside the product',
    feed: 'Stories row, top of the feed',
  },
  featured: {
    home: 'Hero, beside the headline',
    product: 'Full width, under the product',
    feed: 'In the feed, after post 1',
  },
  inline: {
    home: 'Between page sections',
    product: 'Above the footer',
    feed: 'In the feed, after post 2',
  },
}

export const SCENE_URL: Record<SceneId, string> = {
  home: 'liwan.example/',
  product: 'liwan.example/product/sahel-linen-dress',
  feed: 'app.liwan.example/feed',
}

const EMPTY_ROW: PlacementRow = { token: '', position: 'top' }

export const positionLabel = (position: Position, scene: SceneId): string =>
  POSITION_LABELS[position][scene]

export const connectionOf = (state: PlaygroundState): ConnectionSettings => ({
  api: state.api,
  appToken: state.appToken,
  mode: state.mode,
  cta: state.cta,
  live: state.live,
  assertion: state.assertion,
})

export const connectionKey = (connection: ConnectionSettings): string =>
  JSON.stringify([
    connection.api,
    connection.appToken,
    connection.mode,
    connection.cta,
    connection.live,
    connection.assertion,
  ])

export const rowsAt = (
  rows: readonly PlacementRow[],
  position: Position,
): { row: PlacementRow; index: number }[] =>
  rows.flatMap((row, index) =>
    row.position === position && row.token.trim() !== '' ? [{ row, index }] : [],
  )

export const nextPosition = (rows: readonly PlacementRow[]): Position => {
  const used = new Set(rows.map((row) => row.position))
  return POSITIONS.find((position) => !used.has(position)) ?? 'inline'
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  value !== null && typeof value === 'object' && !Array.isArray(value)

const isOneOf = <T extends string>(value: unknown, options: readonly T[]): value is T =>
  typeof value === 'string' && options.some((option) => option === value)

const asString = (value: unknown): string => (typeof value === 'string' ? value : '')

const asBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === 'boolean' ? value : fallback

const parseRows = (value: unknown): PlacementRow[] | null => {
  if (!Array.isArray(value)) return null
  const rows: PlacementRow[] = []
  for (const item of value) {
    if (!isRecord(item) || !isOneOf(item.position, POSITIONS)) continue
    rows.push({ token: asString(item.token).trim(), position: item.position })
  }
  return rows
}

const withRows = (rows: PlacementRow[]): PlacementRow[] => (rows.length === 0 ? [EMPTY_ROW] : rows)

const parseState = (raw: string | null): PlaygroundState | null => {
  if (raw === null) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  const record = isRecord(parsed) ? parsed : null
  if (record === null || !('rows' in record)) return null
  const rows = parseRows(record.rows)
  if (rows === null) return null
  return {
    api: asString(record.api),
    appToken: asString(record.appToken),
    mode: isOneOf(record.mode, MODES) ? record.mode : 'measured',
    cta: isOneOf(record.cta, CTA_MODES) ? record.cta : 'open',
    live: asBoolean(record.live, true),
    assertion: asString(record.assertion),
    rows: withRows(rows),
    scene: isOneOf(record.scene, SCENES) ? record.scene : 'home',
    device: isOneOf(record.device, DEVICES) ? record.device : 'desktop',
    rtl: asBoolean(record.rtl, false),
    outlines: asBoolean(record.outlines, true),
    panel: asBoolean(record.panel, true),
  }
}

const parseLegacy = (raw: string | null): PlaygroundState | null => {
  if (raw === null) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  const record = isRecord(parsed) ? parsed : null
  if (record === null) return null
  const rows = (
    [
      ['p1', 'top'],
      ['p2', 'featured'],
      ['p3', 'inline'],
    ] as const
  )
    .map(([key, position]) => ({ token: asString(record[key]).trim(), position }))
    .filter((row) => row.token !== '')
  if (rows.length === 0 && asString(record.api) === '' && asString(record.app) === '') return null
  return {
    api: asString(record.api),
    appToken: asString(record.app),
    mode: isOneOf(record.mode, MODES) ? record.mode : 'measured',
    cta: isOneOf(record.cta, CTA_MODES) ? record.cta : 'open',
    live: asBoolean(record.live, true),
    assertion: asString(record.assertion),
    rows: withRows(rows),
    scene: 'home',
    device: 'desktop',
    rtl: false,
    outlines: true,
    panel: true,
  }
}

/** Saved playground, then the previous playground shape, then the oldest token map. */
export const storedState = (raw: StoredRaw): PlaygroundState | null =>
  parseState(raw.current) ?? parseState(raw.legacyV2) ?? parseLegacy(raw.legacy)

export const stateFromPrefill = (defaults: Prefill): PlaygroundState => ({
  api: defaults.api,
  appToken: defaults.app,
  mode: 'measured',
  cta: 'open',
  live: true,
  assertion: '',
  rows: [{ token: defaults.p1, position: 'top' }],
  scene: 'home',
  device: 'desktop',
  rtl: false,
  outlines: true,
  panel: true,
})

export const normalizePrefill = (body: unknown): Prefill => {
  const record = isRecord(body) ? body : null
  if (record === null) return { api: '', app: '', p1: '' }
  return { api: asString(record.api), app: asString(record.app), p1: asString(record.p1) }
}
