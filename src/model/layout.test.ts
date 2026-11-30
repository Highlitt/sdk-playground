import { describe, expect, it } from 'vitest'
import { configOpen, previewDevice } from './layout'

describe('previewDevice', () => {
  it('locks a narrow viewport to the mobile preview', () => {
    expect(previewDevice(true, 'desktop')).toBe('mobile')
    expect(previewDevice(true, 'mobile')).toBe('mobile')
  })

  it('keeps the saved device on a wide viewport', () => {
    expect(previewDevice(false, 'desktop')).toBe('desktop')
    expect(previewDevice(false, 'mobile')).toBe('mobile')
  })
})

describe('configOpen', () => {
  it('keeps the configuration sheet closed on a phone until it is opened', () => {
    expect(configOpen(true, true, false)).toBe(false)
    expect(configOpen(true, false, true)).toBe(true)
  })

  it('follows the saved panel on a wide viewport', () => {
    expect(configOpen(false, true, false)).toBe(true)
    expect(configOpen(false, false, true)).toBe(false)
  })
})
