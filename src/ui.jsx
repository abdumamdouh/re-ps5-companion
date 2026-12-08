import { useState, createContext, useContext } from 'react'
import { X, Play, Eye, Check, ExternalLink, Gamepad2, Clock, Star, ShoppingCart, Tv, AlertTriangle, MonitorPlay } from 'lucide-react'
import { gameById, games, characters } from './data/index.js'
import { videosFor, candidates, psEntries, fmtEgp, fmtMin, year } from './lib.js'
import { t } from './i18n.js'

export const Ctx = createContext(null)
export const useApp = () => useContext(Ctx)

export function Img({ src, alt, className, ratio }) {
  const [bad, setBad] = useState(!src)
  if (bad) return <div className={`img-fallback ${className ?? ''}`} style={ratio ? { aspectRatio: ratio } : null}><span>{alt}</span></div>
  return <img src={src} alt={alt} loading="lazy" decoding="async" className={className} style={ratio ? { aspectRatio: ratio } : null} onError={() => setBad(true)} />
}

const ACT_ICON = { PLAY: Gamepad2, WATCH: Eye, OPTIONAL: Star, SKIP: X }
export function Act({ act }) {
  const { lang } = useApp().state.settings
  const I = ACT_ICON[act] ?? Star
  return <span className={`act act-${act}`}><I size={13} />{t(lang, act)}</span>
}

export const Tag = ({ children, tone }) => <span className={`tag ${tone ? 'tag-' + tone : ''}`}>{children}</span>

export function Meter({ label, value, max = 10, hint }) {
  return (
    <div className="meter" title={hint}>
      <span>{label}</span>
      <div className="meter-track"><div className="meter-fill" style={{ width: `${((value ?? 0) / max) * 100}%`, opacity: value == null ? 0.2 : 1 }} /></div>
      <b>{value ?? '—'}</b>
    </div>
  )
}

export const Src = ({ href, children }) => href ? <a className="src" href={href} target="_blank" rel="noreferrer">{children ?? 'source'} <ExternalLink size={11} /></a> : null

export function Progress({ value, label }) {
  return (
    <div className="progress">
      {label && <div className="progress-label"><span>{label}</span><b>{Math.round(value)}%</b></div>}
      <div className="progress-track"><div className="progress-fill" style={{ width: `${value}%` }} /></div>
    </div>
  )
}

export function VideoCard({ v, compact }) {
  const { state, toggle, openVideo } = useApp()
  const seen = !!state.watched[v.youtubeId]
  return (
    <div className={`video ${seen ? 'is-seen' : ''} ${compact ? 'video-compact' : ''}`}>
      <button className="video-thumb" onClick={() => openVideo(v)} aria-label={`Play ${v.title}`}>
        <Img src={`https://i.ytimg.com/vi/${v.youtubeId}/hqdefault.jpg`} alt={v.title} ratio="16/9" />
        <span className="video-dur">{v.duration}</span>
        <span className="video-play"><Play size={22} fill="currentColor" /></span>
      </button>
      <div className="video-body">
        <div className="video-tags"><Tag tone={v.lang === 'ar' ? 'ar' : 'en'}>{v.lang === 'ar' ? 'عربي' : 'EN'}</Tag><Tag>{v.kind}</Tag>{gameById[v.gameId] && <Tag>{gameById[v.gameId].short ?? gameById[v.gameId].title}</Tag>}</div>
        <h4 dir="auto">{v.title}</h4>
        <p className="muted">{v.channel}</p>
        {!compact && v.why && <p className="small">{v.why}</p>}
        {!compact && v.spoilers && <p className="small warn"><AlertTriangle size={12} /> {v.spoilers}</p>}
        <div className="row">
          <button className={`btn btn-sm ${seen ? 'btn-ok' : ''}`} onClick={() => toggle('watched', v.youtubeId)}><Check size={14} />{seen ? 'Watched' : 'Mark watched'}</button>
          <a className="btn btn-sm btn-ghost" href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noreferrer"><MonitorPlay size={14} />YouTube</a>
        </div>
      </div>
    </div>
  )
}

export function VideoModal({ v, onClose }) {
  if (!v) return null
  return (
    <div className="modal" onClick={onClose} role="dialog" aria-modal="true">
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="row between"><h3 dir="auto">{v.title}</h3><button className="icon-btn" onClick={onClose} aria-label="Close" autoFocus><X /></button></div>
        <div className="embed"><iframe src={`https://www.youtube-nocookie.com/embed/${v.youtubeId}?autoplay=1`} title={v.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen /></div>
        <div className="row between"><span className="muted">{v.channel} · {v.duration}</span><a className="btn btn-sm" href={`https://www.youtube.com/watch?v=${v.youtubeId}`} target="_blank" rel="noreferrer"><ExternalLink size={14} />Open on YouTube</a></div>
      </div>
    </div>
  )
}

export const DIFF_KEYS = [['overall', 'Overall'], ['combat', 'Combat'], ['controller', 'Controller'], ['aiming', 'Aiming'], ['puzzle', 'Puzzles'], ['boss', 'Bosses'], ['horror', 'Horror'], ['jumpscares', 'Jump scares'], ['action', 'Action'], ['exploration', 'Exploration'], ['resources', 'Resource mgmt'], ['beginner', 'Beginner friendly']]

const yes = (v) => (v === true ? 'Yes' : v === false ? 'No' : v ?? 'Unverified')

export function StatusPicker({ id }) {
  const { state, set } = useApp()
  const cur = state.games[id] ?? 'not'
  const opts = [['not', 'Not Started'], ['playing', 'In Progress'], ['done', 'Completed'], ['skipped', 'Skipped']]
  return (
    <div className="seg" role="radiogroup" aria-label="Status">
      {opts.map(([k, l]) => <button key={k} role="radio" aria-checked={cur === k} className={cur === k ? 'on' : ''} onClick={() => set('games', id, k)}>{l}</button>)}
    </div>
  )
}

export function ChapterList({ g }) {
  const { state, set } = useApp()
  const items = g.chapters?.items ?? []
  if (!items.length) return <p className="muted">No reliable chapter list found for this game — track it as a whole with the status buttons.</p>
  const done = items.filter((c) => ['done', 'skipped'].includes(state.chapters[`${g.id}:${c.n}`])).length
  return (
    <div>
      <Progress value={(done / items.length) * 100} label={`${g.chapters.label ?? 'Chapters'} · ${done}/${items.length}`} />
      {!g.chapters.official && <p className="small warn"><AlertTriangle size={12} /> Unofficial tracking divisions — the game has no numbered chapters.</p>}
      <ol className="chapters">
        {items.map((c) => {
          const k = `${g.id}:${c.n}`
          const st = state.chapters[k] ?? 'not'
          return (
            <li key={k} className={`chapter st-${st}`}>
              <label className="chk"><input type="checkbox" aria-label={`Completed: ${c.name}`} checked={st === 'done'} onChange={(e) => set('chapters', k, e.target.checked ? 'done' : 'not')} /><span>{c.n}</span></label>
              <div className="chapter-body">
                <div className="row between"><b>{c.name}</b>{c.minutes && <span className="muted small"><Clock size={12} /> ~{fmtMin(c.minutes)}</span>}</div>
                {c.desc && <p className="small">{c.desc}</p>}
                {c.tip && <p className="small tip">Tip: {c.tip}</p>}
              </div>
              <select value={st} onChange={(e) => set('chapters', k, e.target.value)} aria-label={`Status of ${c.name}`}>
                <option value="not">Not Started</option><option value="progress">In Progress</option><option value="done">Completed</option><option value="skipped">Skipped</option>
              </select>
            </li>
          )
        })}
      </ol>
    </div>
  )
}

export function GameDrawer({ id, onClose }) {
  const app = useApp()
  const { state, toggle } = app
  const [tab, setTab] = useState('overview')
  const g = gameById[id]
  if (!g) return null
  const s = state.settings
  const vids = videosFor(g.id)
  const cands = candidates(g.id, s)
  const ps = psEntries(g.id)
  const dlcs = games.filter((x) => x.parent === g.id)
  const tabs = [['overview', 'Overview'], ['versions', 'Versions'], ['ps5', 'PS5'], ['difficulty', 'Difficulty'], ['missions', 'Missions'], ['media', 'Videos'], ['buy', 'Buy']]
  return (
    <div className="drawer-wrap" onClick={onClose}>
      <aside className="drawer" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label={g.title}>
        <div className="drawer-hero">
          <Img src={g.hero ?? g.screenshots?.[0] ?? g.cover} alt="" className="drawer-hero-img" />
          <button className="icon-btn drawer-close" onClick={onClose} aria-label="Close" autoFocus><X /></button>
          <div className="drawer-hero-info">
            <Img src={g.cover} alt={g.title} className="drawer-cover" ratio="2/3" />
            <div>
              <div className="row wrap"><Tag tone="red">{g.kind}</Tag><Tag>{year(g)}</Tag>{g.storyYear && <Tag>Story: {g.storyYear}</Tag>}</div>
              <h2>{g.title}</h2>
              <p className="muted small">{g.developer} · {g.publisher}</p>
              <StatusPicker id={g.id} />
              <div className="row wrap" style={{ marginTop: 8 }}>
                <button className={`btn btn-sm ${state.owned[g.id] ? 'btn-ok' : 'btn-ghost'}`} onClick={() => toggle('owned', g.id)}>{state.owned[g.id] ? '✓ Owned' : 'Mark as owned'}</button>
                <button className={`btn btn-sm ${state.wishlist[g.id] ? 'btn-ok' : 'btn-ghost'}`} onClick={() => toggle('wishlist', g.id)}>{state.wishlist[g.id] ? '♥ Wishlisted' : '♡ Wishlist'}</button>
              </div>
            </div>
          </div>
        </div>
        <nav className="tabs">{tabs.map(([k, l]) => <button key={k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>{l}</button>)}</nav>
        <div className="drawer-body">
          {tab === 'overview' && <>
            <p className="lead">{g.overview}</p>
            <div className="facts">
              <Fact k="Protagonists" v={(g.protagonists ?? []).map((c) => characters.find((x) => x.id === c)?.name ?? c).join(', ')} />
              <Fact k="Supporting" v={(g.supporting ?? []).join(', ')} />
              <Fact k="Recommended version" v={g.recommendedVersion} />
              <Fact k="Need previous games?" v={g.needPrevious} />
              <Fact k="New player suitability" v={g.newPlayer} />
              <Fact k="Length (HLTB)" v={g.hltb ? `Main ${g.hltb.main ?? '?'}h · +Extras ${g.hltb.extras ?? '?'}h · 100% ${g.hltb.completionist ?? '?'}h` : null} src={g.hltb?.url} />
              {g.hltb?.dlc?.length > 0 && <Fact k="DLC length" v={g.hltb.dlc.map((d) => `${d.name}: ${d.hours}h`).join(' · ')} />}
              <Fact k="Critics" v={g.ratings ? [g.ratings.metacritic && `Metacritic ${g.ratings.metacritic}`, g.ratings.opencritic && `OpenCritic ${g.ratings.opencritic}`].filter(Boolean).join(' · ') : null} src={g.ratings?.metacriticUrl ?? g.ratings?.opencriticUrl} />
              <Fact k="Players" v={g.ratings?.user ? `${g.ratings.user} (${g.ratings.userSource ?? 'user score'})` : null} src={g.ratings?.userUrl} />
              {dlcs.length > 0 && <Fact k="DLC" v={dlcs.map((d) => d.short ?? d.title).join(', ')} />}
              <Fact k="Related" v={(g.related ?? []).map((r) => gameById[r]?.short ?? r).join(', ')} />
            </div>
            {g.campaignsNote && <div className="callout"><b>Campaigns guide</b><p>{g.campaignsNote}</p></div>}
            {g.screenshots?.length > 0 && <div className="shots">{g.screenshots.slice(0, 4).map((u) => <Img key={u} src={u} alt={`${g.title} screenshot`} ratio="16/9" />)}</div>}
            <div className="row wrap">
              {g.trailerId && <button className="btn" onClick={() => app.openVideo({ youtubeId: g.trailerId, title: `${g.title} — Official trailer`, channel: 'Official', duration: '' })}><Play size={14} />Trailer</button>}
              {g.gameplayId && <button className="btn btn-ghost" onClick={() => app.openVideo({ youtubeId: g.gameplayId, title: `${g.title} — Gameplay`, channel: 'Official', duration: '' })}><Tv size={14} />Gameplay</button>}
            </div>
            <Sources list={g.sources} />
          </>}
          {tab === 'versions' && <>
            <div className="versions">
              {(g.versions ?? []).map((v, i) => (
                <div key={i} className="card pad">
                  <div className="row between"><b>{v.name}</b><Tag>{v.year}</Tag></div>
                  <div className="row wrap"><Tag tone="red">{v.kind}</Tag>{v.ps && <Tag>{v.ps}</Tag>}{v.sameStory && <Tag>Same story: {v.sameStory}</Tag>}</div>
                  <p className="small">{v.notes}</p>
                </div>
              ))}
            </div>
            {g.comparison?.length > 0 && <table className="cmp"><thead><tr><th>Aspect</th><th>Original</th><th>Remake</th></tr></thead>
              <tbody>{g.comparison.map((c, i) => <tr key={i}><td>{c.aspect}</td><td>{c.original}</td><td>{c.remake}</td></tr>)}</tbody></table>}
          </>}
          {tab === 'ps5' && g.ps5 && <>
            <div className={`callout ${/native/i.test(g.ps5.how) ? 'ok' : ''}`}><b>{g.ps5.how}</b>{g.ps5.upgrade && <p>{g.ps5.upgrade}</p>}</div>
            <div className="facts">
              <Fact k="Resolution" v={g.ps5.resolution} /><Fact k="Frame rate / modes" v={g.ps5.fps} />
              <Fact k="120 FPS" v={yes(g.ps5.fps120)} /><Fact k="Ray tracing" v={yes(g.ps5.rayTracing)} /><Fact k="HDR" v={yes(g.ps5.hdr)} />
              <Fact k="Haptics" v={yes(g.ps5.haptics)} /><Fact k="Adaptive triggers" v={yes(g.ps5.triggers)} />
              <Fact k="Install size" v={g.ps5.sizeGB ? `~${g.ps5.sizeGB} GB` : null} /><Fact k="PSVR2" v={g.ps5.psvr2} />
              <Fact k="Arabic subtitles" v={yes(g.ps5.arabicSubs)} /><Fact k="Arabic dub" v={yes(g.ps5.arabicDub)} />
              <Fact k="Camera" v={g.ps5.camera} /><Fact k="Aim assist" v={g.ps5.aimAssist} /><Fact k="Accessibility" v={g.ps5.accessibility} />
            </div>
            {g.ps5.notes && <p className="small">{g.ps5.notes}</p>}
            <div className="row wrap">{(g.ps5.sources ?? []).map((u) => <Src key={u} href={u}>{new URL(u).hostname}</Src>)}</div>
          </>}
          {tab === 'difficulty' && <>
            <p className="small warn"><AlertTriangle size={12} /> Scores are analytical estimates for a newcomer on DualSense, not official ratings.</p>
            <div className="meters">{DIFF_KEYS.map(([k, l]) => <Meter key={k} label={l} value={g.difficulty?.[k]} />)}</div>
            <div className="facts">
              {g.beginner && Object.entries({ ammo: 'Ammo scarce?', aimAssist: 'Aim assist', puzzles: 'Puzzles', getLost: 'Getting lost', maps: 'Maps & objectives', checkpoints: 'Checkpoints', deathPenalty: 'Death penalty', inventory: 'Inventory', linearity: 'Linear / backtracking', focus: 'Focus' }).map(([k, l]) => <Fact key={k} k={l} v={g.beginner[k]} />)}
              <Fact k="Difficulty modes" v={(g.difficultyModes ?? []).join(' · ')} />
              <Fact k="Recommended for you" v={g.recommendedDifficulty} />
            </div>
            {g.beforeYouStart?.length > 0 && <div className="callout"><b>Before you start</b><ul>{g.beforeYouStart.map((x, i) => <li key={i}>{x}</li>)}</ul></div>}
          </>}
          {tab === 'missions' && <ChapterList g={g} />}
          {tab === 'media' && <div className="grid-videos">{vids.length ? vids.map((v) => <VideoCard key={v.youtubeId} v={v} />) : <p className="muted">No verified videos for this game yet.</p>}</div>}
          {tab === 'buy' && <>
            <h4>PlayStation Plus</h4>
            {ps.length ? <div className="facts">{ps.map((e, i) => <Fact key={i} k={`${e.region} · ${e.edition ?? ''}`} v={`${e.tier} (${e.status})${e.removal ? ' · leaves ' + e.removal : ''}`} src={e.source} />)}</div> : <p className="muted">Not found in any PS Plus catalog we checked (2026-12-08).</p>}
            <h4>Offers (best first, {s.region} store prices converted at 1 USD = {s.usdToEgp} EGP)</h4>
            {cands.length ? <div className="offers">{cands.map((c, i) => <Offer key={i} c={c} />)}</div> : <p className="muted">No verified offers. Check the PS Store page for your region.</p>}
          </>}
        </div>
      </aside>
    </div>
  )
}

export function Offer({ c }) {
  return (
    <a className={`offer ${/^shared/.test(c.kind ?? '') ? 'offer-shared' : ''}`} href={c.url} target="_blank" rel="noreferrer">
      <div><b>{c.label}</b><p className="small muted">{c.src} · {c.kind}{c.orig ? ` · ${c.orig}` : ''}{c.verified ? ` · verified ${c.verified}` : ''}</p></div>
      <span className="price"><ShoppingCart size={14} />{c.max && c.max !== c.egp ? `from ${fmtEgp(c.egp)}` : fmtEgp(c.egp)}</span>
    </a>
  )
}

export const Fact = ({ k, v, src }) => (v == null || v === '' ? null : <div className="fact"><span>{k}</span><p>{String(v)} {src && <Src href={src} />}</p></div>)

export const Sources = ({ list }) => list?.length ? <details className="sources"><summary>Sources ({list.length})</summary><ul>{list.map((s, i) => <li key={i}><Src href={s.url}>{s.label || s.url}</Src></li>)}</ul></details> : null

