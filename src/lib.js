import { games, gameById, psplus, stores, videos, toMin } from './data/index.js'
export { toMin as vidMin }
import { MODES } from './data/journeys.js'

export const steps = (mode) => MODES[mode].steps().filter((s) => gameById[s.id]).map((s) => ({ ...s, game: gameById[s.id] }))

export const isDone = (state, id) => state.games[id] === 'done' || state.games[id] === 'skipped'

// Fixed pegs (SAR, AED) and an approximate GBP rate. USD→EGP comes from Settings (assumption).
const USD_PER = { USD: 1, GBP: 1.27, SAR: 1 / 3.75, AED: 1 / 3.6725, EGP: null }
export const toEgp = (amount, cur, usdToEgp) =>
  amount == null ? null : cur === 'EGP' ? amount : USD_PER[cur] ? Math.round(amount * USD_PER[cur] * usdToEgp) : null

const TIER_RANK = { none: 0, Essential: 1, Extra: 2, Premium: 3, Deluxe: 2 }
const needRank = (tier = '') => (/premium|classic|cloud/i.test(tier) ? 3 : /extra/i.test(tier) ? 2 : /deluxe/i.test(tier) ? 2 : 99)

export const psEntries = (gameId, region) =>
  psplus.entries.filter((e) => e.gameId === gameId && (!region || e.region === region))

// Is the game playable through the user's current subscription in their region?
export const psCovers = (gameId, region, tier) =>
  psEntries(gameId, region).find((e) => e.status === 'current' && TIER_RANK[tier] >= needRank(e.tier)) ?? null

export const videosFor = (gameId) => videos.filter((v) => v.gameId === gameId)
export const recapsFor = (gameId, lang) => {
  const r = videosFor(gameId).filter((v) => v.kind?.startsWith('recap'))
  return [...r.filter((v) => v.lang === lang), ...r.filter((v) => v.lang !== lang)]
}

// All purchase candidates for a game, normalised to EGP.
export function candidates(gameId, s) {
  const out = []
  for (const o of stores.offers) {
    if (!o.gameIds?.includes(gameId) || o.priceEGP == null) continue
    if (/sold out/i.test(o.availability ?? '')) continue
    const store = stores.stores.find((x) => x.id === o.storeId)
    out.push({ src: store?.name ?? o.storeId, label: o.product, edition: o.edition, egp: o.priceEGP, max: o.priceMaxEGP, kind: o.kind, url: o.url,
      dlc: o.dlc, bundle: o.gameIds.length > 1 ? o.gameIds : null, verified: o.verified, offer: o })
  }
  for (const p of psplus.storePrices) {
    if (p.gameId !== gameId || p.region !== s.region) continue
    const amt = p.sale ?? p.price
    const egp = toEgp(amt, p.currency, s.usdToEgp)
    if (egp == null) continue
    out.push({ src: `PS Store ${p.region}`, label: p.edition, edition: p.edition, egp, orig: p.currency + ' ' + amt, kind: 'own-account', url: p.url, verified: p.verified })
  }
  return out.sort((a, b) => a.egp - b.egp)
}

const isShared = (c) => /^shared/.test(c.kind ?? '')
const hasDlc = (c) => /gold|deluxe|complete|dlc|expansion|bundle|winters/i.test(`${c.edition} ${c.label} ${c.dlc ?? ''}`)

export const STRATEGIES = {
  cheapest: { name: 'Cheapest Possible Route', pick: (cs, s) => cs.filter((c) => s.sharedOk || !isShared(c)) },
  ownership: { name: 'Best Ownership Route', pick: (cs, s) => cs.filter((c) => !isShared(c) && (s.format === 'any' || (s.format === 'physical' ? c.kind === 'physical' : c.kind !== 'physical'))) },
  complete: { name: 'Best Complete Experience', pick: (cs, s, g) => {
    const ok = cs.filter((c) => s.sharedOk || !isShared(c))
    const withDlc = ok.filter(hasDlc)
    return games.some((x) => x.parent === g.id) && withDlc.length ? withDlc : ok
  } },
}

export function plan(state, strategy) {
  const s = state.settings
  const need = steps(s.scope).filter((st) => st.act === 'PLAY' && (s.dlc || st.game.kind !== 'dlc'))
  const rows = []
  for (const st of need) {
    const g = st.game
    if (state.owned[g.id]) { rows.push({ g, status: 'owned', egp: 0 }); continue }
    const ps = psCovers(g.id, s.region, s.tier)
    if (ps) { rows.push({ g, status: 'psplus', egp: 0, ps }); continue }
    if (g.kind === 'dlc') {
      // covered when the parent's chosen offer is an edition that includes DLC, or when free
      const parentRow = rows.find((r) => r.g.id === g.parent)
      if (parentRow?.best && hasDlc(parentRow.best)) { rows.push({ g, status: 'included', egp: 0, note: `In ${parentRow.best.label}` }); continue }
    }
    let pool = STRATEGIES[strategy].pick(candidates(g.id, s).filter((c) => !c.bundle), s, g)
    if (s.edition !== 'standard') {
      const want = pool.filter((c) => new RegExp(s.edition, 'i').test(`${c.edition} ${c.label}`))
      if (want.length) pool = want // fall back to any edition when the preferred one was not found
    }
    const best = pool[0]
    rows.push({ g, status: best ? 'buy' : 'unverified', egp: best?.egp ?? null, best, alts: pool.slice(1, 4) })
  }

  // Bundles: apply greedily when cheaper than buying the covered games separately. Never double count.
  const bundles = [
    ...stores.offers.filter((o) => o.gameIds?.length > 1 && o.priceEGP != null).map((o) => ({ name: o.product, contents: o.gameIds, egp: o.priceEGP, url: o.url, kind: o.kind, src: o.storeId })),
    ...psplus.bundles.filter((b) => b.region === s.region).map((b) => ({ name: b.name, contents: b.contents, egp: toEgp(b.sale ?? b.price, b.currency, s.usdToEgp), url: b.url, kind: 'own-account', src: 'PS Store ' + b.region })),
  ].filter((b) => b.egp != null && (strategy === 'cheapest' || strategy === 'complete' ? s.sharedOk || !isShared(b) : !isShared(b)))
  const applied = []
  for (;;) {
    let bestB = null
    for (const b of bundles) {
      const cov = rows.filter((r) => r.status === 'buy' && b.contents.includes(r.g.id))
      if (cov.length < 2) continue
      const save = cov.reduce((a, r) => a + r.egp, 0) - b.egp
      if (save > 0 && (!bestB || save > bestB.save)) bestB = { b, cov, save }
    }
    if (!bestB) break
    for (const r of bestB.cov) Object.assign(r, { status: 'bundle', bundle: bestB.b.name, indiv: r.egp, egp: 0 })
    applied.push({ ...bestB.b, save: bestB.save, games: bestB.cov.map((r) => r.g.short ?? r.g.title) })
  }

  const individual = rows.reduce((a, r) => a + (r.status === 'bundle' ? r.indiv : r.egp ?? 0), 0)
  const total = rows.reduce((a, r) => a + (r.egp ?? 0), 0) + applied.reduce((a, b) => a + b.egp, 0)
  const remainingRows = rows.filter((r) => !isDone(state, r.g.id))
  const remaining = remainingRows.reduce((a, r) => a + (r.egp ?? 0), 0) + applied.filter((b) => b.contents.some((id) => !isDone(state, id))).reduce((a, b) => a + b.egp, 0)
  const hours = rows.reduce((a, r) => a + (r.g.hltb?.main ?? (r.g.hltb?.dlc?.[0]?.hours ?? 0)), 0)
  const tierCost = tierPrice(s.region, s.tier)
  return {
    rows, applied, total, remaining, individual, savings: individual - total, hours,
    perGame: rows.filter((r) => r.status === 'buy' || r.status === 'bundle').length ? Math.round(total / rows.filter((r) => r.status === 'buy' || r.status === 'bundle').length) : 0,
    perHour: hours ? Math.round(total / hours) : 0,
    free: rows.filter((r) => r.status === 'psplus' || r.status === 'owned' || r.status === 'included'),
    unverified: rows.filter((r) => r.status === 'unverified'), tierCost,
  }
}

// PS Plus tier price for a region, e.g. "USD 16.99/mo · 134.99/yr" (null when unverified)
export function tierPrice(region, tier) {
  const r = psplus.tiers?.[region]
  const t = r?.[tier?.toLowerCase()]
  if (!t) return null
  return [t.m1 && `${r.currency} ${t.m1}/mo`, t.m12 && `${t.m12}/yr`].filter(Boolean).join(' · ') || null
}

export const fmtEgp = (n) => (n == null ? 'Unverified' : `EGP ${Math.round(n).toLocaleString('en-US')}`)
export const fmtMin = (m) => (m >= 60 ? `${Math.floor(m / 60)}h ${Math.round(m % 60)}m` : `${Math.round(m)}m`)
export const year = (g) => g?.releaseDate?.slice(0, 4) ?? '—'
