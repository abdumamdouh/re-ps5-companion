// Journey modes. Each step: id (game id), act PLAY|WATCH|OPTIONAL|SKIP, imp 1-5 (story importance), why.
// Steps whose game id is missing from the data files are dropped at runtime.
import { games } from './index.js'

const A = [
  { id: 're0', act: 'WATCH', imp: 3, why: 'Prequel set the night before RE1. Old fixed-camera design; a recap gives you Rebecca, Billy and Umbrella’s origins in under an hour.' },
  { id: 're1', act: 'WATCH', imp: 5, why: 'The origin: S.T.A.R.S., the Spencer Mansion, Wesker’s betrayal. Essential story, but tank controls and fixed cameras are hard for newcomers.' },
  { id: 're2r', act: 'PLAY', imp: 5, why: 'The best entry point. Modern over-the-shoulder remake; introduces Leon, Claire, Ada and Raccoon City.' },
  { id: 're3r', act: 'PLAY', imp: 4, why: 'Jill’s escape from Raccoon City. Short, action-heavy, overlaps RE2’s timeline. Played after RE2R by release order to keep the reveals intact.' },
  { id: 'cv', act: 'WATCH', imp: 4, why: 'Claire and Chris vs. the Ashfords and Wesker’s return. A remake (Resident Evil Veronica) is officially announced for 2027 — watch a recap now, or wait and play it.' },
  { id: 're4r', act: 'PLAY', imp: 5, why: 'Leon six years later. Modern action-horror classic and the most beginner-friendly “big” RE.' },
  { id: 're4r-sw', act: 'OPTIONAL', imp: 3, why: 'Ada’s side of RE4. Fills in what she was doing and sets up later games. Play right after RE4R.' },
  { id: 'rev1', act: 'WATCH', imp: 2, why: 'Jill and Chris between RE4 and RE5. Side story; a recap covers it.' },
  { id: 're5', act: 'WATCH', imp: 5, why: 'Closes the Wesker / Umbrella era. Needed to understand Chris in RE6, RE7 and Village.' },
  { id: 'rev2', act: 'WATCH', imp: 3, why: 'Claire and Barry; introduces Moira and Natalia. Side story with links to later lore.' },
  { id: 're6', act: 'WATCH', imp: 3, why: 'Four overlapping campaigns (Leon, Chris, Jake, Ada). Uneven gameplay; a recap is the efficient choice.' },
  { id: 're7', act: 'PLAY', imp: 5, why: 'Soft reboot in first person with a new hero, Ethan. Works even if you know nothing else.' },
  { id: 're7-notahero', act: 'PLAY', imp: 4, why: 'Free DLC starring Chris. Bridges RE7’s ending to Village. Play after the main game.' },
  { id: 're7-eoz', act: 'OPTIONAL', imp: 2, why: 'Closes Zoe’s story. Fun, not needed for Village.' },
  { id: 're8', act: 'PLAY', imp: 5, why: 'Direct sequel to RE7. Ethan’s story concludes.' },
  { id: 're8-sor', act: 'PLAY', imp: 3, why: 'Shadows of Rose: epilogue 16 years later starring Rose. Short and story-relevant.' },
  { id: 're9', act: 'PLAY', imp: 5, why: 'Resident Evil Requiem — the newest mainline game. RE2R/RE3R knowledge pays off most here.' },
]

const B = [
  { id: 're0', act: 'WATCH', imp: 3, why: 'Weakest-aged classic (item drop system, partner swapping). Watch.' },
  { id: 're1', act: 'PLAY', imp: 5, why: 'The 2002 remake (HD Remaster) is still a masterpiece of atmosphere and has an optional modern “alternate” control scheme. Fixed cameras remain.' },
  { id: 're2r', act: 'PLAY', imp: 5, why: 'Top-tier modern survival horror.' },
  { id: 're3r', act: 'PLAY', imp: 4, why: 'Short, polished, great to play on sale.' },
  { id: 'cv', act: 'WATCH', imp: 4, why: 'Important story, rough to play today.' },
  { id: 're4r', act: 'PLAY', imp: 5, why: 'Best overall game in the series for many critics.' },
  { id: 're4r-sw', act: 'PLAY', imp: 3, why: 'High-quality DLC campaign.' },
  { id: 'rev1', act: 'OPTIONAL', imp: 2, why: 'Decent PS4 port; play only if you want more Jill/Chris.' },
  { id: 're5', act: 'PLAY', imp: 5, why: 'Action-focused, very fun in co-op, runs well via PS4 backward compatibility.' },
  { id: 'rev2', act: 'OPTIONAL', imp: 3, why: 'Good episodic side game with couch co-op.' },
  { id: 're6', act: 'WATCH', imp: 3, why: 'Mixed reception; watch the story.' },
  { id: 're7', act: 'PLAY', imp: 5, why: 'Return to pure horror.' },
  { id: 're7-notahero', act: 'PLAY', imp: 4, why: 'Free Chris epilogue.' },
  { id: 're7-eoz', act: 'OPTIONAL', imp: 2, why: 'Fun brawler-style DLC.' },
  { id: 're8', act: 'PLAY', imp: 5, why: 'Varied, polished sequel.' },
  { id: 're8-sor', act: 'PLAY', imp: 3, why: 'Story epilogue.' },
  { id: 're9', act: 'PLAY', imp: 5, why: 'Latest mainline entry.' },
]

// Complete chronological: sorted by in-universe start year (storySort from research data).
const chronological = () =>
  games
    .filter((g) => g.storySort)
    .sort((a, b) => a.storySort - b.storySort)
    .map((g) => {
      const a = A.find((s) => s.id === g.id)
      return a ?? { id: g.id, act: g.kind === 'spinoff' ? 'OPTIONAL' : 'WATCH', imp: g.kind === 'spinoff' ? 1 : 2, why: g.kind === 'spinoff' ? 'Spin-off / film — optional context.' : 'Part of the canon timeline.' }
    })

// Original release order: main games + remakes, by release date. Originals with a remake are SKIP.
const REMADE = { re2o: 're2r', re3o: 're3r', re4o: 're4r' }
const releaseOrder = () =>
  games
    .filter((g) => g.releaseDate && g.kind !== 'dlc' && g.kind !== 'spinoff')
    .sort((a, b) => a.releaseDate.localeCompare(b.releaseDate))
    .map((g) => {
      if (REMADE[g.id]) return { id: g.id, act: 'SKIP', imp: 1, why: 'Superseded by its remake for a modern player — same core story.' }
      const a = A.find((s) => s.id === g.id)
      return { id: g.id, act: a?.act ?? 'OPTIONAL', imp: a?.imp ?? 2, why: a?.why ?? 'Release order.' }
    })

export const MODES = {
  A: { name: 'Modern Games Only', short: 'Modern', desc: 'Play the remakes and modern games; watch recaps for the rest. Default.', steps: () => A },
  B: { name: 'Best Overall Experience', short: 'Best', desc: 'Older games are included when they still play well on PS5.', steps: () => B },
  C: { name: 'Complete Chronological Story', short: 'Chrono', desc: 'In-universe timeline, including spin-offs and films.', steps: chronological },
  D: { name: 'Original Release Order', short: 'Release', desc: 'How players experienced it, 1996 → today.', steps: releaseOrder },
}
