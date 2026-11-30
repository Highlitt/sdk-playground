import { ICONS } from './artwork'
import type { IconName } from './artwork'

export function Icons({ names }: { names: readonly IconName[] }) {
  return names.map((name) => (
    <span
      key={name}
      style={{ display: 'contents' }}
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  ))
}
