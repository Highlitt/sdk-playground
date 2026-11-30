import { useEffect, useRef } from 'react'
import { useSession } from './session'

export function PlacementMount({
  index,
  placementToken,
}: {
  index: number
  placementToken: string
}) {
  const { client, registerHandle, reportMountError } = useSession()
  const container = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const element = container.current
    if (client === null || element === null) return
    try {
      const handle = client.mount(element, { placementToken })
      const unregister = registerHandle(handle)
      return () => {
        unregister()
        handle.destroy()
      }
    } catch (error) {
      reportMountError(index, error)
      return
    }
  }, [client, placementToken, index, registerHandle, reportMountError])

  return <div ref={container} className="slot-mount" />
}
