# andrewlandry.com

[Visit andrewlandry.com](https://andrewlandry.com/)

I built this site with Astro and TypeScript to share my cycling trips, electronic music, and work as a composer. Each experience has its own way to explore it.

| [Japan Cycling Trips](https://andrewlandry.com/japan-cycling-trips/) | [Synth & Chill](https://andrewlandry.com/synth-and-chill/) | [Bear and Breakfast](https://andrewlandry.com/bear-and-breakfast/) |
| --- | --- | --- |
| [![Lake Akan and its position on the Hokkaido route](docs/preview/japan-cycling-trips.jpg)](https://andrewlandry.com/japan-cycling-trips/2026/lake-akan-01/) | [![Synthesizers and a waveform grid in the listening room](docs/preview/synth-and-chill.jpg)](https://andrewlandry.com/synth-and-chill/) | [![Original soundtrack and player](docs/preview/bear-and-breakfast.jpg)](https://andrewlandry.com/bear-and-breakfast/) |
| Follow the route as the film plays, or share a particular stop. | Choose a recording and watch the visuals respond to its frequency bands. | Hear the score I composed for Gummy Cat’s game and explore the album credits. |

[Development](#development) · [Architecture](#architecture) · [Cycling player](#japan-cycling-trips) · [Audio visualizations](#synth-and-chill)

## Homepage

The homepage at `/` uses the Blue Frequency design: cobalt and lemon colors,
oversized typography, featured film and music links beneath
the name, and a tilted card linking to GitHub, LinkedIn, and Instagram.
`/japan-cycling-trips/` extends that design with portrait films and
a full-screen Hokkaido map that follows playback on desktop. Mobile shows the video.
The film and synth pages include a keyboard-accessible About this project caption.
The Bear and Breakfast page links to the game credits, Bandcamp, Spotify, and the
vinyl release. Its Bandcamp album embed starts on track 2, Breakfast (Pinefall Day).
The player stays paused until a visitor starts it.

The sitemap includes the homepage, three projects, both year films and nine synth tracks.
Individual story URLs remain shareable and use the year film as their search canonical.
The homepage has a public Google Search Console verification tag and ProfilePage data.

## Development

Use Node.js 24 (`nvm use`) and npm. Commit `package-lock.json` with dependency changes.

```sh
npm ci
npm run dev
```

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm test` | Run trip route, navigation, map-label, and synth audio regression tests |
| `npm run check` | Check Astro and TypeScript files |
| `npm run build` | Generate the static site in `dist/` |
| `npm run preview` | Preview the production build locally |

## Architecture

- Astro generates static pages; TypeScript uses strict checking.
- Page content and custom CSS live in `src/pages/`.
- Diagonal link arrows use the shared SVG `ArrowUpRight.astro` component so iOS cannot render them as emoji.
- Space Grotesk is loaded from Google Fonts with a system sans-serif fallback.
- No CMS, database, or server-side application is needed.
- Cloudflare Workers Static Assets serves the generated `dist/` directory.

## Japan cycling trips

Each year has a permanent entry URL: `/japan-cycling-trips/2025/` and
`/japan-cycling-trips/2026/`. Each photo and video story also has a static URL,
such as `/japan-cycling-trips/2026/kamikawa-01/`, which starts at that story.
Playback, seeking, and story navigation update the address bar without reloading
the player or adding browser history entries. Year links can be copied directly
or opened in a new tab. Existing `?trip=2026&t=119` links still work.
`src/data/japan-trip-slugs.json` stores stable slugs by original story ID;
preserve published slugs when correcting metadata or adding stories. Location
names follow the displayed journey, including held locations and station arrivals.

The cycling page uses the active player's clock to select individual story items
from `src/data/japan-trip-items.json`. Matched originals supply capture timestamps
and GPS. The source metadata stays intact; the presentation maps each item to
its corresponding point on the ordered journey. Items without a location and
throwbacks retain the preceding position and place. Andrew requested that the
2026 bike-on-train clip and Day 1 Strava card both represent Asahikawa Station:
the train arrives during the clip and the card holds at that same endpoint.
This presentation override preserves the clip's original capture metadata.
Forward story playback
never retreats along the journey, while intentional backward navigation does.
Route geometry comes from 34 exported Strava GPX recordings (21 in 2025;
13 in 2026), including island loops and short transfer/dinner rides.
Per-item route progress is calculated privately from capture time and GPX sample
timestamps, then projected against the simplified route at build time.
Each GPX recording remains a separate cycling segment. Transport follows
mapped geography, and small visible connections join recording boundaries and
station/port entrances without contributing to cycling mileage.
`src/scripts/trip-camera.ts` pans between places at a fixed scale. The scale
only changes to fit the viewport. `src/scripts/trip-map-canvas.ts` caches the
coastline, lakes, and dashed routes in local raster tiles (128 MiB cache budget,
up to 1.5x pixel density for geography; viewport surfaces capped at six million pixels). Panning copies cached pixels instead of repainting complex
SVG paths and masks, leaving rendering time for 30 fps video. Map movement also
runs at 30 fps. The next story's map tiles are prepared one at a time during idle
periods after the current pan finishes. Labels retain the tested SVG font
measurement and placement but are painted on a separate canvas at up to 2x
density. The pulsing marker has its own small SVG. `src/scripts/trip-route.ts` traces each completed leg over the dashed
route, including train, ferry, bus, and flight legs. The current marker and camera share a distance cursor
along that route, including every bend during a long seek. An interrupted
animation retargets from its current cursor. Seeking backward restores the
earlier progress; switching trips clears it. Panning and pulsing
respect reduced motion. The map is hidden on mobile. Previous/next buttons flank the desktop
location card; Left/Right keys move to the previous/next story while preserving
play/pause state. The index in `src/data/japan-trip-items.json` contains all
140/110 item cuts, measured against the encoded video start timestamp. It uses
the player's seek API directly and does not require chapter markers.
Native player controls retain keyboard focus and their usual arrow-key seeking.
Story shortcuts work when focus is on the page or the previous/next buttons.
Space toggles playback when the page itself is focused.
Local previews and Mux start playing muted on load, including links
to a specific story time. Native player controls enable sound or pause playback.
If the browser blocks autoplay, those controls remain available for manual play.
Switching trips preserves the current playback and sound settings.

Every Strava ride segment uses a pulsing blue dot, including paused story
positions on the ride. Transport legs use a train, ferry, plane, or bus. The 2025
train follows OpenStreetMap railway geometry from Sapporo to Fukagawa. Four
ferry crossings use the mapped Wakkanai–Oshidomari and Oshidomari–Kafuka routes.
The return through Rishiri includes both recorded evening/morning rides even
though those rides have no story items. The 2026 flight is an illustrative
great-circle arc from Haneda to New Chitose, not a recorded flight track. The
airport bus follows an illustrative standard downtown corridor on OSM roads,
via the Do-o Expressway, Kitahiroshima exit, and Route 36 to Susukino. Its exact
service and stops are not known. The itinerary's outbound and return trains
follow the Sapporo–Asahikawa railway. The bike-on-train clip completes the train
journey to Asahikawa Station; the following Day 1 card has exactly the same
location, with no new map movement or trail progress. The next clip,
captioned “The first 35 miles of this were cycle road,” advances from the station
along the mapped street approach and then the recorded bike route to Tohma.

All journey paths remain visible as dotted guides, blue on land and yellow on
water. An SVG land mask subtracts lakes to choose the contrasting colour.
Cycling paths are gently simplified and their immediate corners rounded by
`src/data/japan-route-smoothing.ts`. The dotted guide, completed trail, and dot
share that smoothed geometry. Original GPX data and Strava mileage are unchanged.
Story positions retain their source-distance mapping through smoothing, with
matched media points protected during simplification. Each recording's endpoints
stay fixed so train/ferry connections and small separate rides remain intact.
The completed trail also uses a rounded stroke and a soft outline.
Transport icons return to the normal pulsing dot at story stops; cycling
always uses that dot. The icon follows the active route leg,
so the airport bus ends in Sapporo and Asahikawa–Tohma uses the cycling dot. Both adjacent
navigation and distant seeks travel through the intervening route, finishing
within 3.5 seconds. Initial loads and reduced motion settle immediately.
Transport and connecting paths never contribute to cycling mileage.
`src/data/japan-transfers.ts` assembles this ordered journey at build time;
`src/scripts/trip-transfer.ts` samples it for animation. Regression checks for
continuity, throwbacks, all ride geometry, transport order, and route sampling
run with `npm test` (also required in CI and before deployment).

The map draws 26 OpenStreetMap lake, lagoon, reservoir, and pond outlines,
including their island holes. Lake-symbol labels and the accumulated circles
for previous media stops are removed; the current dot still pulses. Data and
license notes are linked from the map's attribution via
`public/data/japan-map-SOURCES.txt`.

Japanese labels in `src/data/hokkaido-places.ts` add major cities, the selected
trip's stops, and a few mountain reference points. `trip-label-layout.ts` selects
and places names in projected map space once per trip and viewport scale,
reserving room for the active highlight. Panning and active-stop changes only
translate and highlight these labels; they cannot change their visibility or
offsets. `trip-label-land.ts` checks the full padded text rectangle against the
rendered coast and lake outlines, including enclosed water and shoreline
intersections. Names move inland or are omitted when there is no clear space;
sea/ocean names and coloured text outlines are removed.
The SVG viewport and foreground UI mask naturally cover labels that
move offscreen or underneath the video/title/card. The current marker renders
above the labels. Reference labels identify town centres; scene positions use
the journey locations matched to original media.
`public/data/japan-map-places.json` adds OpenStreetMap town names and coordinates
for the smaller places identified while matching original media; its adjacent
license file records the source and transformations.
Names follow [Hokkaido's tourism listings](https://www.visit-hokkaido.jp/) and
the [Environment Ministry's Hokkaido park guides](https://hokkaido.env.go.jp/park.html).

`src/data/japan-trip-days.ts` supplies the date and, when applicable, riding day
beside the current location. Day numbering follows the itineraries on
[bike.andrewlandry.com](https://bike.andrewlandry.com/) and the story day cards.
The 2025 island stay shows dates without numbered tour days. Daily distances
sum all Strava rides on that date in Japan, including short rides. Displayed
miles use Strava’s recorded totals, rounded to one decimal; hovering shows km.
They are whole-day totals, not distances accumulated so far in the film. Calendar cues are separate from locations,
so the date can advance while the film remains in the same place. The 2026 first
riding day is June 30, even though those stories were posted July 1.

Verified `capturedAt` values in the item index take priority over the fallback
calendar. Convert original capture timestamps to Asia/Tokyo dates before looking
up the tour day. Generated Strava summary cards use the ride day explicitly
stated on the card, since a screenshot's creation time is not the ride's capture
time. Each following photo or clip gets its own date independently. All 250
items have resolved dates: 248 match files in Photos (139 in 2025, 109 in 2026).
The generated 2026 Day 1 summary uses its stated ride date; the 2025 repost
about another runner uses its Instagram sharing date. The repost retains the preceding location; the Day 1 card uses the confirmed
Asahikawa Station arrival, as described above. Across both films, 220 items supply original GPS and the other 30
have no original GPS. Those inherit the previous journey location except for
the Day 1 station-arrival card. No current item uses the estimated-date fallback.
Original media remain in Photos. Full-size export copies are temporary; metadata,
matching evidence, and processing tools stay outside the repository in
`Movies/Japan Bike Trips/work/photos-matching`.


`public/data/hokkaido-coastline.json` contains an OpenStreetMap coastline crop
from [OSM Data](https://osmdata.openstreetmap.de/data/land-polygons.html).
It is separate from the Strava recordings and available under ODbL; see
`public/data/hokkaido-coastline-LICENSE.txt` for provenance and transformations.
The map includes visible attribution and a download link.
`src/components/TripMap.astro` projects the geography to SVG at build time; no map
tiles, API key, or client-side mapping library is needed.

The two `src/data/japan-rides-*.json` files contain only activity IDs, titles,
Japanese calendar dates, Strava distances and coordinates simplified to a
10-metre tolerance. Private GPX originals, timestamps, heart rate and cadence
remain outside the repository. Source/export notes are in
`src/data/japan-routes-SOURCES.md`.

For local review with the finished MP4s, start the development server with:

```sh
JAPAN_TRIP_MEDIA_DIR="/path/to/Japan Bike Trips" npm run dev -- --background
```

That directory should contain `Hokkaido Bike Trip 2025.mp4` and
`Hokkaido Bike Trip 2026.mp4`. The development middleware streams those files
with seeking support, without copying them into the repository or production
build. Without this environment variable, development uses the configured hosted player.
The local files have corrected audio: separately concatenated AAC segments
introduced cumulative encoder padding. Audio is now assembled at exact sample
boundaries and encoded once; video packets and item cut timestamps are unchanged.
Continuous decoding confirmed silence in all 182 still photos. Previous exports
are preserved outside the repository. Both corrected films are hosted on Mux,
with public playback IDs in `src/data/mux-videos.json`.

Use `?trip=2025` or `?trip=2026` to select a trip and `&t=600` to preview a point
in the film. Manage the background server with `npm run astro -- dev status`,
`npm run astro -- dev logs`, and `npm run astro -- dev stop`.

## Synth and chill

`/synth-and-chill/` embeds Andrew's synthesizer playlist with an explicit
Start listening button, current track title, and previous/next track controls.
It uses the dark palette and starts with Terrain; Change visualization switches
between Terrain and Rain. Rain has a soft mint beam at its upper arrival band,
with brief local flashes as shapes complete their fast entrance on a beat. The
beam stays separate from the floor blur and rumble. The transport includes volume, with Space to play/pause
and left/right arrow keys to change tracks when a focused control does not own them.
Reduced-motion preferences pause the background initially, and hidden tabs
stop drawing.

Each current playlist track has a stable URL such as
`/synth-and-chill/hes-a-bad-guy/`. Opening or refreshing it selects that video
without autoplay. Mux follows the order in `src/data/synth-tracks.json`. The address bar
updates using `replaceState` as tracks change, so Back still leaves the listening
session rather than walking through every song.

`src/data/synth-tracks.json` maps permanent slugs to video IDs and display titles.
Keep existing slugs unchanged when renaming or reordering videos. Add a record
and a Mux playback ID, then redeploy to publish a new session. Known legacy
`?track=VIDEO_ID` links still select the matching session; unknown IDs open the
first track. Slug changes do not require regenerating audio analysis, which remains
keyed by the original catalog ID.

The visualizers follow the active player's playback clock using precomputed volume and
bass/midrange/treble measurements (including older playlist tracks). Seeking, pausing,
changing speed, and changing tracks update the response. A missing analysis
file leaves ambient motion instead of using another track's measurements.
Only compact numerical measurements are served from `public/data/synth-audio/`;
the browser plays audio through the video player, and downloaded media remain outside
the repository. See that directory's `SOURCES.md` for provenance and regeneration.
The optional analysis script requires Python, NumPy, and FFmpeg. Its signal
alignment tests can be run with `python -m unittest discover -s dev -p 'test_synth_audio_analysis.py'`.

## Mux video hosting

`src/data/mux-videos.json` maps stable catalog video IDs to public Mux
playback IDs. These IDs are public; no Mux API token belongs in the site or its
build environment. Upload original files through the Mux dashboard using Basic
video quality, a 1080p maximum resolution, public playback, and no extra workflows.
Do not trim or alter playback speed: the visualizers and trip map use the original
timeline. Keep source media outside the repository.

Both collections use Mux exclusively in production. Every published video must
have a playback ID; a missing mapping fails the build instead of silently changing
players. The player loads on video pages only. Playback is capped at 1080p;
adaptive streaming can still select lower resolutions. Mux supplies seeking,
volume, quality, picture-in-picture, and fullscreen controls. Playback-speed
and ten-second seek buttons are hidden; synth players also hide time displays.
Synth tracks advance automatically through the catalog and stop after the last
track. Existing slug links and audio-analysis IDs remain unchanged. Keep
`synth-tracks.json` and the Mux mapping up to date when adding a new session.

## Deployment

The **Deploy** workflow checks, builds, and publishes pushes to `main` to
<https://andrewlandry.com/>. The Worker redirects HTTP, www and workers.dev
requests to this origin with an HTTP 308, preserving the path and query.
The workflow follows redirects to verify the homepage, project pages and sitemap
against the generated build. Manual runs are available from GitHub
Actions on `main`; deployment runs are serialized.

GitHub stores `CLOUDFLARE_API_TOKEN` as an Actions secret and
`CLOUDFLARE_ACCOUNT_ID` as an Actions variable. The deployment token needs
`Account / Workers Scripts / Edit` for the hosting account. No credentials are
stored in this repository. Wrangler is pinned in `package-lock.json`.

For a local deployment, authenticate with `npx wrangler login`, then run
`npm run check`, `npm run build`, and `npm run deploy`. Validate packaging without
publishing with `npx wrangler deploy --dry-run` after building.

Both custom domains are declared in `wrangler.jsonc`; Cloudflare manages their
DNS records and HTTPS certificates. The `workers.dev` address remains available
at <https://andrewlandry-com.andrewlandry.workers.dev/>.

## GitHub checks and reviews

- **CI** runs `npm ci`, `npm test`, `npm run check`, and `npm run build` on pushes to `main`
  and on pull requests.
- **Claude Code Review** automatically reviews non-draft pull requests from this
  repository when opened, updated, reopened, or marked ready for review. It posts
  findings as a PR comment. Manual workflow runs review the latest commit and
  report in the Actions log, which also provides a way to verify authentication.
- **Claude PR Follow-up** responds to `@claude` in PR conversation comments from
  the owner, members, and collaborators. Claude is configured for review only.
- **CodeScene** uses its native GitHub pull-request integration. It is configured
  in CodeScene's project settings and reports independently of GitHub Actions.
  The old `empear-analytics/codescene-ci-cd` Actions bridge is deprecated.

Claude uses the installed Claude GitHub App and the repository Actions secret
`CLAUDE_CODE_OAUTH_TOKEN`. The secret must be renewed if it expires. Automatic
Claude reviews intentionally exclude fork PRs because they cannot receive this
secret; a maintainer can request a review through a trusted PR comment.

CodeScene setup requires granting the CodeScene Access GitHub App access to this
repository, creating a CodeScene project for it, running an initial analysis,
and enabling automated PR reviews in that project's settings. Its analysis
coverage depends on supported file types; a successful integration is not a
promise that `.astro` markup is scored.

GitHub Actions are pinned to commit hashes. Update those pins when upgrading an
Action. Never commit credentials, `.env` files, or private media originals.

## Project layout

- `src/pages/`: Astro page routes
- `public/`: assets copied directly to the output
- `.github/workflows/`: CI and Claude review automation
- `AGENTS.md` and `CLAUDE.md`: development and review guidance
