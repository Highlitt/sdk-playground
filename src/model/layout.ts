import type { Device } from './state'

/** Viewports at or below this width use the phone layout. */
export const NARROW_MAX_WIDTH_PX = 760

/**
 * A phone is already the mobile preview. The saved desktop/mobile choice is
 * left untouched so a wide window still restores it.
 */
export function previewDevice(narrow: boolean, saved: Device): Device {
  return narrow ? 'mobile' : saved
}

/**
 * On a phone the configuration sheet starts closed, so the first screen is
 * the preview. Opening it does not rewrite the desktop panel preference.
 */
export function configOpen(narrow: boolean, savedOpen: boolean, sheetOpen: boolean): boolean {
  return narrow ? sheetOpen : savedOpen
}
