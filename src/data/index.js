// Loads every research JSON in this folder. Missing files are tolerated (glob is empty).
// To update prices / PS Plus / videos: edit the JSON file only, then rebuild. No code change needed.
const files = import.meta.glob('./*.json', { eager: true, import: 'default' })
const get = (name, fallback) => files[`./${name}.json`] ?? fallback

const raw = [...get('games-modern', []), ...get('games-classic', [])]
// DLC without its own art borrows the parent's cover/hero so cards never render empty
export const games = raw.map((g) => {
  const p = g.parent && raw.find((x) => x.id === g.parent)
  return p ? { ...g, cover: g.cover ?? p.cover, hero: g.hero ?? p.hero, screenshots: g.screenshots?.length ? g.screenshots : p.screenshots } : g
})
export const gameById = Object.fromEntries(games.map((g) => [g.id, g]))
export const psplus = get('psplus', { verified: null, entries: [], storePrices: [], bundles: [], tiers: {} })
export const stores = get('stores', { verified: null, stores: [], offers: [] })
export const videos = get('videos', [])
const chars = get('characters', { characters: [], orgs: [] })
export const characters = chars.characters ?? []
export const orgs = chars.orgs ?? []
export const upcoming = get('upcoming', { announced: [], rumors: [] })

export const RESEARCH_DATE = '2026-12-08'

// "1:02:33" -> minutes
export const toMin = (v) =>
  v?.minutes ?? (v?.duration ? v.duration.split(':').map(Number).reduce((a, n) => a * 60 + n, 0) / 60 : 0)
