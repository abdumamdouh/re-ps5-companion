# Data schema (all research files). Today = 2026-12-08. Never invent values: use null + "unverified".

## games-*.json  -> array of Game
{ "id": "re2r", "title": "Resident Evil 2 (2019 Remake)", "short": "RE2 Remake",
  "kind": "remake|original|remaster|spinoff|dlc", "parent": null,           // dlc -> parent game id
  "releaseDate": "2019-01-25", "storyYear": "1998 (Sep)", "storySort": 1998.75,
  "developer": "", "publisher": "",
  "cover": "url (portrait, verified HTTP 200)", "hero": "url (wide, verified 200)", "screenshots": ["url",...],
  "trailerId": "YouTube id", "gameplayId": "YouTube id",
  "overview": "spoiler-free 2-3 sentences", "protagonists": ["leon","claire"], "supporting": ["Ada Wong", ...],
  "related": ["re3r"],
  "versions": [{ "name": "", "year": 1998, "kind": "original|remaster|remake|hd|gold|deluxe|collection",
                 "ps": "PS1|PS4|PS5|PS3 cloud", "sameStory": "yes|mostly|no", "notes": "" }],
  "recommendedVersion": "", "needPrevious": "", "newPlayer": "",
  "comparison": [{ "aspect": "Camera", "original": "", "remake": "" }],         // optional
  "ratings": { "metacritic": 91, "metacriticUrl": "", "opencritic": 92, "opencriticUrl": "", "user": 8.9, "userSource": "Metacritic user", "userUrl": "" },
  "ps5": { "how": "Native PS5|PS4 via backward compatibility|PS3 cloud streaming only|Not on PS5",
           "upgrade": "", "resolution": "", "fps": "", "fps120": false, "rayTracing": false, "hdr": true,
           "haptics": true, "triggers": true, "sizeGB": 26, "psvr2": "", "arabicSubs": true, "arabicDub": false,
           "camera": "Third-person over-shoulder", "aimAssist": "", "accessibility": "", "notes": "",
           "sources": ["url"] },
  "difficulty": { "overall":5,"combat":5,"controller":4,"aiming":5,"puzzle":4,"boss":5,"horror":8,"jumpscares":7,
                  "action":5,"exploration":7,"resources":6,"beginner":7 },                     // analytical estimates 1-10
  "beginner": { "ammo": "", "aimAssist": "", "puzzles": "", "getLost": "", "maps": "", "checkpoints": "",
                "deathPenalty": "", "inventory": "", "linearity": "", "focus": "horror|action|mixed" },
  "difficultyModes": ["Assisted","Standard","Hardcore"], "recommendedDifficulty": "", "beforeYouStart": ["tip", ...],
  "hltb": { "main": 8.5, "extras": 13, "completionist": 26, "url": "" , "dlc": [{"name":"","hours":0}] },
  "chapters": { "official": true, "label": "Chapters|Areas (unofficial)|Campaigns",
                "items": [{ "n": 1, "name": "", "minutes": null, "desc": "spoiler-free", "tip": "" }] },
  "campaignsNote": "",           // e.g. RE2 Leon/Claire A/B guidance
  "sources": [{ "label": "", "url": "" }] }

## psplus.json
{ "verified": "2026-12-08", "tiers": {...prices per region if found},
  "entries": [{ "gameId": "", "edition": "", "region": "US|UK|SA|AE|EG-note", "tier": "Essential monthly|Extra|Premium|Premium Classics|Trial|Cloud only|Previously available|Not included|Unverified",
                "status": "current|previous|none|unverified", "since": "", "removal": "", "source": "url" }],
  "storePrices": [{ "gameId": "", "edition": "", "region": "", "currency": "USD", "price": 0, "sale": null, "url": "", "verified": "2026-12-08" }],
  "bundles": [{ "name":"", "contents":["re2r",...], "region":"", "price":0, "currency":"", "url":"" }] }

## stores.json
{ "verified": "2026-12-08",
  "stores": [{ "id": "playpack", "name": "", "url": "", "type": "shared accounts|codes|physical", "policies": "", "warranty": "" }],
  "offers": [{ "storeId": "", "gameIds": ["re4r"], "product": "exact name", "edition": "", "image": "url",
               "priceEGP": 0, "originalEGP": null, "discountPct": null, "availability": "In stock|Sold out|Unverified",
               "url": "direct product url", "verified": "2026-12-08", "expires": null, "platform": "PS5|PS4",
               "dlc": "", "delivery": "", "kind": "shared-primary|shared-secondary|digital-code|physical|own-account",
               "warranty": "", "restrictions": "" }] }

## videos.json -> array
{ "gameId": "re1", "youtubeId": "", "title": "exact", "channel": "exact", "duration": "1:02:33", "minutes": 62,
  "lang": "ar|en", "kind": "recap-short|recap-detailed|trailer|gameplay|beginner-guide|walkthrough",
  "spoilers": "Full spoilers for RE1", "why": "" }

## characters.json -> array
{ "id": "leon", "name": "", "portrait": "url verified 200", "bio": "spoiler-free", "games": ["re2r","re4r"],
  "arc": [{ "gameId": "re2r", "text": "short", "spoilerGate": "re2r" }], "related": ["ada","claire"],
  "recommended": ["re2r", "re4r"] }
plus { "orgs": [{ "id":"umbrella","name":"","kind":"organization|location|virus|event","desc":"","games":[] }] }
