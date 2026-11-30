import { positionLabel, rowsAt } from '../model/state'
import type { PlacementRow, Position, SceneId } from '../model/state'
import { PlacementMount } from '../highlit/PlacementMount'

export function Slot({
  position,
  scene,
  rows,
  outlines,
  pad = false,
}: {
  position: Position
  scene: SceneId
  rows: readonly PlacementRow[]
  outlines: boolean
  pad?: boolean
}) {
  const assigned = rowsAt(rows, position)
  const label = positionLabel(position, scene)
  const className = [
    'slot',
    pad ? 'with-pad' : '',
    outlines ? 'outlined' : '',
    assigned.length > 0 ? 'filled' : '',
  ]
    .filter((part) => part !== '')
    .join(' ')
  const tag =
    assigned.length > 0
      ? `${assigned.map(({ index }) => `#${index + 1}`).join(' ')} · ${label}`
      : label

  return (
    <div className={className} data-slot={position}>
      <div className="slot-inner">
        <span className="slot-tag">{tag}</span>
        <div className="slot-mounts">
          {assigned.map(({ row, index }) => (
            <PlacementMount key={index} index={index} placementToken={row.token} />
          ))}
        </div>
        <div className="slot-empty">
          {`No placement here. Pick “${label}” for a placement to mount it.`}
        </div>
      </div>
    </div>
  )
}
