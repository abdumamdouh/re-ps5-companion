// One check for the money path: run with `npx vitest run`.
import { test, expect } from 'vitest'
import { plan } from './lib.js'
import { DEFAULTS } from './store.js'

const st = (settings = {}, extra = {}) => ({ ...DEFAULTS, ...extra, settings: { ...DEFAULTS.settings, ...settings } })

test('totals never double count bundles, owned or PS Plus games', () => {
  for (const strategy of ['cheapest', 'ownership', 'complete']) {
    for (const sharedOk of [true, false]) {
      const r = plan(st({ sharedOk }), strategy)
      const rowSum = r.rows.reduce((a, x) => a + (x.egp ?? 0), 0)
      expect(r.total).toBe(rowSum + r.applied.reduce((a, b) => a + b.egp, 0))
      // a bundled row is free in the row list and counted once via its bundle
      for (const b of r.applied) expect(r.rows.filter((x) => x.status === 'bundle' && x.bundle === b.name).every((x) => x.egp === 0)).toBe(true)
      expect(r.savings).toBeGreaterThanOrEqual(0)
    }
  }
})

test('shared accounts are never picked unless allowed; ownership never picks them', () => {
  const noShare = plan(st({ sharedOk: false }), 'cheapest')
  expect(noShare.rows.some((x) => /^shared/.test(x.best?.kind ?? ''))).toBe(false)
  const own = plan(st({ sharedOk: true }), 'ownership')
  expect(own.rows.some((x) => /^shared/.test(x.best?.kind ?? ''))).toBe(false)
})

test('owned games and PS Plus Extra games cost nothing', () => {
  const r = plan(st({ tier: 'Extra', region: 'US' }, { owned: { re2r: true } }), 'ownership')
  expect(r.rows.find((x) => x.g.id === 're2r')).toMatchObject({ status: 'owned', egp: 0 })
  expect(r.rows.find((x) => x.g.id === 're8')).toMatchObject({ status: 'psplus', egp: 0 }) // Village is in Extra (verified 2026-12-08)
})
