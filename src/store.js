import { useEffect, useState, useCallback } from 'react'

const KEY = 're-companion-v1'

export const DEFAULTS = {
  games: {}, // id -> 'not' | 'playing' | 'done' | 'skipped'
  chapters: {}, // `${gameId}:${n}` -> 'not' | 'progress' | 'done' | 'skipped'
  watched: {}, // youtubeId -> true
  owned: {}, // gameId -> true
  wishlist: {}, // gameId -> true
  settings: {
    mode: 'A',
    lang: 'en',
    spoilers: false,
    region: 'US',
    tier: 'none', // none | Essential | Extra | Premium
    budget: 3000,
    sharedOk: false,
    format: 'digital', // digital | physical | any
    edition: 'standard', // standard | gold | deluxe
    dlc: true,
    scope: 'A', // journey used for buying: A (modern) or B (complete)
    usdToEgp: 50, // assumption, editable in Settings
    vidLang: 'ar', // preferred recap language
  },
}

function load() {
  try {
    const s = JSON.parse(localStorage.getItem(KEY))
    return s ? { ...DEFAULTS, ...s, settings: { ...DEFAULTS.settings, ...s.settings } } : DEFAULTS
  } catch {
    return DEFAULTS // private mode / corrupted -> defaults; export/import still works
  }
}

export function useStore() {
  const [state, setState] = useState(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state))
    } catch {
      /* storage blocked: JSON export is the fallback */
    }
  }, [state])

  const set = useCallback((bucket, key, value) => setState((s) => ({ ...s, [bucket]: { ...s[bucket], [key]: value } })), [])
  const toggle = useCallback((bucket, key) => setState((s) => {
    const next = { ...s[bucket] }
    if (next[key]) delete next[key]
    else next[key] = true
    return { ...s, [bucket]: next }
  }), [])
  const setting = useCallback((k, v) => set('settings', k, v), [set])
  const replace = useCallback((s) => setState({ ...DEFAULTS, ...s, settings: { ...DEFAULTS.settings, ...s.settings } }), [])
  const reset = useCallback(() => setState(DEFAULTS), [])
  return { state, set, toggle, setting, replace, reset }
}
