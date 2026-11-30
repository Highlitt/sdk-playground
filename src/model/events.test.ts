import { describe, expect, it } from 'vitest'
import { eventKind, eventSummary } from './events'

describe('eventKind', () => {
  it('groups sdk events the way the log filters them', () => {
    expect(eventKind('story:open')).toBe('story')
    expect(eventKind('cta:click')).toBe('action')
    expect(eventKind('viewer:ready')).toBe('viewer')
    expect(eventKind('logout')).toBe('viewer')
    expect(eventKind('error')).toBe('error')
    expect(eventKind('media:failed')).toBe('error')
  })
})

describe('eventSummary', () => {
  it('describes story, action, viewer, and error payloads', () => {
    expect(eventSummary('story:open', { position: 2, groupId: 'g1' })).toBe('position 2 · group g1')
    expect(eventSummary('story:close', { reason: 'manual' })).toBe('closed (manual)')
    expect(eventSummary('cta:click', { url: null, productId: 'sku' })).toBe('product sku')
    expect(eventSummary('cta:click', { url: 'https://shop', productId: null })).toBe('https://shop')
    expect(eventSummary('banner:click', { bannerId: 'b1', url: null })).toBe('banner b1')
    expect(eventSummary('interactive:response', { kind: 'poll_vote' })).toBe('poll_vote answered')
    expect(eventSummary('viewer:ready', { identified: false, persistent: true })).toBe(
      'anonymous, stored',
    )
    expect(eventSummary('live:status', { status: 'connected' })).toBe('connected')
    expect(
      eventSummary('error', { code: 'origin_not_allowed', status: 403, message: 'refused' }),
    ).toBe('origin_not_allowed (403) refused')
    expect(eventSummary('placement:ready', { placementId: 'plc' })).toBe('plc')
    expect(eventSummary('story:open', null)).toBe('position - · group ')
  })
})
