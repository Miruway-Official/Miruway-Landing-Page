import { useSyncExternalStore } from "react"

// Which section cameos of Miru are on screen right now. The corner companion reads this
// and steps aside, so the page never shows two Mirus at once.
const visible = new Set<string>()
const listeners = new Set<() => void>()

export function setCameoVisible(id: string, isVisible: boolean): void {
  if (visible.has(id) === isVisible) return
  if (isVisible) visible.add(id)
  else visible.delete(id)
  listeners.forEach((notify) => notify())
}

function subscribe(notify: () => void) {
  listeners.add(notify)
  return () => {
    listeners.delete(notify)
  }
}

export function useCameoActive(): boolean {
  return useSyncExternalStore(subscribe, () => visible.size > 0, () => false)
}
