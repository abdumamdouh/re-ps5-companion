import { useEffect, useMemo, useState } from 'react'
import { LayoutDashboard, Route, Library, History, Film, ListChecks, Crown, Tag as TagIcon, Calculator, Users, BarChart3, Settings as Cog, Search, Eye, EyeOff, Menu, X } from 'lucide-react'
import { useStore } from './store.js'
import { games, characters, videos } from './data/index.js'
import { Ctx, GameDrawer, VideoModal } from './ui.jsx'
import * as P from './pages.jsx'
import { t } from './i18n.js'

const NAV = [
  ['dashboard', 'Dashboard', LayoutDashboard, P.Dashboard], ['journey', 'My Journey', Route, P.Journey], ['games', 'All Games', Library, P.AllGames],
  ['timeline', 'Story Timeline', History, P.Timeline], ['watchlist', 'Watchlist', Film, P.Watchlist], ['missions', 'Mission Tracker', ListChecks, P.Missions],
  ['psplus', 'PlayStation Plus', Crown, P.PSPlus], ['deals', 'Prices & Deals', TagIcon, P.Deals], ['planner', 'Buying Planner', Calculator, P.Planner],
  ['characters', 'Characters', Users, P.Characters], ['compare', 'Game Comparison', BarChart3, P.Compare], ['settings', 'Settings', Cog, P.Settings],
]

const parseHash = () => {
  const [route, param] = window.location.hash.replace(/^#\/?/, '').split('/')
  return { route: NAV.some((n) => n[0] === route) ? route : 'dashboard', param }
}

export default function App() {
  const store = useStore()
  const { state, setting } = store
  const [loc, setLoc] = useState(parseHash)
  const [drawer, setDrawer] = useState(null)
  const [video, setVideo] = useState(null)
  const [q, setQ] = useState('')
  const [menu, setMenu] = useState(false)
  const lang = state.settings.lang

  useEffect(() => {
    const on = () => { setLoc(parseHash()); setMenu(false); setDrawer(null); window.scrollTo(0, 0) }
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])
  useEffect(() => {
    const esc = (e) => e.key === 'Escape' && (setVideo(null), setDrawer(null))
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    if (s.length < 2) return []
    return [
      ...games.filter((g) => `${g.title} ${g.short} ${(g.supporting ?? []).join(' ')}`.toLowerCase().includes(s)).map((g) => ({ k: 'Game', label: g.title, run: () => setDrawer(g.id) })),
      ...characters.filter((c) => c.name.toLowerCase().includes(s)).map((c) => ({ k: 'Character', label: c.name, run: () => (window.location.hash = '#/characters') })),
      ...videos.filter((v) => `${v.title} ${v.channel}`.toLowerCase().includes(s)).map((v) => ({ k: 'Video', label: v.title, run: () => setVideo(v) })),
      ...NAV.filter((n) => n[1].toLowerCase().includes(s)).map((n) => ({ k: 'Page', label: n[1], run: () => (window.location.hash = '#/' + n[0]) })),
    ].slice(0, 10)
  }, [q])

  const ctx = { ...store, openGame: setDrawer, openVideo: setVideo, go: (r, p) => (window.location.hash = `#/${r}${p ? '/' + p : ''}`) }
  const Page = NAV.find((n) => n[0] === loc.route)[3]

  return (
    <Ctx.Provider value={ctx}>
      <div className="app">
        <aside className={`side ${menu ? 'open' : ''}`}>
          <a href="#/dashboard" className="brand"><span className="brand-mark">RE</span><span>PS5 Companion</span></a>
          <nav>
            {NAV.map(([k, label, I]) => (
              <a key={k} href={`#/${k}`} className={loc.route === k ? 'on' : ''} aria-current={loc.route === k ? 'page' : undefined}><I size={18} /><span>{t(lang, label)}</span></a>
            ))}
          </nav>
          <p className="side-foot">Research snapshot · 2026-12-08<br />Fan-made, not affiliated with Capcom or Sony.</p>
        </aside>
        {menu && <div className="scrim" onClick={() => setMenu(false)} />}
        <div className="main">
          <header className="top">
            <button className="icon-btn only-mobile" onClick={() => setMenu(!menu)} aria-label="Menu">{menu ? <X /> : <Menu />}</button>
            <div className="search">
              <Search size={16} />
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={`${t(lang, 'Search')} games, characters, videos…`} aria-label="Global search" />
              {results.length > 0 && (
                <ul className="search-results">
                  {results.map((r, i) => <li key={i}><button onClick={() => { r.run(); setQ('') }}><small>{r.k}</small>{r.label}</button></li>)}
                </ul>
              )}
            </div>
            <button className={`btn btn-sm ${state.settings.spoilers ? 'btn-danger' : 'btn-ghost'}`} onClick={() => setting('spoilers', !state.settings.spoilers)} aria-pressed={state.settings.spoilers}>
              {state.settings.spoilers ? <Eye size={14} /> : <EyeOff size={14} />}<span className="hide-sm">{t(lang, 'Show spoilers')}</span>
            </button>
            <button className="btn btn-sm btn-ghost" onClick={() => setting('lang', lang === 'en' ? 'ar' : 'en')} aria-label="Toggle language">{lang === 'en' ? 'ع' : 'EN'}</button>
          </header>
          <main><Page param={loc.param} key={loc.route + (loc.param ?? '')} /></main>
        </div>
        {drawer && <GameDrawer id={drawer} onClose={() => setDrawer(null)} key={drawer} />}
        <VideoModal v={video} onClose={() => setVideo(null)} />
      </div>
    </Ctx.Provider>
  )
}
