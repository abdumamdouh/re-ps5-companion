import { useMemo, useState, useRef } from 'react'
import { Gamepad2, Eye, Clock, Check, ChevronRight, Trophy, Wallet, Film, Crown, Download, Upload, RotateCcw, AlertTriangle, Lock, Info } from 'lucide-react'
import { games, gameById, psplus, stores, videos, characters, orgs, upcoming, RESEARCH_DATE } from './data/index.js'
import { MODES } from './data/journeys.js'
import { steps, isDone, psCovers, psEntries, recapsFor, candidates, plan, STRATEGIES, tierPrice, fmtEgp, fmtMin, vidMin, year } from './lib.js'
import { useApp, Img, Act, Tag, Meter, Progress, VideoCard, ChapterList, StatusPicker, Offer, Fact, Src, DIFF_KEYS } from './ui.jsx'
import { t } from './i18n.js'

const REGIONS = [['US', 'United States'], ['UK', 'United Kingdom'], ['SA', 'Saudi Arabia'], ['AE', 'United Arab Emirates']]
const TIERS = ['none', 'Essential', 'Extra', 'Premium']
const short = (g) => g?.short ?? g?.title

const Stat = ({ icon: I, label, value, sub }) => (
  <div className="stat"><I size={18} /><div><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div></div>
)

function stepMinutes(step, lang) {
  if (step.act === 'WATCH') return vidMin(recapsFor(step.id, lang)[0]) || 0
  return (step.game.hltb?.main ?? step.game.hltb?.dlc?.[0]?.hours ?? 0) * 60
}

// ---------- Dashboard ----------
export function Dashboard() {
  const app = useApp()
  const { state } = app
  const s = state.settings
  const all = steps(s.mode)
  const core = all.filter((x) => x.act === 'PLAY' || x.act === 'WATCH')
  const done = core.filter((x) => isDone(state, x.id)).length
  const nextPlay = all.find((x) => x.act === 'PLAY' && !isDone(state, x.id))
  const nextWatch = all.find((x) => x.act === 'WATCH' && !isDone(state, x.id))
  const nextStep = core.find((x) => !isDone(state, x.id))
  const playing = games.find((g) => state.games[g.id] === 'playing')
  const remH = all.filter((x) => x.act === 'PLAY' && !isDone(state, x.id)).reduce((a, x) => a + stepMinutes(x, s.vidLang), 0) / 60
  const remV = all.filter((x) => x.act === 'WATCH' && !isDone(state, x.id)).reduce((a, x) => a + stepMinutes(x, s.vidLang), 0)
  const p = plan(state, s.sharedOk ? 'cheapest' : 'ownership')
  const g = nextPlay?.game
  const ps = g && psCovers(g.id, s.region, s.tier)
  const best = g && candidates(g.id, s).filter((c) => s.sharedOk || !/^shared/.test(c.kind))[0]
  const recap = nextWatch && recapsFor(nextWatch.id, s.vidLang)[0]
  const deals = all.filter((x) => x.act === 'PLAY' && !isDone(state, x.id) && !state.owned[x.id]).map((x) => ({ x, c: candidates(x.id, s).filter((c) => s.sharedOk || !/^shared/.test(c.kind))[0] })).filter((d) => d.c).slice(0, 4)
  const subGames = games.filter((x) => psCovers(x.id, s.region, s.tier))

  return (
    <div className="page">
      {g && (
        <section className="hero">
          <Img src={g.hero ?? g.screenshots?.[0]} alt="" className="hero-bg" />
          <div className="hero-content">
            <Img src={g.cover} alt={g.title} className="hero-cover" ratio="2/3" />
            <div className="hero-text">
              <span className="eyebrow">{t(s.lang, 'Play next')} · {MODES[s.mode].name}</span>
              <h1>{g.title}</h1>
              <p className="lead">{nextPlay.why}</p>
              <div className="row wrap">
                <Tag><Clock size={12} /> {g.hltb?.main ?? '?'}h main story</Tag>
                <Tag>Difficulty {g.difficulty?.overall ?? '?'}/10 (est.)</Tag>
                <Tag tone={ps ? 'ok' : ''}>{ps ? `In your PS Plus ${s.tier}` : s.tier === 'none' ? 'PS Plus tier not set (Settings)' : `Not in PS Plus ${s.tier} (${s.region})`}</Tag>
                {state.owned[g.id] ? <Tag tone="ok">Owned</Tag> : best && <Tag tone="red">Best: {fmtEgp(best.egp)} · {best.src}</Tag>}
              </div>
              <div className="row wrap">
                <button className="btn btn-primary" onClick={() => app.openGame(g.id)}>{t(s.lang, 'Continue journey')} <ChevronRight size={16} /></button>
                <button className="btn btn-ghost" onClick={() => app.set('games', g.id, 'done')}><Check size={16} />{t(s.lang, 'Mark completed')}</button>
              </div>
            </div>
          </div>
        </section>
      )}
      {!g && <section className="card pad"><h2><Trophy /> Journey complete for {MODES[s.mode].name}!</h2></section>}

      <div className="stats">
        <Stat icon={Trophy} label={t(s.lang, 'Franchise progress')} value={`${Math.round((done / (core.length || 1)) * 100)}%`} sub={`${done}/${core.length} steps`} />
        <Stat icon={Clock} label={t(s.lang, 'Remaining hours')} value={`${Math.round(remH)}h`} sub="main stories (HLTB)" />
        <Stat icon={Film} label={t(s.lang, 'Remaining video')} value={fmtMin(remV)} sub="one recap per WATCH step" />
        <Stat icon={Wallet} label={t(s.lang, 'Remaining cost')} value={fmtEgp(p.remaining)} sub={`${s.sharedOk ? 'cheapest' : 'ownership'} route${p.unverified.length ? ` · ${p.unverified.length} price(s) unverified` : ''}`} />
      </div>

      <div className="two">
        <section className="card pad">
          <h3><Eye size={18} /> {t(s.lang, 'Watch next')}</h3>
          {nextWatch ? <>
            <p className="small">{short(nextWatch.game)} — {nextWatch.why}</p>
            {recap ? <VideoCard v={recap} /> : <p className="muted">No verified recap for this game yet. Use “Search YouTube” on the Watchlist page.</p>}
            <button className="btn btn-sm btn-ghost" onClick={() => app.set('games', nextWatch.id, 'done')}><Check size={14} /> Mark {short(nextWatch.game)} as understood</button>
          </> : <p className="muted">No recaps left in this journey.</p>}
        </section>
        <section className="card pad">
          <h3><Gamepad2 size={18} /> Current game</h3>
          {playing ? <>
            <p><b>{playing.title}</b></p>
            {(() => { const it = playing.chapters?.items ?? []; const d = it.filter((c) => ['done', 'skipped'].includes(state.chapters[`${playing.id}:${c.n}`])).length; return <Progress value={it.length ? (d / it.length) * 100 : 0} label={`${d}/${it.length} ${playing.chapters?.label ?? 'chapters'}`} /> })()}
            <button className="btn btn-sm" onClick={() => app.go('missions', playing.id)}>Open mission tracker</button>
          </> : <p className="muted">No game in progress. Open your next game and tap “In Progress”.</p>}
          {nextStep && <p className="small">Next journey step: <Act act={nextStep.act} /> {short(nextStep.game)}</p>}
        </section>
      </div>

      <section>
        <div className="row between"><h3>Best verified deals for your next games</h3><button className="btn btn-sm btn-ghost" onClick={() => app.go('deals')}>All deals</button></div>
        <p className="small muted">Static research snapshot from {stores.verified ?? RESEARCH_DATE} — not live prices.</p>
        <div className="offers">{deals.length ? deals.map(({ x, c }) => <Offer key={x.id} c={{ ...c, label: `${short(x.game)} — ${c.label}` }} />) : <p className="muted">No verified offers loaded.</p>}</div>
      </section>
      <section>
        <h3><Crown size={18} /> In your subscription ({s.tier === 'none' ? 'no PS Plus set' : `${s.tier}, ${s.region}`})</h3>
        <div className="chips">{subGames.length ? subGames.map((x) => <button key={x.id} className="chip" onClick={() => app.openGame(x.id)}>{short(x)}</button>) : <span className="muted small">No games — set your PS Plus tier and region in Settings.</span>}</div>
      </section>
    </div>
  )
}

// ---------- Journey ----------
export function Journey() {
  const app = useApp()
  const { state, setting } = app
  const s = state.settings
  const list = steps(s.mode)
  return (
    <div className="page">
      <h1>My Journey</h1>
      <div className="seg seg-wide">{Object.entries(MODES).map(([k, m]) => <button key={k} className={s.mode === k ? 'on' : ''} onClick={() => setting('mode', k)}>{m.name}</button>)}</div>
      <p className="muted">{MODES[s.mode].desc}</p>
      <ol className="road">
        {list.map((st, i) => <StepCard key={st.id + i} st={st} i={i} prev={list[i - 1]} next={list[i + 1]} />)}
      </ol>
    </div>
  )
}

function StepCard({ st, i, prev, next }) {
  const app = useApp()
  const { state } = app
  const s = state.settings
  const g = st.game
  const done = isDone(state, st.id)
  const ps = psCovers(g.id, s.region, s.tier)
  const best = candidates(g.id, s).filter((c) => s.sharedOk || !/^shared/.test(c.kind))[0]
  const recap = recapsFor(g.id, s.vidLang)[0]
  const watch = st.act === 'WATCH'
  return (
    <li className={`step step-${st.act} ${done ? 'is-done' : ''}`}>
      <span className="step-n">{done ? <Check size={14} /> : i + 1}</span>
      <div className="step-card">
        <button className="step-cover" onClick={() => app.openGame(g.id)} aria-label={`Open ${g.title}`}>
          <Img src={watch && recap ? `https://i.ytimg.com/vi/${recap.youtubeId}/hqdefault.jpg` : g.cover} alt={g.title} ratio={watch ? '16/9' : '2/3'} />
        </button>
        <div className="step-body">
          <div className="row wrap"><Act act={st.act} /><Tag>{year(g)}</Tag>{g.storyYear && <Tag>Story {g.storyYear}</Tag>}<span className="imp" title="Story importance">{'●'.repeat(st.imp)}{'○'.repeat(5 - st.imp)}</span></div>
          <h3>{g.title}</h3>
          <p className="small">{st.why}</p>
          <div className="row wrap small muted">
            <span><Clock size={12} /> {watch ? (recap ? `${recap.duration} recap` : 'recap: unverified') : `${g.hltb?.main ?? g.hltb?.dlc?.[0]?.hours ?? '?'}h`}</span>
            {(g.protagonists ?? []).length > 0 && <span>· {(g.protagonists ?? []).map((c) => characters.find((x) => x.id === c)?.name ?? c).join(', ')}</span>}
            {!watch && <span>· {ps ? `PS Plus ${ps.tier}` : psEntries(g.id, s.region).some((e) => e.status === 'current') ? 'PS Plus (higher tier)' : 'Not in PS Plus'}</span>}
            {!watch && <span>· {state.owned[g.id] ? 'Owned' : best ? `from ${fmtEgp(best.egp)}` : 'price unverified'}</span>}
          </div>
          <div className="small muted">{prev && <>← {short(prev.game)} </>}{next && <> · next → {short(next.game)}</>}</div>
          <div className="row wrap">
            <button className={`btn btn-sm ${done ? 'btn-ok' : ''}`} onClick={() => app.set('games', g.id, done ? 'not' : 'done')}><Check size={14} />{done ? 'Completed' : 'Mark completed'}</button>
            <button className="btn btn-sm btn-ghost" onClick={() => (watch && recap ? app.openVideo(recap) : app.openGame(g.id))}>{watch ? 'Watch recap' : 'Open details'} <ChevronRight size={14} /></button>
          </div>
        </div>
      </div>
    </li>
  )
}

// ---------- All games ----------
const LIBS = [['all', 'All'], ['owned', 'Owned'], ['playing', 'Playing'], ['done', 'Completed'], ['skipped', 'Skipped'], ['wish', 'Wishlist']]
export function AllGames() {
  const app = useApp()
  const { state } = app
  const [kind, setKind] = useState('all')
  const [lib, setLib] = useState('all')
  const [sort, setSort] = useState('release')
  const [q, setQ] = useState('')
  const list = useMemo(() => {
    let l = games.filter((g) => (kind === 'all' || g.kind === kind) && (!q || `${g.title} ${g.short}`.toLowerCase().includes(q.toLowerCase())))
    l = l.filter((g) => lib === 'all' || (lib === 'owned' ? state.owned[g.id] : lib === 'wish' ? state.wishlist[g.id] : state.games[g.id] === lib))
    const by = { release: (a, b) => (a.releaseDate ?? '').localeCompare(b.releaseDate ?? ''), story: (a, b) => (a.storySort ?? 9e9) - (b.storySort ?? 9e9), rating: (a, b) => (b.ratings?.metacritic ?? 0) - (a.ratings?.metacritic ?? 0), length: (a, b) => (a.hltb?.main ?? 99) - (b.hltb?.main ?? 99), title: (a, b) => a.title.localeCompare(b.title) }
    return [...l].sort(by[sort])
  }, [kind, lib, sort, q, state])
  return (
    <div className="page">
      <h1>All Games <span className="muted">({games.length})</span></h1>
      <div className="toolbar">
        <input className="input" placeholder="Filter games…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Filter games" />
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Type">{['all', 'remake', 'original', 'remaster', 'dlc', 'spinoff'].map((k) => <option key={k}>{k}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">{[['release', 'Release date'], ['story', 'Story year'], ['rating', 'Critic score'], ['length', 'Shortest'], ['title', 'Title']].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
      </div>
      <div className="seg">{LIBS.map(([k, l]) => <button key={k} className={lib === k ? 'on' : ''} onClick={() => setLib(k)}>{l}</button>)}</div>
      <div className="grid-games">
        {list.map((g) => (
          <button key={g.id} className={`gcard st-${state.games[g.id] ?? 'not'}`} onClick={() => app.openGame(g.id)}>
            <Img src={g.cover} alt={g.title} ratio="2/3" />
            <div className="gcard-info"><b>{short(g)}</b><span>{year(g)} · {g.kind}{g.ratings?.metacritic ? ` · MC ${g.ratings.metacritic}` : ''}</span></div>
            {state.games[g.id] === 'done' && <span className="gcard-badge"><Check size={14} /></span>}
          </button>
        ))}
        {!list.length && <p className="muted">No games in this list. Open a game, then set its status, mark it owned, or add it to your wishlist.</p>}
      </div>
      {(upcoming.announced?.length > 0 || upcoming.rumors?.length > 0) && <section className="card pad">
        <h3>Upcoming</h3>
        {upcoming.announced?.map((u, i) => <p key={i}><Tag tone="ok">Officially announced</Tag> <b>{u.title}</b> {u.date && `— ${u.date}`} <Src href={u.source} /></p>)}
        {upcoming.rumors?.map((u, i) => <p key={i} className="muted"><Tag>Unconfirmed rumor</Tag> {u.title} <Src href={u.source} /></p>)}
      </section>}
    </div>
  )
}

// ---------- Timeline ----------
export function Timeline() {
  const app = useApp()
  const { state } = app
  const list = games.filter((g) => g.storySort).sort((a, b) => a.storySort - b.storySort)
  return (
    <div className="page">
      <h1>Story Timeline</h1>
      <p className="muted">In-universe order. Overviews are spoiler-free; character arcs unlock when you complete a game (or turn on spoilers).</p>
      <ol className="timeline">
        {list.map((g) => (
          <li key={g.id} className={`tl tl-${g.kind}`}>
            <span className="tl-year">{g.storyYear}</span>
            <button className="tl-card" onClick={() => app.openGame(g.id)}>
              <Img src={g.cover} alt={g.title} ratio="2/3" />
              <div>
                <div className="row wrap"><Tag tone={g.kind === 'spinoff' ? '' : 'red'}>{g.kind}</Tag>{isDone(state, g.id) && <Tag tone="ok">Done</Tag>}</div>
                <b>{g.title}</b>
                <p className="small">{g.overview}</p>
              </div>
            </button>
          </li>
        ))}
      </ol>
    </div>
  )
}

// ---------- Watchlist ----------
export function Watchlist() {
  const app = useApp()
  const { state, setting } = app
  const s = state.settings
  const [all, setAll] = useState(false)
  const watchSteps = steps(s.mode).filter((x) => x.act === 'WATCH' || (all && x.act === 'OPTIONAL'))
  const required = watchSteps.map((st) => ({ st, v: recapsFor(st.id, s.vidLang) })).filter((x) => x.v.length)
  const total = required.reduce((a, x) => a + vidMin(x.v[0]), 0)
  const left = required.filter((x) => !state.watched[x.v[0].youtubeId]).reduce((a, x) => a + vidMin(x.v[0]), 0)
  const franchise = videos.filter((v) => v.gameId === 'franchise')
  return (
    <div className="page">
      <h1>My Watchlist</h1>
      <div className="stats">
        <Stat icon={Film} label="Total recap time" value={fmtMin(total)} sub={`${required.length} games · ${MODES[s.mode].short}`} />
        <Stat icon={Clock} label="Left to watch" value={fmtMin(left)} />
      </div>
      <div className="toolbar">
        <div className="seg"><button className={s.vidLang === 'ar' ? 'on' : ''} onClick={() => setting('vidLang', 'ar')}>Arabic first</button><button className={s.vidLang === 'en' ? 'on' : ''} onClick={() => setting('vidLang', 'en')}>English first</button></div>
        <label className="chk-inline"><input type="checkbox" checked={all} onChange={(e) => setAll(e.target.checked)} /> Include optional</label>
      </div>
      {watchSteps.map((st) => {
        const vs = recapsFor(st.id, s.vidLang)
        return (
          <section key={st.id} className="watch-block">
            <div className="row between"><h3><Act act={st.act} /> {st.game.title}</h3><span className="small muted">Watch before: {short(steps(s.mode)[steps(s.mode).findIndex((x) => x.id === st.id) + 1]?.game) ?? '—'}</span></div>
            {vs.length ? <div className="grid-videos">{vs.map((v) => <VideoCard key={v.youtubeId} v={v} />)}</div> : <p className="muted">No verified recap found — <a href={`https://www.youtube.com/results?search_query=${encodeURIComponent(st.game.title + ' story recap')}`} target="_blank" rel="noreferrer">search YouTube</a>.</p>}
          </section>
        )
      })}
      {franchise.length > 0 && <section className="watch-block"><h3>Whole-franchise recaps</h3><div className="grid-videos">{franchise.map((v) => <VideoCard key={v.youtubeId} v={v} />)}</div></section>}
      <section className="watch-block"><h3>Guides for games you play</h3><div className="grid-videos">{videos.filter((v) => /guide|gameplay|walkthrough/.test(v.kind) && v.gameId !== 'franchise').map((v) => <VideoCard key={v.youtubeId} v={v} compact />)}</div></section>
    </div>
  )
}

// ---------- Missions ----------
export function Missions({ param }) {
  const app = useApp()
  const { state } = app
  const playable = games.filter((g) => g.chapters?.items?.length)
  const [id, setId] = useState(param && gameById[param] ? param : (playable.find((g) => state.games[g.id] === 'playing') ?? playable[0])?.id)
  const g = gameById[id]
  return (
    <div className="page">
      <h1>Mission Tracker</h1>
      <div className="chips">{playable.map((x) => <button key={x.id} className={`chip ${x.id === id ? 'on' : ''}`} onClick={() => setId(x.id)}>{short(x)}</button>)}</div>
      {g && <section className="card pad">
        <div className="row between wrap"><h2>{g.title}</h2><StatusPicker id={g.id} /></div>
        {g.campaignsNote && <div className="callout"><b>Which campaign first?</b><p>{g.campaignsNote}</p></div>}
        <p className="small muted">HLTB main {g.hltb?.main ?? '?'}h · extras {g.hltb?.extras ?? '?'}h · recommended difficulty: {g.recommendedDifficulty ?? '—'}</p>
        <ChapterList g={g} />
        {videos.filter((v) => v.gameId === g.id && /walkthrough|guide/.test(v.kind)).map((v) => <VideoCard key={v.youtubeId} v={v} compact />)}
      </section>}
    </div>
  )
}

// ---------- PS Plus ----------
export function PSPlus() {
  const app = useApp()
  const { state, setting } = app
  const s = state.settings
  const ids = [...new Set(psplus.entries.map((e) => e.gameId))]
  return (
    <div className="page">
      <h1>PlayStation Plus</h1>
      <p className="muted">Snapshot verified {psplus.verified ?? 'unverified'}. Catalogs rotate monthly — check the source link before subscribing. Your account region decides the catalog; Egypt has no PS Store, so most Egyptian players use a US, UK, SA or AE account.</p>
      <div className="toolbar">
        <select value={s.region} onChange={(e) => setting('region', e.target.value)} aria-label="Region">{REGIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>
        <select value={s.tier} onChange={(e) => setting('tier', e.target.value)} aria-label="My tier">{TIERS.map((k) => <option key={k} value={k}>{k === 'none' ? 'No subscription' : k}</option>)}</select>
      </div>
      <div className="chips">{['Essential', 'Extra', 'Premium'].map((k) => <span key={k} className={`chip ${s.tier === k ? 'on' : ''}`}>{k}: {tierPrice(s.region, k) ?? 'price unverified'}</span>)}</div>
      {psplus.tiers?.[s.region]?.notes && <p className="small muted">{psplus.tiers[s.region].notes}</p>}
      <div className="ps-grid">
        {ids.map((id) => {
          const g = gameById[id]
          const es = psEntries(id, s.region)
          const cov = psCovers(id, s.region, s.tier)
          return (
            <div key={id} className={`card ps-card ${cov ? 'ok' : ''}`}>
              <Img src={g?.cover} alt={g?.title ?? id} ratio="2/3" />
              <div>
                <b>{short(g) ?? id}</b>
                {es.length ? es.map((e, i) => <div key={i} className="small"><Tag tone={e.status === 'current' ? 'ok' : e.status === 'previous' ? '' : 'red'}>{e.tier}</Tag> {e.edition} {e.since && `· since ${e.since}`} {e.removal && `· leaves ${e.removal}`} <Src href={e.source} /></div>) : <p className="small muted">Unverified for {s.region}</p>}
                {cov && <p className="small ok-text">✓ Included in your {s.tier}</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

// ---------- Deals ----------
export function Deals() {
  const app = useApp()
  const { state } = app
  const s = state.settings
  const [store, setStore] = useState('all')
  const [kind, setKind] = useState('all')
  const offers = stores.offers.filter((o) => (store === 'all' || o.storeId === store) && (kind === 'all' || o.kind === kind))
  const kinds = [...new Set(stores.offers.map((o) => o.kind))]
  const guide = stores.sharedAccountGuide
  return (
    <div className="page">
      <h1>Prices & Deals</h1>
      <p className="small warn"><AlertTriangle size={12} /> Static research snapshot verified {stores.verified ?? '—'}. Not live — open the product link to confirm today’s price.</p>
      <div className="toolbar">
        <select value={store} onChange={(e) => setStore(e.target.value)} aria-label="Store"><option value="all">All stores</option>{stores.stores.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</select>
        <select value={kind} onChange={(e) => setKind(e.target.value)} aria-label="Delivery type"><option value="all">All types</option>{kinds.map((k) => <option key={k}>{k}</option>)}</select>
      </div>
      <div className="deal-grid">
        {offers.map((o, i) => (
          <a key={i} className={`deal ${/^shared/.test(o.kind) ? 'offer-shared' : ''}`} href={o.url} target="_blank" rel="noreferrer">
            <Img src={o.image ?? gameById[o.gameIds?.[0]]?.cover} alt={o.product} ratio="1/1" />
            <div className="deal-body">
              <b>{o.product}</b>
              <span className="small muted">{stores.stores.find((x) => x.id === o.storeId)?.name} · {o.platform} · {o.kind}</span>
              <div className="row"><span className="price">{o.priceMaxEGP && o.priceMaxEGP !== o.priceEGP ? `${fmtEgp(o.priceEGP)} – ${o.priceMaxEGP.toLocaleString('en-US')}` : fmtEgp(o.priceEGP)}</span>{o.originalEGP && <s className="muted small">{fmtEgp(o.originalEGP)}</s>}{o.discountPct && <Tag tone="red">-{o.discountPct}%</Tag>}</div>
              <span className="small">{o.availability} · verified {o.verified}</span>
              {o.dlc && <span className="small">DLC: {o.dlc}</span>}
              {o.restrictions && <span className="small muted clamp" title={o.restrictions}>{o.restrictions}</span>}
            </div>
          </a>
        ))}
        {!offers.length && <p className="muted">No offers match.</p>}
      </div>
      <h3>Official PS Store prices ({s.region})</h3>
      <div className="offers">{psplus.storePrices.filter((p) => p.region === s.region).map((p, i) => <Offer key={i} c={{ label: `${short(gameById[p.gameId]) ?? p.gameId} — ${p.edition}`, src: 'PS Store ' + p.region, kind: 'own-account', egp: candidates(p.gameId, s).find((c) => c.src.startsWith('PS Store') && c.label === p.edition)?.egp, orig: `${p.currency} ${p.sale ?? p.price}${p.sale ? ` (was ${p.price})` : ''}`, url: p.url, verified: p.verified }} />)}</div>
      {guide && <section className="card pad"><h3>Shared accounts — read before buying</h3>
        {Object.entries(guide).map(([k, v]) => <Fact key={k} k={k} v={typeof v === 'string' ? v : Array.isArray(v) ? v.map((x) => (typeof x === 'string' ? x : x.url ?? JSON.stringify(x))).join(' · ') : JSON.stringify(v)} />)}
      </section>}
      <h3>Stores</h3>
      <div className="two">{stores.stores.map((x) => <div key={x.id} className="card pad"><b>{x.name}</b> <Src href={x.url}>site</Src><p className="small">{x.type}</p><p className="small muted">{x.policies}</p>{x.warranty && <p className="small">Warranty: {x.warranty}</p>}</div>)}</div>
    </div>
  )
}

// ---------- Planner ----------
export function Planner() {
  const app = useApp()
  const { state, setting, toggle } = app
  const s = state.settings
  const results = Object.keys(STRATEGIES).map((k) => [k, plan(state, k)])
  const playGames = [...new Set([...steps('A'), ...steps('B')].filter((x) => x.act === 'PLAY').map((x) => x.game))]
  return (
    <div className="page">
      <h1>Smart Buying Planner</h1>
      <section className="card pad form">
        <label>Budget (EGP)<input className="input" type="number" min="0" value={s.budget} onChange={(e) => setting('budget', +e.target.value)} /></label>
        <label>PS Plus tier<select value={s.tier} onChange={(e) => setting('tier', e.target.value)}>{TIERS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
        <label>Account region<select value={s.region} onChange={(e) => setting('region', e.target.value)}>{REGIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>Format<select value={s.format} onChange={(e) => setting('format', e.target.value)}><option value="digital">Digital</option><option value="physical">Physical</option><option value="any">Any</option></select></label>
        <label>Edition<select value={s.edition} onChange={(e) => setting('edition', e.target.value)}><option value="standard">Standard</option><option value="gold">Gold</option><option value="deluxe">Deluxe</option></select></label>
        <label>Journey<select value={s.scope} onChange={(e) => setting('scope', e.target.value)}><option value="A">Modern-only</option><option value="B">Complete (best overall)</option></select></label>
        <label className="chk-inline"><input type="checkbox" checked={s.sharedOk} onChange={(e) => setting('sharedOk', e.target.checked)} /> Shared accounts OK</label>
        <label className="chk-inline"><input type="checkbox" checked={s.dlc} onChange={(e) => setting('dlc', e.target.checked)} /> Include story DLC</label>
        <label>1 USD = EGP<input className="input" type="number" min="1" value={s.usdToEgp} onChange={(e) => setting('usdToEgp', +e.target.value)} /></label>
      </section>
      <details className="card pad"><summary>Games I already own ({Object.keys(state.owned).length})</summary>
        <div className="chips">{playGames.map((g) => <button key={g.id} className={`chip ${state.owned[g.id] ? 'on' : ''}`} onClick={() => toggle('owned', g.id)}>{short(g)}</button>)}</div>
      </details>
      <div className="three">
        {results.map(([k, r]) => (
          <section key={k} className={`card pad plan ${r.total <= s.budget ? '' : 'over'}`}>
            <h3>{STRATEGIES[k].name}</h3>
            <div className="big">{fmtEgp(r.total)}</div>
            <Progress value={Math.min(100, (r.total / (s.budget || 1)) * 100)} label={r.total <= s.budget ? 'Within budget' : `Over budget by ${fmtEgp(r.total - s.budget)}`} />
            <div className="facts">
              <Fact k="Remaining (not yet completed)" v={fmtEgp(r.remaining)} />
              <Fact k="Cost per purchased game" v={fmtEgp(r.perGame)} />
              <Fact k="Free via PS Plus / owned" v={`${r.free.length} games`} />
              <Fact k="Bundle savings" v={r.applied.length ? fmtEgp(r.applied.reduce((a, b) => a + b.save, 0)) : 'None applied'} />
              <Fact k="vs buying individually" v={`${fmtEgp(r.individual)} → save ${fmtEgp(r.savings)}`} />
              <Fact k="Gameplay hours" v={`${Math.round(r.hours)}h`} />
              <Fact k="Cost per hour" v={fmtEgp(r.perHour)} />
              <Fact k="Subscription (extra)" v={s.tier === 'none' ? 'None' : `${s.tier}: ${r.tierCost ?? 'price unverified'}`} />
            </div>
            {r.applied.map((b, i) => <p key={i} className="small ok-text">Bundle: {b.name} ({b.games.join(', ')}) saves {fmtEgp(b.save)}</p>)}
            <h4>Buy in this order</h4>
            <ol className="buy-list">
              {r.rows.map((row) => (
                <li key={row.g.id} className={isDone(state, row.g.id) ? 'is-done' : ''}>
                  <span>{short(row.g)}</span>
                  <span className="small">
                    {row.status === 'owned' && 'Owned'}
                    {row.status === 'psplus' && `PS Plus ${row.ps.tier}`}
                    {row.status === 'included' && row.note}
                    {row.status === 'bundle' && `In bundle`}
                    {row.status === 'unverified' && <span className="warn">Unverified</span>}
                    {row.status === 'buy' && <a href={row.best.url} target="_blank" rel="noreferrer">{fmtEgp(row.egp)} · {row.best.src}{/^shared/.test(row.best.kind) ? ' (shared)' : ''}</a>}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        ))}
      </div>
      <p className="small muted"><Info size={12} /> Cheapest uses shared accounts only if you allow them. Ownership excludes shared accounts and follows your format choice. Complete prefers editions bundling story DLC. PS Store prices are converted with your USD→EGP rate (SAR/AED pegs; GBP ≈ 1.27 USD). Edition: Gold/Deluxe picks that edition when a verified offer exists, otherwise the cheapest edition.</p>
    </div>
  )
}

// ---------- Characters ----------
export function Characters() {
  const app = useApp()
  const { state } = app
  const [sel, setSel] = useState(characters[0]?.id)
  const c = characters.find((x) => x.id === sel)
  const spoil = state.settings.spoilers
  const n = characters.length
  const pos = Object.fromEntries(characters.map((x, i) => [x.id, [300 + 240 * Math.cos((2 * Math.PI * i) / n - Math.PI / 2), 270 + 230 * Math.sin((2 * Math.PI * i) / n - Math.PI / 2)]]))
  const edges = characters.flatMap((x) => (x.related ?? []).filter((r) => pos[r] && x.id < r).map((r) => [x.id, r]))
  return (
    <div className="page">
      <h1>Characters & Universe</h1>
      <div className="two">
        <svg viewBox="0 0 600 540" className="graph" role="img" aria-label="Character relationship map">
          {edges.map(([a, b]) => <line key={a + b} x1={pos[a][0]} y1={pos[a][1]} x2={pos[b][0]} y2={pos[b][1]} className={a === sel || b === sel ? 'edge on' : 'edge'} />)}
          {characters.map((x) => (
            <g key={x.id} transform={`translate(${pos[x.id][0]},${pos[x.id][1]})`} className={`node ${x.id === sel ? 'on' : ''}`} onClick={() => setSel(x.id)} tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && setSel(x.id)} role="button" aria-label={x.name}>
              <circle r={x.id === sel ? 26 : 20} />
              <text y={x.id === sel ? 42 : 36} textAnchor="middle">{x.name.split(' ')[0]}</text>
            </g>
          ))}
        </svg>
        {c && <section className="card pad char">
          <div className="row"><Img src={c.portrait} alt={c.name} className="portrait" ratio="1/1" /><div><h2>{c.name}</h2><div className="chips">{(c.games ?? []).map((gid) => <button key={gid} className="chip" onClick={() => app.openGame(gid)}>{short(gameById[gid]) ?? gid}</button>)}</div></div></div>
          <p>{c.bio}</p>
          <h4>Personal storyline</h4>
          <ol className="arc">{(c.arc ?? []).map((a, i) => {
            const open = spoil || !a.spoilerGate || isDone(state, a.spoilerGate)
            return <li key={i}><b>{short(gameById[a.gameId]) ?? a.gameId}</b> {open ? a.text : <span className="locked"><Lock size={12} /> Complete {short(gameById[a.spoilerGate]) ?? a.spoilerGate} to unlock</span>}</li>
          })}</ol>
          <h4>Related</h4>
          <div className="chips">{(c.related ?? []).map((r) => <button key={r} className="chip" onClick={() => setSel(r)}>{characters.find((x) => x.id === r)?.name ?? r}</button>)}</div>
          {c.recommended?.length > 0 && <p className="small">To follow {c.name.split(' ')[0]}: {c.recommended.map((r) => short(gameById[r]) ?? r).join(' → ')}</p>}
        </section>}
      </div>
      <h3>Organizations, places, viruses & events</h3>
      <div className="org-grid">{orgs.map((o) => <div key={o.id} className="card pad"><Tag tone="red">{o.kind}</Tag><b> {o.name}</b><p className="small">{o.desc}</p><p className="small muted">{(o.games ?? []).map((g) => short(gameById[g]) ?? g).join(' · ')}</p></div>)}</div>
    </div>
  )
}

// ---------- Compare ----------
const ps5Score = (g) => (!g.ps5 ? null : /native/i.test(g.ps5.how) ? 10 : /backward/i.test(g.ps5.how) ? 6 : /cloud/i.test(g.ps5.how) ? 3 : 0)
export function Compare() {
  const app = useApp()
  const { state } = app
  const s = state.settings
  const pool = games.filter((g) => g.kind !== 'spinoff' && g.kind !== 'dlc')
  const [sel, setSel] = useState(['re2r', 're4r', 're7', 're8'].filter((id) => gameById[id]))
  const chosen = sel.map((id) => gameById[id])
  const imp = Object.fromEntries(steps('A').map((x) => [x.id, x.imp * 2]))
  const price = (g) => candidates(g.id, s).filter((c) => s.sharedOk || !/^shared/.test(c.kind))[0]?.egp ?? null
  const metrics = [
    ['PS5 optimisation', ps5Score, 10], ['Controller difficulty', (g) => g.difficulty?.controller, 10], ['Combat difficulty', (g) => g.difficulty?.combat, 10],
    ['Puzzle difficulty', (g) => g.difficulty?.puzzle, 10], ['Horror level', (g) => g.difficulty?.horror, 10], ['Beginner friendly', (g) => g.difficulty?.beginner, 10],
    ['Story importance', (g) => imp[g.id] ?? null, 10], ['Critic score', (g) => g.ratings?.metacritic ?? g.ratings?.opencritic, 100], ['Player score', (g) => g.ratings?.user, 10],
    ['Main story (h)', (g) => g.hltb?.main, 60], ['Chapters / divisions', (g) => g.chapters?.items?.length || null, 30],
    ['Best price (EGP)', price, Math.max(1, ...pool.map(price).filter(Boolean))], ['Hours per 100 EGP', (g) => (price(g) && g.hltb?.main ? +((g.hltb.main / price(g)) * 100).toFixed(1) : null), 5],
  ]
  return (
    <div className="page">
      <h1>Game Comparison</h1>
      <div className="chips">{pool.map((g) => <button key={g.id} className={`chip ${sel.includes(g.id) ? 'on' : ''}`} onClick={() => setSel(sel.includes(g.id) ? sel.filter((x) => x !== g.id) : [...sel, g.id].slice(-5))}>{short(g)}</button>)}</div>
      <p className="small muted">Pick up to 5. Difficulty values are analytical estimates.</p>
      <div className="cmp-cards">{chosen.map((g, i) => (
        <div key={g.id} className={`card cmp-card c${i}`}>
          <Img src={g.screenshots?.[0] ?? g.cover} alt={g.title} ratio="16/9" />
          <div className="pad"><b>{g.title}</b>
            <p className="small">{year(g)} · {g.ps5?.camera ?? '—'} · {g.beginner?.focus ?? '—'}</p>
            <p className="small">{g.ps5?.how ?? '—'} · PS Plus ({s.region}): {psEntries(g.id, s.region).find((e) => e.status === 'current')?.tier ?? 'not included'}</p>
          </div>
        </div>))}
      </div>
      <div className="cmp-metrics">{metrics.map(([label, fn, max]) => (
        <div key={label} className="cmp-metric"><h4>{label}</h4>
          {chosen.map((g, i) => { const v = fn(g); return <div key={g.id} className={`cmp-bar c${i}`}><span>{short(g)}</span><div className="meter-track"><div className="meter-fill" style={{ width: `${v == null ? 0 : Math.min(100, (v / max) * 100)}%` }} /></div><b>{v == null ? '—' : label.includes('EGP') ? fmtEgp(v) : v}</b></div> })}
        </div>))}
      </div>
    </div>
  )
}

// ---------- Settings ----------
export function Settings() {
  const app = useApp()
  const { state, setting, replace, reset } = app
  const s = state.settings
  const file = useRef()
  const [msg, setMsg] = useState('')
  const exportJson = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `re-companion-${new Date().toISOString().slice(0, 10)}.json` })
    a.click()
    URL.revokeObjectURL(a.href)
  }
  const importJson = async (f) => {
    try {
      const d = JSON.parse(await f.text())
      if (!d || typeof d !== 'object' || !d.settings) throw new Error('Not a companion export file')
      replace(d)
      setMsg('Imported ✓')
    } catch (e) { setMsg(`Import failed: ${e.message}`) }
  }
  return (
    <div className="page">
      <h1>Settings</h1>
      <section className="card pad form">
        <label>Language<select value={s.lang} onChange={(e) => setting('lang', e.target.value)}><option value="en">English</option><option value="ar">العربية (RTL)</option></select></label>
        <label>Journey mode<select value={s.mode} onChange={(e) => setting('mode', e.target.value)}>{Object.entries(MODES).map(([k, m]) => <option key={k} value={k}>{m.name}</option>)}</select></label>
        <label>PSN account region<select value={s.region} onChange={(e) => setting('region', e.target.value)}>{REGIONS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label>PS Plus tier<select value={s.tier} onChange={(e) => setting('tier', e.target.value)}>{TIERS.map((k) => <option key={k} value={k}>{k}</option>)}</select></label>
        <label>Recap language<select value={s.vidLang} onChange={(e) => setting('vidLang', e.target.value)}><option value="ar">Arabic first</option><option value="en">English first</option></select></label>
        <label>1 USD = EGP<input className="input" type="number" value={s.usdToEgp} onChange={(e) => setting('usdToEgp', +e.target.value)} /></label>
        <label className="chk-inline"><input type="checkbox" checked={s.spoilers} onChange={(e) => setting('spoilers', e.target.checked)} /> Show spoilers everywhere</label>
        <label className="chk-inline"><input type="checkbox" checked={s.sharedOk} onChange={(e) => setting('sharedOk', e.target.checked)} /> Shared-account offers are acceptable</label>
      </section>
      <section className="card pad">
        <h3>Your data</h3>
        <p className="small muted">Progress saves in this browser automatically. Export a JSON backup to move it to another device.</p>
        <div className="row wrap">
          <button className="btn" onClick={exportJson}><Download size={14} /> Export JSON</button>
          <button className="btn btn-ghost" onClick={() => file.current.click()}><Upload size={14} /> Import JSON</button>
          <input ref={file} type="file" accept="application/json" hidden onChange={(e) => e.target.files[0] && importJson(e.target.files[0])} />
          <button className="btn btn-danger" onClick={() => window.confirm('Reset ALL progress and settings? This cannot be undone (export first).') && reset()}><RotateCcw size={14} /> Reset progress</button>
        </div>
        {msg && <p className="small">{msg}</p>}
      </section>
      <section className="card pad">
        <h3>Assumptions (change them above)</h3>
        <ul className="small">
          <li>No PS Plus subscription and a US PSN account by default — your real region is not assumed to be Egypt (no Egyptian PS Store exists).</li>
          <li>1 USD = {s.usdToEgp} EGP is an editable estimate, used only to compare official PS Store prices with Egyptian EGP offers.</li>
          <li>Shared-account offers are hidden from recommendations until you allow them: they are not ownership.</li>
          <li>All prices, PS Plus catalogs and videos are a research snapshot from {RESEARCH_DATE}. Nothing here is live.</li>
          <li>Difficulty scores (1–10) are analytical estimates for a newcomer, not official ratings.</li>
        </ul>
      </section>
    </div>
  )
}
