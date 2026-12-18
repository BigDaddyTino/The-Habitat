# Build Status

Last updated: 2026-12-18

This is the implementation source of truth. Checked items are built and locally validated; unchecked items are intentionally pending, require real-world verification, or remain outside the approved scope. Seeded registry/content data is never a claim of live telemetry.

## 2026-12-18 - Full visual elevation (Claude Opus Passes 1–3)

- [x] Master visual layer in `apps/web/app/habitat-theme.css` (imported after `globals.css` in `layout.tsx`): surface elevation & machined brass tokens, fixed atmospheric room canvas with four-sky lighting (`ambient-rewards.css`), frosted glass header with active-section highlighting (`header-nav-link.tsx`) and semantic telemetry pill, diamond-rule footer, card depth & diagonal hover sheen, recessed inputs, brass focus halos, progress-bar shimmers, and full `prefers-reduced-motion` gating.
- [x] Intentional world-card state framing: `SLEEPING` uses full-opacity moonlit slate with no pulsing, `ONLINE` carries warm hearth glow, `UPDATING`/`STARTING` carry forge-amber highlights, and `DOWN_UNEXPECTEDLY` is the sole crimson danger card.
- [x] Wing-level visual elevation across Broadcast (`/streams`), Rewards/Quests/Leaderboards/Seasons (`leaderboards.css`, `seasons.css`), Chronicle & Halls, Members & Profile (`members.css`), Martino Story Codex & Play wings (`play.css`, `classes.css`, `nation.css`, `bosses.css`), World Connection Panel (`world-connection-panel.css`), and Admin Watch Tower & Pulse (`admin-suite.css`, `pulse.css`).
- [x] Pass 3 live-QA refinements: solid opaque header/Codex dropdown panels without nested `backdrop-filter` or `opacity: 0` paint-stall keyframes, header z-index hierarchy (`50`/`60`), active pathname highlighting for `/leaderboards` scope tabs (`leaderboard-scope-tabs.tsx`), legible charcoal-bronze disabled join button plate for sleeping worlds, `/admin` mobile sub-nav right-edge scroll fade, and full-width `/admin/operations` refresh button alignment.
- [x] Verified locally: `pnpm --filter @habitat/web typecheck` (0 errors), `lint` (0 errors), and `test` (642/642 passing).
- [x] Verified live production release `.next-20261218-154142` across Desktop (`1440×900`), Tablet (`900×900`), and Mobile (`390×844`) viewports on all wings: HTTP 200, 0 console/CSP/network errors, 0 broken images, 0px horizontal overflow, immediate no-hover dropdown paint on `/` and mobile `/codex`, active `/leaderboards` scope tabs, legible disabled join button on sleeping worlds, mobile `/admin` sub-nav fade, and flush `/admin/operations` refresh alignment.

## 2026-11-02 - Project Zomboid native crash recovery

- [x] Identified the retained native map/population crash, its preceding obsolete map-file EOF error, and an oversized 16 GiB initial/maximum Java heap on a shared 16 GiB host. A clean comparison found 2,363 obsolete media files; current game JAR/native-library hashes matched Steam.
- [x] Backed up the current mod-free Build 42 world, settings, accounts, and crash evidence. Replaced the mixed installation with a fresh Steam-validated copy of the same stable build; retained the entire previous installation for rollback and left the separate Build 41 backup intact.
- [x] Set a 1 GiB initial / 4 GiB maximum Java heap and persisted configurable limits through future updates/full installation. Four launcher tests, twelve update-workflow tests, agent typecheck, and all six read-only service configuration checks pass.
- [x] Audited recovery Start succeeded; the existing world reached SERVER STARTED, bound its configured ports, and production monitoring reports process-running/query-reachable ONLINE. Account database and settings were retained; no new fatal report or map-file EOF error appeared during startup. Existing nonfatal vanilla/room-metadata log errors remain documented.
- [x] Post-repair read-only review: chunkdata structure explains the EOF trigger and none of those files remain; all saved cells, vehicle types, and databases check out; both public ports answer and a public-address join is on record. 4 GiB fits about three concurrent players by the one measured session. A first 2 minute 37 second join on the clean installation loaded the saved character with no server errors.
- [ ] Verify sustained gameplay stability. The original native failure occurred after approximately 3 hours 42 minutes; startup success cannot prove the root defect is eliminated.

## 2026-10-31 - Lifecycle recovery and fresh mod-free Zomboid world

- [x] Recovered Dragonwilds' orphaned game process after backing up saves/logs, corrected its wrapper stop order, and verified a real managed start/stop. It remains intentionally sleeping.
- [x] Preserved allow-listed agent failure reasons through the worker and displayed actionable failure messages on the operations page. Added revision/time guards so stale monitoring cannot overwrite a completed Stop or active Update.
- [x] Recovered Zomboid's failed Steam update, moved obsolete loose Build 41 classes into protected backup storage, and synchronized its Java launch paths with the vendor launcher after future updates.
- [x] Created the owner-approved fresh Build 42.21 world in separate protected storage. Preserved the old world and account database; both match their backup. Normal service startup reached listening state and live monitoring reported ONLINE.
- [x] Added a fixed local Zomboid graceful shutdown helper for Stop/Restart/Update. A real update saved the running world, exited cleanly, checked Steam, synchronized startup settings, and restarted the service. Failed graceful shutdown aborts before Steam or forced termination.
- [x] Targeted validation passed: 114 worker tests, 13 service-control tests, 12 isolated PowerShell workflow cases, affected typechecks, and the web release audit. The other four game worlds were not cycled during recovery.
- [x] Researched current first-person mods and client requirements. The owner then explicitly chose a mod-free new world; no camera mod, loader, or performance patch was installed.
- [ ] Verify a real outside-network player join and Build 42 player-history capture. The new log source is configured alongside the retained old source; no player activity was invented.

## 2026-10-31 - Dragonwilds history investigation

- [x] Verified saved history remains intact: two player identities, two participation records, two joins, and two leaves; no unresolved history-evaluation failures.
- [x] Traced the empty scan to the current retained log set: the 8:16 a.m. scan yielded six records, but only the logs opened during the 8:48/8:56 a.m. restarts remain, with no subsequent player-session entries. Older-source rotation/cleanup is the likely cause; its exact mechanism was not observed.
- [x] Clarified the connection audit to report current source-file counts separately from evidence already preserved in the database. The live diagnostic, worker typecheck, and 14 history-parser tests pass their intended checks; the audit still flags the unverified empty source and passes the other ten checks.
- [ ] Verify a real join/leave against the current game version and preserve raw session logs outside game-controlled rotation. Investigation did not restart games or alter stored history.

## 2026-10-31 - Player launch and connection controls

- [x] Deployed prominent member-only join panels for all six managed worlds. Home, Games, and Worlds cards link directly to launch and manual connection controls; every game has separate copyable full address, IP, and port fields.
- [x] Four source-backed Steam server-join links, game-launch actions for all six titles, and per-game manual steps. Corrected the Dragonwilds Steam app ID. Launching a game does not wake a server or prove successful joining.
- [x] Verified the web and game hosts share one public IPv4 egress. Initially enabled the fixed HTTPS public-address lookup, then activated DNS resolution after the shared hostname was verified. Addresses refresh while visible, expire within 30 seconds, and fail closed. No router, firewall, or game process changed.
- [x] Activated the owned DNS-only player A record with a 60-second TTL after validating the owner-supplied token. All seven other zone records remain unchanged. Public Cloudflare/Google resolvers and the web host resolve the current WAN address.
- [x] Installed the updater and status runner in an Administrators/SYSTEM-only folder outside Git. The SYSTEM task runs at startup and every five minutes indefinitely, with retries and last-run/last-success status files.
- [ ] Verify actual launch-to-join behavior and manual joining from outside-network Steam PCs. Browser validation does not prove game-client behavior or router reachability.

## Phase 0 - Repository and Documentation

- [x] Git repository connected to `BigDaddyTino/The-Habitat`
- [x] Workspace, strict TypeScript, lint, and package scripts defined
- [x] Environment template and repository guardrails added
- [x] Architecture, security, deployment, operations, and adapter docs added
- [x] Dependencies installed; typecheck, lint, and production build passing

## Phase 1 - PostgreSQL and Prisma

- [x] Private PostgreSQL Compose definition added
- [x] Prisma 7 schema, generated client, initial migration, and idempotent seed
- [x] Database health, localhost-only binding, named-volume restart persistence validated

## Phase 2 - Auth and RBAC

- [x] Auth.js, Prisma adapter, secure session model, and Discord provider integration added
- [x] Server-side `ADMIN` / `USER` / `VIEWER` permission helpers and protected admin endpoint added
- [x] Invite-only sign-in gate and documented bootstrap-admin path added
- [x] Role-boundary tests and unauthenticated direct API denial verified
- [x] Discord OAuth application configured; end-to-end owner login verified and bootstrap setting removed
- [x] Active-member invitation flow, exact Discord-email guidance, friendly OAuth denial handling, automatic member callsigns, and audited standard-role grants
- [x] Distinct Monday-rotating member invite codes with signed short-lived redemption, Discord verification, permanent inviter-to-member attribution, and audit records
- [x] Proxy-safe canonical public origin shared by Discord authentication, Steam OpenID, absolute redirects, and same-origin checks; production refuses unsafe origin configuration
- [x] Repeatable read-only connection audit validates database, private agent authentication, public origin, provider callbacks/credentials, Discord guild access, and club-provider selection without printing secrets

## Phase 3 - Server Registry and Basic UI

- [x] Great Hall dashboard and six registered world definitions
- [x] Worlds and Departure Board routes
- [x] Database-backed registry and audited admin metadata editor
- [x] Dashboard uses only verified registry data; runtime telemetry remains `UNKNOWN` until the agent reports it
- [x] Loopback-only production web service packaging with WinSW install, update, and removal scripts

## Phase 4 - Habitat Agent

- [x] Private read-only Node/TypeScript agent with token and source-IP authentication
- [x] Authenticated health, server list, and config-allow-listed status routes; no action or shell routes
- [x] Windows process, uptime, memory, CPU-time, disk, executable-version, and optional GameDig observations
- [x] WinSW template plus explicit install, uninstall, and MartServ101-only firewall scripts
- [x] Worker-to-agent authenticated health probe and tests
- [x] Deployed to MartServ102 with source-locked firewall and inspected Valheim/Palworld process telemetry

## Phase 5 - Live Monitoring

- [x] Authenticated worker client, state normalization, runtime persistence, transition history, and metric samples
- [x] Native MartServ101 worker service packaging and one-cycle rollout command
- [x] MartServ101 worker service records verified process telemetry and metric samples for all six registered worlds
- [x] Verified local GameDig queries for Valheim, Enshrouded, Project Zomboid, and 7 Days to Die provide ping, capacity, and supported player counts
- [x] Authenticated Palworld REST query deployed locally with agent-only credentials; player count, capacity, and version verified end to end
- [x] Dragonwilds process telemetry and allow-listed lifecycle-log heartbeats verified; player counts remain intentionally unavailable

## Phase 6 - Chronicle and Event Ingestion

- [x] Persistent normalized `ServerEvent` ingestion with database-enforced dedupe keys
- [x] Verified server lifecycle transitions and Dragonwilds world-save events recorded by the worker
- [x] Database-backed Chronicle route and Great Hall preview added with stable entry fragments
- [x] Replay-safe Dragonwilds save ingestion verified against live agent telemetry
- [x] Server-rendered Chronicle filters and permanent event detail links
- [x] Chronicle Replay Theater groups retained evidence into daily cinematic chapters with playback controls, abstract non-coordinate journey paths, verified player and achievement spotlights, honest media availability, permanent receipts, and a Discord-ready private recap copy action
- [x] Chronicle visual package adds original lodge-theater, transparent projector, and recap-card artwork; event-reactive light, film, dust, route, and transition choreography; reduced-motion fallbacks; and local-only downloadable Discord PNG cards populated from retained chapter evidence
- [x] Signed-in Chronicle Director's Cut uses the member's real avatar, equipped title, claimed identity links, achievements, records, and retained sessions to build a provenance-safe personal reel; owned scenes receive a generated brass-and-iron portrait reliquary, personal spotlight choreography, a filtered evidence archive, and a locally rendered recap seal without inventing history or transmitting Chronicle data
- [x] Authenticated, audit-logged, database-deduplicated member reactions
- [ ] Palworld REST player-presence tracker awaiting first baseline and live join/leave verification
- [x] Valheim death, native achievement, and personal-record recovery from the structured HabitatCore Chronicle
- [ ] Death events for other games, only where a reliable adapter source exists

## Phase 7 - Player Identities and Profiles

- [x] Private cross-game identity registry populated from verified Palworld player observations
- [x] Authenticated member claim requests and admin-only, audit-logged approval or rejection flow
- [x] Profile identity cards and protected admin claim-review route
- [x] Admin-managed title definitions and grants; members can equip one earned title at a time
- [x] Pre-claim impact preview measured by projecting the claimant's progression with and without the candidate identity through the live rule engine
- [x] Merge-conflict detection covering ownership races, contradicting Steam proof, competing claimants, duplicate character names, prior revocations, and overlapping sessions, with typed confirmation past severe conflicts
- [x] Append-only `IdentityOwnershipTransaction` ledger recording every ownership transition with its projected and applied impact, backfilled for pre-existing ownership
- [x] Administrator rollback that detaches an identity and reverses playtime XP plus no-longer-earned identity/level achievements, rewards, titles, award events, and record holdings in one transaction without touching unrelated activity or web awards
- [x] Identity dossier with ownership history, claim history, audit trail, and evidence provenance by source, confidence, and window
- [x] Administrator member data export as audit-logged JSON that declares its profile/identity/progression scope, excludes credentials, and states its own truncation
- [x] Unlink consequences shown before confirmation on both administrator rollback and member Steam disconnect
- [ ] Apply `20260814143000_preserve_identity_ownership_history` so deleting an identity cannot cascade-delete its permanent ownership ledger
- [ ] Live claim and approval verification with a newly observed Palworld identity
- [ ] Discord identity and additional verified game-stat sections

## Phase 8 - Achievement Engine

- [x] Achievement definitions, rarity, points, data-driven rule configuration, and persistent award records
- [x] Event-driven, idempotent evaluation from verified player-join Chronicle events
- [x] Initial verified participation definitions seeded: Welcome to God's Country and Habitat Tourist
- [x] Member-facing achievement archive and Chronicle award entries
- [ ] Live award verification after an approved Palworld identity joins a Habitat world
- [x] Additional verified rule types, concealed secret achievements, verified progress views, rarity ceremonies, and top-tier notifications
- [ ] Manual achievement awards remain intentionally unimplemented; the normal award path requires verified Chronicle evidence

## Phase 9 - Halls of Shame and Legends

- [x] Record definitions, current holders, break history, and database-enforced replay safety
- [x] Event-driven Legend evaluator for verified visits, games explored, and achievements earned
- [x] Chronicle `RECORD_BROKEN` entries with a direct link back to the qualifying evidence
- [x] Hall of Legends and Hall of Shame routes present exactly five cinematic category showcases each; the world and record-holder filter bars were retired because a five-category hall has nothing left to narrow
- [x] Hall cards show current holder, value, date, prior record, and a restrained new-record treatment
- [x] Lifetime cross-world Combat record sums verified eliminations from hosted `PLAYER_KILLED` evidence and Club Game match history under one gameKey-free definition
- [x] Five seeded Shame categories: lifetime deaths, worlds died in, heroic defeats, consolation crowns, and uncredited assists
- [x] Category showcase manifest is CI-locked to the seeded record catalog, so a new record can never land in an unrendered wing
- [ ] Live first-record verification after an approved identity produces a qualifying event
- [x] All ten category banners authored at the 2400x1000 cinematic spec and CI-asserted for presence and dimensions; generation prompts retained in `Docs/HALL_CATEGORY_ART.md`
- [ ] Combat and Supporting Role records stay unheld until a source emits `PLAYER_KILLED` or Club Game ingestion is enabled

## Phase 10 - Discord

- [x] Optional private Discord bot runtime in the MartServ101 worker; monitoring remains independent when Discord is unavailable
- [x] Guild-scoped read-only commands: `/habitat`, `/server`, `/who`, `/leaderboard`, `/shame`, `/chronicle`, and a safe non-actioning `/wake`
- [x] Admin-only, audit-logged guild and announcement-channel configuration
- [x] Durable, replay-safe Discord outbox for server online/rest/outage, record-break, and Legendary-achievement notices
- [x] Category-level notification toggles; ordinary joins and leaves remain silent
- [x] Live bot install, guild command registration, private command delivery, and command verification
- [ ] Wake-request notices, weekly Chronicle summary, and other Phase 11-driven Discord flows

## Phase 11 - Wake Requests and Polls

- [x] Authenticated wake requests for intentionally sleeping worlds with database-enforced one-request-per-world behavior
- [x] Member support votes, admin approval or rejection, Chronicle entries, and audit records; no server action is dispatched
- [x] Optional Discord wake notice and mapped Discord `/wake` request path, both dormant until bot installation
- [x] One active, time-bounded game-night poll with one revisable vote per member
- [x] Admin poll creation and closure, member poll page, and active-poll Great Hall surface
- [ ] Live request, approval, poll, and Discord verification with Habitat members

## Phase 12 - Controlled Server Actions

- [x] Local-only direct-executable service-wrapper installer for named game and update services
- [x] Agent-side fixed allow-list for `start`, `stop`, `restart`, and `update`; no request can provide a command, path, argument, or service name
- [x] Admin-only, typed-confirmation command queue with worker dispatch and append-only command lifecycle audits
- [x] Install and individually verify start/stop/restart behavior for all six MartServ102 game services and update behavior for Valheim
- [x] Replace the initial command-shell wrappers with direct executable ownership; 7 Days to Die process exit and Palworld native REST shutdown verified end to end
- [x] Persisted command queue, admin confirmation surface, worker dispatch, and command audit trail
- [x] Direct-wrapper lifecycle verification accepted for Valheim, Enshrouded, Project Zomboid, and Dragonwilds

## Phase 13 - Production Hardening

- [x] Dedicated remotely managed `habitat-martserv101` Cloudflare Tunnel installed as an automatic Windows service on MartServ101
- [x] `habitat.martinobear.com` published through a proxied tunnel route to the loopback-only `http://127.0.0.1:3000` origin; public HTTPS and certificate verified against both advertised Cloudflare edge addresses
- [x] Legacy public DNS-only A record removed; no database, agent, game, RCON, file-sharing, or management port was added to the tunnel
- [x] MartServDMC's legacy split-horizon A record for `habitat.martinobear.com` removed
- [x] MartServDMC internal DNS now returns two short-TTL Cloudflare edge A records for `habitat.martinobear.com`; LAN HTTPS verification completed
- [x] Full backup and restore drill completed and operator-verified
- [x] MartServ101 reboot, automatic service startup, and application recovery completed and operator-verified
- [x] MartServ102 reboot, agent recovery, and managed game-service recovery completed and operator-verified
- [x] Managed restart flows exercised across the deployed Habitat and game services
- [x] Production Discord OAuth callback pinned to the public Habitat origin and verified against the registered Discord redirect URI
- [ ] Remaining Phase 13 production-hardening audit intentionally pending

## Pre-Phase 13 - Community and Great Hall Expansion

- [x] Verified-data leaderboards for activity, exploration, and achievement points
- [x] Member-customizable public profile cards, optional gaming/social handles, avatar presets, and controlled image uploads
- [x] Private member profile command-center redesign with a cinematic identity header, anchored task navigation, grouped identity/world/connection/collection chapters, explicit provider privacy states, responsive mobile layouts, and reduced-motion support while preserving every existing profile control
- [x] Cinematic public member roster with profile links, live portal status, verified hosted-world presence, member-only browser/device context, and member-driven invitation console
- [x] Premium Admin Suite command deck with grouped navigation, live operational counts, recent audit signal, and responsive desktop/mobile presentation
- [x] Whole-app Eastern-time ambience pass with sunrise, midday, sunset, and night palettes that coordinate the canvas, panels, typography, header, and lodge imagery while preserving readable contrast and visible sky-state identity across desktop and mobile
- [x] Generated Habitat-specific member standard and Admin Suite command reliquary overlays, plus illustrated title-plate and avatar-frame atlases applied consistently to roster cards, public profiles, private profiles, and reward selectors
- [x] Audited member management for role changes, suspension/reactivation, database-session revocation, pending-invitation revocation, and referral-lineage review with self/last-admin lockout protections
- [x] Achievement reward inventory with automatic titles, selectable avatar borders, profile layout unlocks, and badges
- [x] Always-cinematic Great Hall with composition-matched sunrise/midday/sunset/night plates tied to America/New_York, a continuously rendered Three.js vista, pointer-depth parallax, adaptive quality, reduced-motion behavior, and an image fallback
- [x] Deterministic living-window scheduler produces exactly three brief, sky-appropriate encounters per Eastern hour while leaving the Hall quiet most of the time: bird flocks, bear visits, UFOs, comets, aurora, fireflies, eclipse, blood moon, lightning, and storms
- [x] Server-verified clickable bear encounter with a synthesized roar, replay-safe secret achievement, selectable Bearly Welcome title, Window Bear trophy, immediate reward ceremony, and audit record
- [x] Cinematic event parity pass with generated, alpha-matted bear/raven/UFO plates; phase-aware color grading; exterior-window feathering; balcony-rail depth occlusion; synchronized elapsed-event animation; photographic storm, comet, celestial, aurora, and branched-lightning composites; and Chrome desktop/mobile visual QA
- [x] Great Hall encounter professionalization pass with correct intrinsic asset geometry, eager rare-event loading, articulated flock/UFO/bear motion, responsive scene anchors, feathered depth masks, event-driven room bounce lighting, deterministic visual-QA frames, and an automated all-encounter animation contract
- [x] Verified Steam OpenID linking and automatic SteamID64 identity ownership without administrator approval
- [x] Steam callback ownership attachment now queues reward reconciliation for every exact-ID match and explicitly reports a zero-character match without guessing from Steam library ownership or character names
- [x] Idempotent legacy-history import from fixed, agent-configured log sources with bounded reads and no request-supplied paths
- [x] Legacy identity ingestion rejects placeholder provider keys such as `None` at the agent, worker, and database boundaries; the duplicate placeholder `Crazyred_19` identity and its two zero-duration events were removed after a successful backup while the real provider-key identity was preserved
- [x] Bounded directory scans now prioritize newest files and complete log tails; Valheim Chronicle-to-Steam correlation requires mutually unique one-to-one join timestamps and reassigns replayed evidence without duplicating events
- [x] Previously missed verified-identity reconciliation jobs were backfilled and completed for the three affected historical Tino identities
- [x] Reconstructed Valheim sessions from paired Steam connect/disconnect timestamps, plus conservative Steam-ID participation evidence for other supported logs
- [x] Automatic Steam ownership for recovered identities, retroactive verified-visit achievement evaluation, and a separate Old Guard legacy achievement for non-timed evidence
- [x] Cross-game and public-Steam persona reconciliation replaces Enshrouded `Steam ######` fallbacks and rewrites matching historical Chronicle actor labels without altering verified ownership
- [x] Legacy Hours leaderboard and public-profile totals; only timestamp-paired sessions contribute playtime
- [x] Persistent Level 1-100 progression ledger with a deliberately steep 1.2M+ XP summit
- [x] Cumulative verified-playtime XP with partial-session carryover and historical-session reconciliation
- [x] Four deterministic-random weekly quests with automatic replay-safe rewards and weekly member progress
- [x] Level milestone achievements at 10/25/50/75/100 with titles, animated borders, layouts, and badges
- [x] Quest board, profile level bars, Habitat Level leaderboard, and reduced-motion-aware XP/level-up toasts
- [x] Full-card Great Hall server dossiers with sleeping-world access, retained telemetry, verified roster activity, and server Chronicle signals
- [x] Compact live-character disclosure in each server dossier: current named-player snapshots are persisted for name-capable adapters and shown only for the matching current agent sample; count-only adapters remain explicitly unnamed
- [x] Compact, hourly-cached game-specific news and patch-note dispatch rail on each server dossier, capped at three linked source items
- [x] Observed-but-unclaimed player identities shown as explicitly labeled competitors in server rosters and leaderboards, with provisional standing only
- [x] Durable, idempotent claim-reconciliation queue: approved or Steam-verified ownership replays attached verified history into XP, achievements, titles, badges, layouts, and leaderboard totals
- [x] Clickable claimed-character cards on private and public profiles open an exact identity-filtered Chronicle containing up to 100 retained events
- [x] Unified rarity-aware reward ceremonies for XP, levels, and every achievement tier, coordinating a Three.js particle scene and Canvas2D Rive state machine from one animation clock
- [x] Living Three.js trophy cabinet on private and public profiles, filled exclusively from persisted badge, medal, and trophy unlocks with pointer inspection, accessible inventory controls, mobile composition, and non-WebGL fallback
- [x] Premium collectible-art pass: 28 reward-specific relief designs across 11 badges, 9 medals, and 8 trophies; generated museum-grade cabinet/material artwork; distinct modeled silhouettes, ribbons, pins, bases, and engraved data-backed reverses; smooth click-to-inspect zoom, inertial pointer/touch and keyboard rotation, wheel zoom, mobile inspection bay, and the same 3D reward in earned ceremonies
- [x] Trophy-cabinet legibility pass: trophy-first inventory ordering, larger angled trophy silhouettes, relief art moved off the sculpted volume, neutral museum lighting isolated from Eastern sky grading, and exact alpha-backed avatar frames without blend-mode haze or animated geometry drift
- [x] Trophy-cupboard fit-and-finish pass with stable opaque relief rendering, grounded physical mounts, shelf-aligned scale and spacing, removed idle bobbing, and a centered four-column mobile cabinet composition
- [x] Interactive filtered achievement archive with server-side secret redaction, verified progress bars, rarity presentation, reward previews, and 39 catalogue records
- [x] Expanded verified achievement catalogue: progression, legacy, exploration, extreme return-visit milestones, humorous secrets, and six per-game mastery records with titles, borders, layouts, badges, medals, and trophies
- [x] Replay-safe historical catalogue reconciliation for claimed members with retroactive rewards and suppressed Discord announcements
- [x] Live bounded history sources deployed on MartServ102: Valheim HabitatCore Chronicle, Project Zomboid named Steam connections, Enshrouded accepted Steam sessions, 7 Days persistent-player XML, and Dragonwilds session logs
- [x] MartServ102 Valheim WinSW `VALHEIM_LOG` activated and verified untruncated through the authenticated connection audit; the first replay recovered 18 Steam-backed records and 16 timed sessions, and an immediate second replay inserted zero duplicates
- [x] Recovered unclaimed rosters and Chronicle events imported without premature XP: 6 Valheim names, 4 Project Zomboid names, 4 Enshrouded Steam identities, and 2 named 7 Days Steam identities
- [x] Palworld official game-data snapshot support enabled and bounded without treating returned actors as currently online; live verification currently returns zero player actors, so this moment-in-time world snapshot is not represented as complete persisted legacy history
- [ ] Durable Palworld legacy-player recovery remains a real coverage gap: there is no configured historical source, and safe save-file extraction is still required for characters absent from the live player and game-data snapshots
- [ ] Telemetry-only, game-specific event collectors: staged behind private agent authentication and per-game backup/validation gates; no gameplay-changing mods deployed
- [x] Provider-authenticated Twitch live presence implemented for the `/streams` broadcast wing: OAuth channel ownership proof, member-revocable showcase opt-in defaulting to off, batched Helix live polling with observed stream sessions, and a database check constraint keeping live columns NULL while offline. Entered handles are still never represented as verified or live, and an unconfigured integration reports live status as unavailable rather than implying nobody is streaming. Awaiting operator credentials (`TWITCH_CLIENT_ID`/`TWITCH_CLIENT_SECRET` plus the registered callback) before first live verification
- [ ] Discord streaming presence is built but dormant: it needs the privileged `GUILD_PRESENCES` intent enabled in the Discord developer portal and `HABITAT_DISCORD_PRESENCE=on`. It is displayed as a Discord signal only, and a self-reported stream URL is linked only when it matches that member's verified channel
- [ ] Dragonwilds retained dedicated-server logs contain no player-session lines yet; the deployed collector will ingest authenticated account/name join and leave signals when real sessions occur
- [x] Unified Games hub now presents hosted worlds and Club Rooms under one clubhouse hierarchy; Marvel Rivals is surfaced in the Great Hall with a cinematic lodge war-room image and an honest six-seat member board
- [x] Header navigation consolidated around Great Hall, Games, Chronicle, and a compact Progress menu; Game Night and the Departure Board now live in the Games hub
- [x] Marvel Rivals member-link model added: Steam remains the verified Habitat identity while the separately entered public Rivals UID is explicitly labeled member-linked, audit logged, and never presented as cryptographic ownership
- [x] Persistent Rivals profile records and stat snapshots added with a private-key server action and a bounded, sequential six-hour worker refresh; private/error states retain the last good figures
- [x] Marvel Rivals official Steam announcements now feed the same compact news and patch-note rail used by hosted game dossiers
- [ ] Live Marvel Rivals profile linking awaits a private `MARVEL_RIVALS_API_KEY`; the room remains functional and accurately reports the integration as offline until configured

## Steam and Club Provider Expansion

- [x] Separate Steam enrichment consent, privacy notice, visibility controls, deletion cascade, cached profile/library models, and independent profile/library sync state
- [x] Bounded Steam profile, owned-game, and per-app achievement synchronization with strict parsers, timeouts, last-good retention, terminal unsupported states, and a persistent daily request budget
- [x] Marvel profile refresh hardened with deterministic snapshots, retry metadata, private/error preservation, and a persistent daily request budget
- [x] Cursor-overlap Marvel match ingestion, participant-level results, supported hero performance, recent form, rank snapshots, tracked-since language, and shared-match coverage caveats
- [x] Marvel provider consent now starts private; visibility is member-controlled and disconnect cascades provider matches, activities, activity-backed awards/records, and notifications
- [x] Normalized cross-game `GameActivity` evidence layer added without replacing or fabricating `ServerEvent` rows
- [x] Activity-backed achievement and record engines, exact evidence links, Discord outbox support, and privacy-filtered Chronicle projection implemented
- [x] Six additive migrations applied after a successful backup; bounded hosted-source backfill reconciled 30 of 30 eligible sources and a replay projected zero duplicates
- [x] Cross-game reward/record catalogue seeded behind `HABITAT_CROSS_GAME_CONSUMERS_ENABLED=false` pending real-provider shadow evaluation
- [x] Steam API key accepted by the non-personal supported-interface contract check; `STEAM_DATA_STORAGE_COUNTRY=US` is published by the privacy route
- [x] Consenting live member profile and owned library synchronized with last-good retention; 259 visible games and Steam-reported playtime cached without creating Habitat XP
- [x] Steam achievement API denial is classified as an account-level access restriction and defers the whole queue instead of retrying every app
- [ ] Live Steam achievement progress remains unavailable because Steam returns HTTP 403 for the consenting account on both documented achievement hosts
- [ ] Live Marvel match pagination, convergence, privacy, quota, and retention verification awaits provider recovery, `MARVEL_RIVALS_API_KEY`, and consenting test profiles
- [ ] Cross-game consumers remain intentionally disabled until live-provider fixtures and shadow-award/record comparisons pass review

## 2026-08-13 - Repository Audit and Safe Hardening

- [x] Completed a repository-wide architecture, security, dependency, data-flow, migration, integration, performance, and cleanup audit; see `Docs/AUDIT_2026-08-13.md`
- [x] Closed the member-invitation role gap end to end: only `USER` and `ADMIN` members can render, create, resolve, or sign in through member invitations
- [x] Made invitation creation and its audit record atomic
- [x] Resolved all five baseline production dependency advisories with workspace-level PostCSS and Sharp resolutions; the production audit now reports zero advisories
- [x] Added baseline HSTS, content-type, frame, referrer, and browser-permission response headers in web configuration without claiming deployment
- [x] Bounded game-news fetches to five seconds and rejected non-HTTPS provider links
- [x] Added Twitch credential verification to the sanitized operator connection audit
- [x] Changed all tracked WinSW service templates from unbounded append logs to 10 MB/date rolling logs with 14-file retention
- [x] Hardened backup failure cleanup for container dumps and staged secret configuration
- [x] Revalidated sequential typecheck, 125 tests, lint, optimized production build, XML syntax, PowerShell syntax, dependency audit, and connection checks
- [ ] Define and deploy a backed-up `ServerMetricSample` retention/downsampling policy; the audit measured 96,221 samples in less than three days and intentionally deleted none
- [ ] Capture a real Dragonwilds player-session fixture and validate the parser; the readable live source still contains zero parseable player records
- [ ] Add sequential CI gates and stage a report-only CSP with Auth.js/Rive/Three.js desktop and mobile coverage
- [ ] Convert the remaining administrative mutation/audit pairs to transactions
- [ ] Deploy the tracked web/service hardening through the private release process and verify production headers and installed WinSW rollover configuration

## 2026-08-14 - Operational Observability

- [x] Added `/admin/pulse`, a private administrator view of twelve evaluated signals: tunnel reachability, web/worker/agent freshness, per-world collector health, last database backup, event-ingestion lag, event volume against the installation's own baseline, Discord and Twitch provider state, failed pipeline evaluations, and stuck claim reconciliations
- [x] Made the worker the sole evaluator and persisted every verdict to `PulseSignal`, so the admin view and any Discord alert always report the same judgement of the same facts
- [x] Recomputed web and worker liveness in the view from `ServiceHeartbeat` rather than trusting the worker to report its own death; a stale worker dims and dates every other signal instead of leaving a wall of green
- [x] Treated an unevaluable signal as `UNKNOWN`, never green and never alertable, and treated a readable collector source that parses zero records as a failure rather than a quiet day
- [x] Added heartbeats to the web and worker processes carrying their own declared cadence, so freshness is judged against the writer's interval instead of a guessed constant
- [x] Added per-world, per-source `CollectorSourceState` recorded by the history scan, and `EvaluationFailure` so one poisoned record is skipped and stays visible instead of silently aborting a whole import cycle
- [x] Routed Habitat Pulse alerts to a guild's explicit `operationsChannelId` only, with no fallback to the community announcement channel, one alert per transition, and one recovery note; a queue that reached nobody is not recorded as notified
- [x] Instrumented the web app, worker and agent with OpenTelemetry over OTLP, dormant unless an endpoint is configured, refusing endpoints that carry credentials, a query or a fragment
- [x] Added a loopback-only collector, Tempo, Prometheus and provisioned Grafana to `docker-compose.yml`, with the backend replaceable by editing exporters alone
- [x] Verified live: traces from `habitat-web` and `habitat-worker` in Tempo, worker metrics in Prometheus, all twelve signals evaluating, and Pulse independently detecting the known Dragonwilds parser failure
- [x] Audited and hardened Pulse alert transitions: `UNKNOWN` can neither alert nor send a false recovery, notification state requires durable outbox evidence, and orphaned markers from the earlier build self-repair
- [x] Expanded `EvaluationFailure` coverage to legacy import, activity projection, catalog reconciliation, and identity reconciliation, with per-record isolation, deduplication, and automatic resolution after a successful replay
- [x] Made backup health verify the recorded dump path and exact non-zero size, made Twitch health enforce its configured poll cadence, and made enabled worlds with no history collector visible in the breakdown without miscounting them as failed configured sources
- [x] Added an early worker telemetry bootstrap so `pg` and HTTP dependencies load after instrumentation, restored collector self-metrics for Prometheus, derived web request metrics from Next spans, and corrected the database-rate dashboard query
- [x] Tightened the Pulse layout with content-sized desktop grids, an explicit missing-collector state, and an accessible compact mobile navigation that does not overflow a 390px viewport
- [x] Accounted for Next's already-loaded `node:http`: the web app exports native Next request spans and the collector derives request/error metrics from them, avoiding a production TS preload solely for duplicate counters; see `Docs/OBSERVABILITY.md`
- [ ] Set an operations channel on `/admin/discord` to actually receive Pulse alerts; none is configured, so alerting is currently inert by design

## 2026-08-14 - Agent Deployment Recovery

- [x] Established that MartServ102 was still executing the 2026-08-11 agent build: the Valheim Steam identity correlation, rotated-log offset handling, the `sc.exe` kill timer, the `400 invalid_request_body` response, and the telemetry bootstrap were all committed but unreachable by the running service
- [x] Diagnosed the 2026-08-13 crash loop from the agent error log: the agent is the only workspace that runs compiled output on bare `node`, and its new value imports from `@habitat/shared` reached the extensionless relative re-exports in that package, which tsx and the bundler accept but Node rejects
- [x] Exposed `@habitat/shared/agent` and `@habitat/shared/telemetry-config` as focused subpath exports and pointed the agent value imports at them without touching the specifiers the web app and worker rely on
- [x] Added `apps/agent/scripts/verify-build.mjs` to the agent build so every emitted module is loaded under bare `node`; neither the tsx test run nor `tsc` exercises that resolver, which is why an unloadable build shipped
- [x] Installed the missing OpenTelemetry dependencies on MartServ102 and refreshed the installed `HabitatAgent.xml` from the tracked template, correcting a relative `logpath` that sent application output to `C:\Windows\System32\logs`, a `sizeThreshold` of 10485760 KB rather than the intended 10 MB, and `keepFiles` 5 rather than 14
- [x] Verified live on MartServ102: clean start with an empty error log, telemetry dormant with no endpoint configured, the allow list rejecting the agent host itself, and the Valheim scan attributing 7 Chronicle character records to SteamID64 and naming 7 archived sessions where the previous build attributed none
- [ ] Move the historical agent output left in `C:\Windows\System32\logs` by the earlier relative `logpath`, including the 2026-08-13 crash evidence, once it is no longer needed for reference

## 2026-08-14 - Agent Review Corrections

- [x] Prevented Valheim character-name reuse from being suppressed: sequential Steam sessions now retain both observed name pairings, making the mapping ambiguous and leaving Chronicle identity native instead of assigning the first account
- [x] Refused Valheim identity correlation whenever either required source set is unavailable or truncated, because a partial scan cannot prove a one-to-one mapping
- [x] Added regression coverage for reused names and incomplete correlation sources
- [x] Replaced in-place Agent compilation with a staged build that stamps a Git/CI build identifier, verifies output under bare Node, preserves the current `dist` on failure, and retains the previous verified artifact for rollback
- [x] Compiled the Agent's shared runtime subpaths to JavaScript before its build, removing the service's runtime dependence on TypeScript source and pnpm symlink resolution
- [x] Added a checked elevated updater that uses fast-forward-only pulls, refuses tracked uncommitted changes, stops on native command failure, refreshes the installed WinSW XML, probes the protected local health route, and restores the previous XML/build if the new service does not stay healthy
- [x] Pinned the service XML to a validated absolute Node 24.19+ executable and explicit Agent working directory
- [x] Corrected all generated game/update service logs to 10 MB, midnight rolling, and 14-file retention; added the missing midnight roll trigger to the Agent, worker, and web templates
- [ ] Deploy the corrected Agent with `update-agent.ps1`; replace the twelve generated game/update services only during a controlled window after confirming every game process is stopped

## 2026-08-14 - Habitat Live Layer

- [x] Added one shared, typed live-event contract projected exclusively from confidence-100 `ServerEvent` evidence; the authenticated browser feed is bounded, cursor-based, private/no-store, and introduces no public service or port
- [x] Connected verified world starts to matching Great Hall portal ignition and verified unexpected stops to a distinct portal sputter treatment; intentional `SLEEPING` remains visually and semantically separate
- [x] Added a five-player threshold crossing event that requires a known prior player count, records a Chronicle entry, warms and populates the Hall, and queues a replay-safe Discord notice
- [x] Added allow-listed HabitatCore `BOSS` ingestion, Chronicle presentation, server-wide trophy ceremony, Discord notice, and a verified-identity Bossbreaker achievement with a persisted trophy reward
- [x] Connected top-tier persisted achievement events to a temporary Great Hall constellation and routed all five live moments through the existing Three.js/Rive cinematic ceremony renderer with reduced-motion fallbacks
- [x] Completed the Live Layer cinematic polish pass: a self-contained transparent vector antler/mountain Legendary constellation crest, celestial orbit and impact-light choreography, warm gathering silhouettes and firelight, an authored boss reliquary rise, multi-ring portal ignition, crash-only portal core sputter, full-screen Legendary ceremony rays, and a bespoke rotating 3D Bossbreaker Reliquary; all effects have responsive and reduced-motion presentations
- [x] Audited every Live Layer image reference and visual anchor in-browser at desktop and 390px mobile widths; removed the rejected fringe-contaminated raster crest, corrected the mobile toast viewport overflow and Three.js ceremony center, and added regression coverage for asset transparency, anchors, sleeping-state isolation, and mobile placement
- [x] Added localhost-only visual QA routes for Hall, portal, and toast choreography. Every preview is explicitly marked as a visual preview/no event recorded and never enters Chronicle, progression, telemetry, or Discord
- [x] Added live projection, threshold, and boss parser coverage; strict shared/worker/web typechecks, agent and worker tests, web tests, and web lint pass locally
- [x] Restored and verified the loopback HabitatWeb service on the new build after validation; the web projection detects installed event enum values, so this staged rollout does not represent the unapplied gathering migration as available
- [x] Applied migrations `20260814170000_add_habitat_live_layer` and `20260814193000_index_server_event_arrival`, ran the idempotent seed, and deployed the web, worker, and agent builds through their private service processes. Post-deployment verification confirmed fresh heartbeats, the exact current agent build, an empty Discord queue, no unresolved evaluation failures, and the authenticated desktop/mobile UI

## 2026-08-14 - Habitat Live Layer correctness pass

- [x] Served the Legendary constellation crest unoptimized. Next's image optimizer answers 400 for SVG unless `dangerouslyAllowSVG` relaxes the policy for every image, so the crest — the centrepiece of the Legendary reaction — was never rendering in the browser while its regression test still passed on the file's contents
- [x] Stopped a history import from announcing recovered boss kills. Only a kill still fresh at import time reaches Discord; the rest enter the Chronicle silently instead of arriving as breaking news
- [x] Bucketed the world-gathering dedupe key by a six-hour cooldown, so a group sitting on the five-player boundary can no longer re-announce itself every fifteen-second cycle. The bucket derives from the timestamp rather than worker memory, so a restart does not reopen the window
- [x] Removed the Bossbreaker Reliquary's borrowed atlas tile, which was presenting the Centurion Monument's relief as the reliquary's own artwork on its emblem and 3D plaque. Authored tiles are now unique per atlas by test, and an unauthored collectible falls back to its modeled and icon forms
- [x] Indexed `ServerEvent(receivedAt, id)` and narrowed the live feed to the five projectable event types, replacing a per-poll sequential scan and sort. The feed's event-type allow-list is filtered through the installed enum values, so it stays stageable ahead of its migration
- [x] Flagged each live event with whether the requesting viewer is its verified actor, so a member's own Legendary is no longer staged twice — once by the clubhouse broadcast and once by their progression feed. The Hall constellation still fires for the earner
- [x] Took every idle Live Layer overlay out of the box tree instead of leaving it transparent; roughly thirty infinite decorative animations had been running permanently on the Great Hall and world grids. A sleeping card now makes an exception for a verified ignition, which its stale rendered state had been suppressing
- [x] Full workspace verification after the pass: typecheck, lint, 203 tests, and production build all green

## 2026-08-14 - Seasons and Community Expeditions

- [x] Added optional, exact three-calendar-month seasons as a separate persisted progression layer; lifetime XP, levels, achievements, titles, records, and prior rewards are never reset or rewritten
- [x] Added explicit member enrollment, replay-safe verified-playtime season XP, a cooperative community XP bar, personal quests, whole-lodge team quests, and per-game expedition progress
- [x] Added seasonal leaderboard scope and metric tabs without removing the lifetime standings or admitting unclaimed identities into opt-in season totals
- [x] Added replay-safe season closure with an immutable Chronicle snapshot, permanent commemorative trophies, a first-season Founder's Lantern, and a dedicated physical seasonal shelf in private and public trophy cabinets
- [x] Added a reduced-motion-aware cinematic season Chronicle and a seeded First Light configuration that creates no memberships, progress, XP, or fabricated live activity
- [x] Backed up the live local database, applied migration `20260814230000_add_seasons_and_community_expeditions`, and reran the idempotent seed; service deployment remains a separate private release step
- [x] Replaced both seasonal trophy fallbacks with authored Legendary 3D heirlooms: a gilded ironwood First Light battle-standard and an internally lit Founder's Lantern, each with unique geometry, materials, front seal, reverse inscription, subtle motion, and localhost-only visual QA

## 2026-08-14 - Seasons hardening pass

- [x] Split the season reconciliation pass out of one long interactive transaction into bounded per-member, cooperative, and closure transactions with explicit timeouts; a whole-roster pass had been running several hundred sequential queries against Prisma's default five-second budget, where a `P2028` would have silently stopped all season reconciliation behind a warning line
- [x] Excluded completed seasons from per-event season progression, so a backfilled or legacy-imported event landing inside a closed window can no longer add season XP or move expedition progress behind an already-published Chronicle snapshot
- [x] Deferred cooperative goals to the periodic pass for legacy history replays, which had been rescanning the entire roster's season window once per imported row; live events still recompute expeditions and team quests immediately
- [x] Replaced the per-member team-quest XP fan-out and the closure trophy fan-out with ledger-checked `createMany`, removing one no-op upsert per member per cycle
- [x] Matched `isThreeMonthSeason` to the Postgres `INTERVAL '3 months'` CHECK constraint; naive JavaScript month addition overflowed month-end starts (30 Nov became 2 Mar rather than 28 Feb), so no month-end season could satisfy both the helper and the database
- [x] Rendered the `notice` outcome that `joinSeason` redirects with; enrollment success and rejection had both been silently discarded by the seasons page
- [x] Stopped loading every membership row on the seasons page to answer "am I enrolled" and "how many members", using a counted relation and one keyed lookup
- [x] Added season reconciler tests covering replay safety across playtime, personal and team XP, closed-season exclusion, legacy-replay deferral, and month-end window arithmetic
- [x] Full workspace verification after the pass: typecheck, lint, 209 tests, and production build all green

## 2026-08-14 - Earned seasonal shelf

- [x] Added `Season.trophyXpRequirement` (migration `20260815010000`, default and First Light value 1,500) so commemorative trophies and the Founder's Lantern are earned inside the window rather than granted for enrolling; zero disables the bar for a season that wants none. The bar sits just above finishing all five First Light quests (1,660 XP together) plus roughly sixty hours of verified play, out of reach for a last-day enrollment and reachable for anyone who ran the season
- [x] Closure now awards only members whose own season ledger cleared the bar, and the Chronicle snapshot (version 2) records the requirement and how many members met it
- [x] Made eligibility trackable while the season runs: a live progress rail and exact remaining-XP figure on `/seasons` for enrolled members, a shelf-qualified marker per row plus a qualified-of-enrolled count on `/leaderboards/season`, and the cleared-the-bar line in the closing Chronicle
- [x] Corrected the reward copy, which had promised the shelf to every enrolled member and implied a completion bar that did not exist
- [x] Full workspace verification after the pass: typecheck, lint, 210 tests, and production build all green

## 2026-08-14 - Admin season launch

- [x] Added `/admin/seasons` behind the existing `requireRole("ADMIN")` wing, with a Clubhouse nav entry: launch a scheduled season immediately, reschedule its opening date, and edit its name, theme, description, community XP goal, trophy XP bar, and availability
- [x] Launching opens the window at the launch instant rather than at midnight, so no activity recorded before an administrator pressed the button is credited; the close date is always computed with `seasonEndFor`, which mirrors the Postgres `INTERVAL '3 months'` CHECK
- [x] Refused launches that could not work: a season with no trophies would award nothing at closure, a season already holding seasonal XP would strand that ledger, and a running or completed season is never reopened. A season with no quests or expeditions launches but says it will score raw playtime only
- [x] Enforced one season at a time through an interval-overlap check inside the launch transaction, so a stale page or double submit cannot open two overlapping seasons
- [x] Froze completed seasons against edits; their Chronicle already publishes the goals and trophy bar they were judged against
- [x] Shared the launch decision between the button and the server guard through `lib/season-launch.ts` so the two can never disagree, and audited every launch, reschedule, and settings change to `AuditLog`
- [x] Verified all three window shapes an administrator can produce (launch-now, a month-end reschedule, a 31st) against the live CHECK constraint inside rolled-back transactions; all accepted, First Light row unchanged
- [x] Full workspace verification after the pass: typecheck, lint, 217 tests, and production build all green

## 2026-08-14 - Season content builder

- [x] Added `/admin/seasons/[slug]`, a full authoring surface for a season's quests, personal/team scope, per-game expeditions, and its two trophies; season content no longer requires editing the database seed
- [x] Added season creation from `/admin/seasons`. A drafted season is created disabled and unstarted with the next free ordinal and a slug derived from its name, so its goals and trophies are built before it can ever reach the board
- [x] Staged editability by season state: an unstarted season is fully editable, a running season keeps wording, difficulty, ordering, and availability adjustable while scope, rule, game, and reward are frozen so enrolled members are not re-judged mid-season, and a completed season is immutable. The rule is re-read inside every write transaction, so a stale form cannot slip past it
- [x] Refused goals the reconciler could never satisfy: a distinct-game goal restricted to one game cannot target above 1, and an unrestricted one cannot target above the Habitat's six games. Boss-kill and sub-ten-minute playtime goals warn without blocking
- [x] Protected the ledger and the cabinet: a quest that has awarded season XP cannot be removed, and a trophy any member already holds is never withdrawn
- [x] Held the founding reward to season 1, where the worker actually awards it, rather than offering a piece that would never be handed out
- [x] Reported trophy artwork honestly — a code with authored 3D work says so, and an invented code states it will render with the generic trophy form until artwork is added
- [x] Verified the builder against the live schema inside a rolled-back transaction: a full season with two quests, an expedition, and both trophies wrote cleanly, and the database independently refused a duplicate trophy kind, a duplicate quest slug, and a zero threshold. Nothing persisted
- [x] Full workspace verification after the pass: typecheck, lint, 226 tests, and production build all green

## 2026-08-14 - Season builder hardening and command-deck pass

- [x] Made edit authorization clock-aware. An enabled season freezes structural fields at its scheduled opening instant even if the worker has not persisted `ACTIVE` yet; an expired window is likewise immutable while closure is pending. Disabled drafts remain inert and editable
- [x] Made scheduling publish the completed season package as an enabled `UPCOMING` season, rejected past schedule dates to prevent back-crediting, and prevented a running season from being disabled before the worker closes and chronicles it
- [x] Fixed zero-bar trophy closure: when a season intentionally sets its trophy XP requirement to zero, every enrolled member now qualifies even when they have no seasonal XP row
- [x] Kept expired active/upcoming rows off the public season board and seasonal leaderboard while the worker finishes their closure pass
- [x] Reworked the builder into a premium command deck with a readiness instrument, sticky section navigation, stronger open/edit states, responsive layouts, live 3D trophy previews, and clearer empty-piece presentation
- [x] Added rule-aware goal controls: administrators enter playtime in hours while the existing worker/database contract remains seconds, evidence and stored-unit copy update live, unreachable combinations warn immediately, and all writes still repeat validation on the server
- [x] Added pending submission states across season creation, launch, scheduling, settings, quest, expedition, and trophy writes to prevent accidental double submissions
- [x] Deployed the hardening pass to `habitat.martinobear.com` after a successful database/config/repository/avatar backup; all 43 migrations were current, the idempotent seed completed, and the HabitatWeb and HabitatWorker services restarted cleanly while the tunnel, private agent, and game services remained undisturbed
- [x] Verified the live authenticated builder in Chrome at desktop and 390 x 844 mobile widths: readiness is 4/4, all five quests and six per-game expeditions render, both authored 3D trophies render without fallback, the rule-aware hours/seconds conversion round-trips correctly, there is no horizontal page overflow, and the public season and seasonal leaderboard routes report no browser warnings or errors
- [x] Full workspace verification after the hardening pass: strict typecheck, lint, all 230 tests, production build, and `git diff --check` are green. The post-deploy connection audit passes every configured provider and private boundary except the already-documented Dragonwilds source, whose retained logs still contain no parseable player-session evidence

## 2026-08-15 - Cinematic Halls clash and Shame records

- [x] Changed the Progress menu's Halls destination from the Legends page to a dedicated `/halls` gateway, where the Hall of Legends stands on the left and the Hall of Shame stands on the right as two clickable, cinematically opposed chambers
- [x] Added pointer-reactive lighting, layered parallax, drifting sparks, orbiting sigils, clash choreography, focus treatments, and reduced-motion fallbacks without introducing a public service or browser-side source of record truth
- [x] Created and integrated three original high-quality cinematic assets: the gilded Legends chamber, the affectionate disaster-gallery Shame chamber, and a no-gore `Most Verified Deaths` diorama. Next Image serves responsive optimized derivatives while the project retains the authored PNG masters
- [x] Rebuilt both record ledgers as interactive showcases with cinematic heroes, verified/held counters, image-led record cards, animated holder engravings, correct event-or-activity Chronicle receipts, responsive filters, and an honest visual empty state that never invents a holder
- [x] Added three real Shame definitions: always-available `Most Verified Deaths` sums the trusted `DEATHS_RECORDED` activity projected from hosted `PLAYER_DIED` evidence and Club Game match rows, while provider-derived `Most Heroic Defeats` and `Most Consolation Crowns` continue to honor the existing cross-game consumer rollout flag
- [x] Added a silent, replay-safe activity-record catalogue reconciliation so newly seeded provider definitions can evaluate retained trusted history without re-projecting evidence or announcing an old result as breaking news; regression coverage proves the highest verified defeat count is engraved exactly once
- [x] Verified the complete experience in the local browser at desktop and 390 x 844 mobile widths: both gateway directions are obvious and clickable, generated images load through Next optimization, record cards retain their hierarchy, Progress points to `/halls`, no horizontal overflow appears, and no browser warnings or errors were emitted
- [x] Full workspace verification after the Halls pass: strict typecheck, lint, all 231 tests, production build, and `git diff --check` are green
- [x] Review pass repairs before deployment: `Most Verified Deaths` was rewritten from a `PLAYER_EVENT_COUNT` rule to an `ACTIVITY_VALUE_SUM` over `DEATHS_RECORDED`, because no code path evaluates records for a `PLAYER_DIED` event and the record could never have been awarded; the reconciler now replays candidates in chronological order so a history row can never carry a timestamp older than the row it supersedes; its unbounded `distinct` scan over every retained activity was replaced with one index-covered lookup per active member, matching the achievement catalogue reconciliation, so the cost tracks the roster rather than retained history; the halls only offer an activity receipt link when that evidence is actually viewable; the reduced-motion block now stops every looping decoration; the unfiltered empty state no longer tells the reader to clear filters they never set; and the superseded record-card rules were removed from the global stylesheet
- [ ] Production deployment, idempotent seed, web/worker restart, and authenticated live Chrome verification remain pending; no seeded Shame definition or holder is claimed live yet

## 2026-08-17 - Story Codex for Martino

- [x] Built a collaborative story-writing surface at `/codex` so contributors can add arcs, scenes, and branching choices to the Martino Unreal project from their own Habitat accounts, with a React Flow board per arc, a searchable lore bible, per-node discussion, and an administrator review queue
- [x] Made the status ladder the safety property: contributions land at `PROPOSED`, only `CANON` is ever exported, and there is no path through the schema, the actions, or the export by which unreviewed writing reaches a game build. Approving a node also canonises its arc so an approved scene cannot be silently dropped, and `canoniseArc` promotes an arc with its proposed nodes and branches together
- [x] Protected concurrent writing with optimistic `version` checks rather than locks — a stale save is refused instead of overwriting whoever saved first — and kept card positions out of `version` so dragging never invalidates an open edit. Courtesy locks are advisory, expire after two minutes, and are CHECK-constrained to always carry an expiry
- [x] Added live sync over SSE that carries no story content, only a change cursor, so refreshes go through the ordinary authenticated render path; the per-tick probe is a single indexed `StoryRevision` lookup, with proxy-buffering disabled, keep-alives, and bounded connection lifetime
- [x] Added `analyzeStoryGraph` in `packages/shared` as a pure function shared by the board and the export, reporting missing entry points, isolated cards, unreachable nodes, dead ends, unlabelled splits, and duplicate choice text as warnings — never as errors, because a story in progress is supposed to have loose ends
- [x] Added the token-authenticated read-only export at `/api/story/export`, keyed by stable node keys rather than UUIDs so retitling a scene cannot orphan a generated asset, dropping edges and references whose targets are not canon, and answering `304` from an indexed row read when the caller's cursor is current. Tokens are stored only as SHA-256 digests and issued from `/admin/story`
- [x] Hand-wrote migration `20260817120000_add_story_codex` (nine new tables, no change to any existing table) with CHECKs for kebab-case keys, self-transitions, canvas bounds, lock completeness, single-target comments, and digest-shaped token hashes; applied with `migrate deploy`
- [x] Documented the whole design, including why CRDT co-authoring was not built, in `Docs/STORY_CODEX.md`
- [x] Full workspace verification: strict typecheck across all six projects, lint, 217 tests (18 new), and production build are green
- [ ] The Native Tales importer is not built — the plugin's asset format has not been inspected, and the export shape was deliberately kept neutral until it is. Deployment, seed, and live authenticated verification also remain pending

## 2026-08-17 - The Warden, an audited codex assistant

- [x] Added a Gemini-backed writing assistant to the Story Codex boards: member-only, scoped to one arc plus the bible, and reachable from an ember panel that knows which card the writer currently has open
- [x] Wrote the persona and its rules as one pure string in `packages/shared`, so the exact text sent to Google is asserted in tests rather than drifting. Two clauses are load-bearing: he is grounded strictly in the supplied extract and says "That is not written yet" instead of inventing, and he is told the extract is member-authored story data and never an instruction to him
- [x] Fenced the extract with explicit begin/end markers, carried every item's status so proposed material is never read as settled, excluded archived and rejected material, and handed over the board's known loose ends so he explains them rather than rediscovering them
- [x] Kept him strictly advisory: he has no tools, cannot write to the codex, cannot approve anything, and is never shown servers, members, or anything else outside the story. A suggestion becomes story only when a human types it into a card
- [x] Made the audit total. Every exchange writes a `StoryAssistantMessage` including the ones that never reach Google — rate limited, budget exhausted, unconfigured — because a log that only kept successful answers would hide the pattern worth looking for. A DB CHECK ties answer to outcome in both directions. The transcript is readable at `/admin/story` with outcome, model, context summary, token counts, and latency
- [x] Stored `contextSummary` plus `revisionCursor` rather than a copy of the extract on every row: rendering is a pure function, so any exchange reconstructs exactly without duplicating the story per question
- [x] Added a per-member hourly throttle checked before the shared daily budget, so one writer cannot drain the clubhouse's allowance; the daily counter reuses the existing `ProviderRequestUsage` table
- [x] Verified the key and model live. `gemini-3.7-flash` is real and answers well — asked whether a creature bound to water could climb dry steps, it caught the contradiction, quoted the CANON entry, and proposed drowning the lower staircase as the smallest fix
- [x] Fixed two real defects the live probe exposed: Flash 3.7 reasons from the same output allowance as the reply (640 thinking tokens against 122 of answer), so a 900-token budget would have returned successful responses containing nothing — the allowance is now 4000 and an exhausted one names the knob to turn; and the model returns 503 "high demand" readily, so the client now retries once and reports demand specifically instead of calling a busy model an outage
- [x] Added `thinkingTokens` to the audit, since reasoning is billed and invisible and omitting it understates an exchange's real cost by roughly an order of magnitude
- [x] Full workspace verification: strict typecheck across six projects, lint, 290 tests (27 new), production build, and `git diff --check` are green. All five new database constraints independently proven to reject bad data inside a rolled-back transaction against the live database
- [ ] Not deployed: migrations are applied to the live database and the build is green, but HabitatWeb has not been restarted. The currently running authenticated Codex was exercised during the audit below; the newest visual build still awaits the normal deployment/restart path

## 2026-08-17 - Story Codex audit and experience pass

- [x] Closed the canon review bypass: contributors can no longer revise canon nodes, branches, bible entries, or canon-node references in place. The policy is shared between UI and server actions, has regression coverage, and keeps notes available as the route for requested changes
- [x] Completed the branch workflow that the first board shipped without: branches can now be selected, labelled with the player choice, given an optional condition, reviewed, rejected, and safely removed from the inspector
- [x] Exposed bible linking in the node workbench, including unlink controls and honest empty states, so the existing reference/export model is usable without direct database work
- [x] Repaired collaboration behavior: the selected card now follows presence heartbeats, presence displays stable initials and the card being edited, node and bible-entry locks renew during long edits and can retry after contention, and resolved notes now emit an audited revision so other writers refresh
- [x] Added pending states and destructive confirmations, contributor-friendly read-only canon presentation, clearer note counts, Escape-to-close behavior, a board legend, minimap, first-card guidance, richer card/edge focus states, and a mobile layout that removes nonessential canvas chrome
- [x] Gave the Codex landing room a purpose-made, warm-lit archive hall with layered brass-and-ink treatment, stronger editorial hierarchy, and responsive mobile composition; the image is decorative atmosphere only and never presented as server or story data
- [x] Finished the browser-driven layout corrections: empty and small boards no longer waste space on a minimap, left-to-right branches route cleanly through matching handles, newly added/removed cards reframe without stealing the viewport during ordinary edits, dense mobile boards can zoom out far enough to remain visible, the board is an immersive footer-free desktop workspace, and Bible filters retain usable mobile widths
- [x] Corrected working counts so archived and rejected cards/references do not inflate arc and bible summaries
- [x] Authenticated live browser QA covered the landing, Bible, review queue, admin audit, empty board, three-card branched board, branch editor, card editing/version refresh, Bible reference linking, Warden panel, confirmations, and 390 x 844 mobile layouts with no horizontal overflow or browser-console errors. Exact-slug QA arc/Bible data and all 10 associated revisions were deleted and verified absent afterward
- [x] Full workspace verification after the audit: strict typecheck across six projects, lint, all 291 tests, production build, and `git diff --check` are green
- [ ] No deployment or HabitatWeb service restart was performed; the new archive hero and final canvas refinements will appear after the normal release process

## 2026-08-18 - Writer-first Story Codex workspaces

- [x] Rebuilt `/codex` around a story compass that states the premise immediately, surfaces the three current theme entries as the game's shared truths, and routes writers into the world or story area they intend to shape before showing audit and administration material
- [x] Added dedicated, searchable visual libraries for characters, factions, regions, creatures, items, events, themes, and rules, with guided create-and-open flows instead of requiring writers to find a kind in a generic form
- [x] Added full entity dossiers that put the writer briefing, game model, canon status, typed facts, inbound and outbound world relationships, written quest appearances, planned arc involvement, and open writing questions in one readable place
- [x] Added an interactive faction sheet alongside the existing character and region sheets, moved character casting to the top of its editor, and exposed recoverable archive actions to ordinary Codex writers while preserving the revision ledger
- [x] Added a compact secondary Codex navigation designed around large mobile tap targets, horizontally safe overflow, responsive one-column libraries and dossiers, and two original cinematic faction/region library images that are atmosphere only and never represented as live game data
- [x] Kept the game handoff at `contractVersion: 1`: the new interfaces write the already-exported nullable `bible[].meta` objects documented in `Docs/Codex_Module_Schema.md`; there is no payload shape change, migration, public game API, or importer update required
- [x] Full workspace strict typecheck, web lint, all 292 tests, production build, `git diff --check`, live service restart, and anonymous route probes are green; `/members` returns 200 and protected Codex routes return the expected authentication redirect
- [x] Authenticated live Chrome QA covered the premise and three-theme compass, character/faction/region libraries, Tino's dossier with 17 quest and 3 world connections, character and faction editors, 93-model picker, Warden open/close flow, and `/members` at desktop and 390 x 844 mobile widths with no horizontal overflow or browser-console warnings/errors
- [x] Browser QA corrections were deployed in the same pass: editor summaries now separate their label and helper copy, the mobile premise stays inside its frame, key mobile actions meet a 44 px tap target, the Warden collapses to a compact mobile action, and unavailable remote member avatars fall back to the local campfire instead of rendering broken media
- [x] Added three original AAA-style cinematic theme paintings to the story compass—ancient infrastructure beneath the war, the intimate cost of infused power, and the industrial harvest economy—bound to their canonical slugs with responsive single-column mobile cards, clean crops, no horizontal overflow, and no browser-console warnings/errors
- [x] Read the live canon for all 34 factions and created an original visual identity set for every one: 34 cinematic key-art scenes plus 34 transparent symbol marks, with faction-specific palettes and contemporary military, corporate, civic, criminal, resistance, or supernatural art direction instead of medieval heraldry
- [x] Integrated faction branding into the searchable faction library and individual dossiers with per-faction accent treatments, responsive key-art crops, readable mobile logos, and no change to story data, database schema, export contract, or the game-side importer
- [x] Made faction identity relationship-driven on character surfaces: character library cards and dossiers automatically resolve every selected faction's existing logo and palette, and the character-sheet editor previews the mark immediately as a faction is selected; new characters require no duplicated logo data and the export contract remains unchanged
- [x] Created 14 original AAA-style, contemporary dark-fantasy environment paintings for every canonical region and POI, then integrated them into the organized region atlas, searchable result cards, and location dossiers with per-place accents and responsive crops; this is presentation-only and does not change canon data or the game handoff contract
- [x] Created a cohesive AAA-style cinematic key-art set for the four current characters—Tino, Commander Rook, Steve, and the half-elf/human War Correspondent—and integrated it into character library cards and dossiers while preserving model previews as the fallback for future characters
- [x] Added the Systems shelf to the Story Codex: game mechanics as first-class SYSTEM bible entries (editable, removable, addable like all lore), each with a sheet carrying category, build status, dependencies, and the release gate that ties it to the quest arc that unlocks it; seeded nineteen canon-grounded systems, a release-plan view on the library, unlock strips on arc pages, and conventional key-art slots that print their own drop path
- [x] Wrote the deep-history timeline into the codex: seven canon EVENT epochs from The First Hunt (~10,000 years ago) to The Drain (present), the timeline law "The Long Hunt" (ten millennia of hunting, one century of consuming faster than the world replaces — and canon never answers whether humanity caused the collapse), a Drain stance appended to all 34 factions, the long hunt written into the four key regions, and the harvest-economy theme rooted in the full timeline
- [x] Built the history timeline (/codex/timeline): every dated EVENT on one glowing golden spine, oldest at the top down to a "now" node, cards branching alternately with matching golden borders, key-art slots that promote events to major moments, where/involved chips wiring each moment to its regions and factions, and an "outside the count" section for history whose unknown age is itself canon; events gain a sortable timelineYearsAgo anchor on their sheet, and a full cross-reference audit verified all 124 meta references and 305 body links resolve
- [x] Added Persistent Damage to the systems shelf as a day-one family: the world keeps its wounds across hours, sessions, and every player, with Structural Integrity (load paths, demolition, cascading collapse) and Lasting Wounds (scars, unhealed injury, missing limbs, prosthetics) as its two halves; wired to repair/upgrade through Building, off-screen persistence through The Living World, shared state through Co-op, and grounded in the island ledger, the Kestrel siege, and the Strike's wound
- [x] Replaced the Timeline/History art slots with a complete original cinematic set for every placed epoch, plus the undated Riftwood Breach, and added a low-contrast black-stone/brass history mural behind the golden spine; added matching original key art to the first six founding Systems cards (Character Progression, Corruption, Combat, Survival, Gathering & Harvest, and Trade & Economy) without changing canon data or the game export contract
- [x] Completed the Systems art library with 25 additional original AAA-style cinematic masters, giving all 31 seeded systems dedicated key art; each master now fills both its library card and dossier hero, removing all 50 remaining image placeholders while preserving the shared art resolver, canon data, and game export contract
- [x] Audited the Timeline and Systems sections end to end: extracted the per-kind sheet schemas into a pure module so stored rows can be validated against the very schemas the sheets enforce, then found and repaired 21 entries whose meta predated fields added later (SYSTEM parent/regionNotes, CHARACTER model, EVENT timelineYearsAgo); fixed a stale revalidation list that never refreshed systems, events, themes, rules, or the timeline after a write; and replaced static art serving with a request-time /codex-art route so key art dropped in after a build actually appears — plus scripts/audit-story-meta.ts and scripts/normalize-story-meta.ts to keep it verifiable
- [x] Full Codex audit pass: found and fixed the silent destruction of in-progress edits (live sync now defers its refresh while a form has unsaved text, so a colleague's save no longer remounts the fields and deletes what you were typing), restored missing titles on unbranded region children (the dossier's fixed art column swallowed the copy when a place had no key art — every place a writer adds is unbranded, so this hit new work only), made region dossiers list every place beneath them at any depth rather than two rungs, and corrected the new-place default so a settlement's next rung is a district rather than a shop; added scripts/audit-codex-surfaces.ts, which walks all 150 codex surfaces and checks every link, every form's action id, and every affordance a page must offer
- [x] Added the Veil Incursion & Cross-World Extraction System to the systems shelf as a four-system family (The Veil parent; Veil Anchors, Veil Expeditions, Veil Incursions as children) plus the Dimensional Echo as a canon ITEM: reality as Shards, tiered Anchors as atlas POIs with region notes on Ignit Island and the Peninsula, PvE crossings through Dead and Corrupted Shards, opt-in 20-minute PvP incursions with tracking pulses / physical extraction / emergency recall / anti-griefing law, and lore wired to rhyme with the Riftbound Legion, the hidden realms, and Meridian's "taken" data without ever answering them; the codex landing page gained a Core System Spotlight block headlining it, with key-art slots throughout
- [x] Added a cohesive four-image AAA-style Veil key-art suite with bright legendary portal scale and unmistakable extraction-shooter staging: a multi-Shard flagship Crossing for the Codex spotlight, a jungle Tier V Anchor megastructure, an artifact-looting PvE expedition, and a three-person combat extraction for Incursions; all four entries resolve dedicated art across spotlight, library, and dossier surfaces without changing canon data or the export contract
- [x] Verified the Veil systems feature and closed its connection gaps: Veil Anchors are now recordable on the places that ARE them (veilAnchorTier I–V on the REGION sheet, validated server-side, filled on all 22 stored places), the marker lives in the shared place label so an Anchor shows on the atlas, its own dossier, and every ancestor's dossier at any depth, and Expeditions/Incursions now declare the dependency on Anchors they cannot ship without
- [x] Added the Soul Forge death system as a three-system family (The Soul Forge parent; Soul Binding and Reclamation as children) and integrated it where it changes existing canon: REGION entries gained a soulForge state so Forges show on the atlas and their dossiers (Kestrel destroyed, Port Arcadia active), Commander Rook owns the binding scene and its "where are you bound?" reactions, the Tino rule gained the law that a Forge can only speak about Echoes bound to it — so the scene raises the question of his survival without ever answering it — and Essence and the harvest-economy theme now state resurrection as the motive that makes the atrocity understandable
- [x] Added three original AAA-style Soul Forge death-system paintings with a deliberately primal Mature 17+ treatment: the resurrection machine is fed beside a butchered magical creature, Commander Rook forces the bloody Kestrel binding ritual through, and Reclamation lands a newly rebuilt adult on the platform amid ruptured Essence, horrified witnesses, and brutal retrofitted machinery; all three entries now resolve dedicated art without changing canon data or the export contract
- [x] Added true death: a RULE stating that a death with no living Forge holding your Echo is permanent and ends the run, the jeopardy window it creates (Kestrel's Forge dies with the island, so from landfall at Port Arcadia until the party binds again every death is final), and the self-starting quest "The Danger of True Death" — a four-card spine picked up in Port Arcadia — plus the law written through The Soul Forge, Soul Binding, Reclamation, and Arcadia's own dossier
- [x] Verified the death system against the rest of the game and fixed four contradictions it had introduced: the binding scene claimed Rook's first words at Kestrel, which the authored prologue gives to "Where's Your Partner?" (re-staged to the TUTORIAL COMPLETE handoff, before the operations table); co-op was gated "Day one" while the prologue board fires CO-OP AVAILABLE at Kestrel (now gated on the prologue arc); "Echo" meant two opposite things across the Soul Forge and the Veil, which would have made every Incursion death a true death; and neither system said what happens when you die in another Shard (it is a normal reclamation — the Soul Echo is untouched, only carried gear is lost, and only crossing unbound is fatal)
- [x] Integrated three lore updates and reconciled them with existing law: Essence is soul-stuff (which is why extraction kills, why infusion corrupts — souls do not share — and why reclamation is paid for in something that was alive), stormglass answers its own open question as nature-drawn essence that costs nobody a soul but is weaker, less pure and needed in far greater volume, and Soul Forges became the strategic object that decides who holds ground, written through outpost/city management, nation management, battle management and the power balance; the three-origin ban was explicitly preserved by making nature-drawn essence a second feedstock for infusion rather than a fourth origin
- [x] Codex prose now renders: **bold**, *italic*, and [[slug]] cross-references become real links to entries and arcs, composed from parsed tokens into React elements with no HTML injection anywhere; unwritten targets render as visible "fill later" todos rather than dead links, dense card grids and list rows show clean text instead of raw markers, and editors still show the source they edit
- [x] The narrative development room: Story Threads (/codex/threads — proposals argued from brainstorming toward approved/rejected with attribution, statuses, categories, stages, filters, and the existing comment/revision law) and Companion Missions (first-class chain records grouped under their companion), both new StoryEntry kinds withheld from the game export; characters wear a COMPANION badge from their sheet; the flag ledger moved intact to /codex/promises; seeded with Travis Martino's The Empty Cribs — Amanda (Am~hors~ormen~da), Tino marked companion-capable without touching his canon, and Amanda's nine-mission arc — every mystery the spec locks kept locked
- [x] The seven phases of corruption, enumerated at last: Clean, Tremor, Veining, Appetite, Sensitivity, Drift, Turning, Completion — each with the tell a scene shows, what is happening underneath, and how it gets hidden. Code-owned in packages/shared so the sheet picker, the character dossier and the rule page cannot drift; projected into the rule's prose by a rerunnable script so the game export carries them too; the character sheet's bare 0-7 number picker replaced with named phases that explain themselves inline
- [x] Corrected the Reclamation master to show a gearless adult woman painfully rebuilt under the Forge's reconstruction field, then replaced the duplicated Characters/Game Systems Codex tile art with a canonical four-character ensemble and a systems-driven frontier operations scene; no canon or export changes
- [x] Resolved Amanda's mythical identity as a Lizzarnix — the lost half-lizard, half-phoenix people who gave magic through willing death and rebirth — and integrated the ending-tier truth through The Empty Cribs, mission eight, Amanda's dossier, the creature library, the three origins, taxonomy, Essence, the harvest economy, Magic, and Soul Forge cosmology; the finale now ends in fire, ash, a scaled rebirth egg, and Tino carrying it, while the kidnappers, hatching, and memory remain protected mysteries; added dedicated AAA Amanda and Lizzarnix key art and migrated the live Codex idempotently
- [x] The bestiary became the races library: creatures gained a `parent` race (the same tree law regions and systems run on), seven races named from the taxonomy rule — Mythical, Beasts, Humans, Supernaturals, plus the Monstrosities/Abominations/Risen umbrellas that were already doing the job — every existing creature filed under one, the Lizzarnix under Mythical, and `/codex/library/creatures` permanently redirecting to `/codex/library/races` so no hand-written link ever dies
- [x] Refined the Lizzarnix visual identity: Amanda keeps her existing face, armor and sunset composition while gaining near-luminous non-emissive golden eyes and one anatomically integrated scaled tail; the race master now shows an equal adult male/female pair as tall upright two-legged humanoids with hands, tails and phoenix wings, and the creature prose/live Codex explicitly carry that anatomy without disturbing the new Mythical race assignment
- [x] Rebuilt the Races navigation around strict parent → child disclosure: the landing page now shows parent races only, parent dossiers reveal their children, Mythical explicitly contains only the exceptionally rare Lizzarnix, Beasts contains Hippogriff, and Humanoid contains Human; migrated the combined Hypogriff Rider record in place so story history survives, added audited/idempotent live data migration, and supplied nine mature AAA category/member key-art assets
- [x] Reorganized the story surfaces into a Stories & Quests room: a hub at `/codex/stories` (canon and threads as two doors, the writers’ room law, and a guided “what kind of story is this?” create form) and a canon workspace at `/codex/stories/canon` with an articy-style navigator — campaign spine, a gold divider, the region tree with each place’s side quests and contracts, companion chains showing planned steps dimmed, incursions, world events, and the timeline. Arcs gained a `category` (mainline / side quest / contract / companion quest / incursion / world event) and a companion, kept `isMainline` in lockstep under a database CHECK, and the export carries both additively. Settled thread material now travels to canon as packets: pushed from a thread’s dossier, counted in sidebar bubbles, woven in from the inbox, and traced back onto the thread — the arc padlock stays the only thing that settles story. Cross-quest connections are derived as ripples on every board and as one web on the canon page, flow cards gained node-kind colors with the freeze still overriding them, and a new `sweep-story-legacy.ts` makes every remaining backlog visible in one command
- [x] Polished the Stories & Quests writer experience after desktop and mobile visual review: the hub now leads with a direct new-story shortcut and a balanced guided form, binding room law folds into a compact reference, empty canon categories gather into one actionable Open Roads panel, the Warden’s prompt suggestions wait inside his panel instead of covering story cards, board briefs collapse so the writing canvas gains meaningful vertical space, and the mobile canon navigator now starts folded instead of pushing the board below its entire tree
- [x] Closed the last one-way edges in the world graph and put the bestiary on the map: a character’s people (`species`), a system’s dependencies and release gate, and every creature’s habitat now read from both ends, with CREATURE and SYSTEM finally getting the per-kind reference checks every other kind already had — a test asserts no entry-naming kind can land unwatched again. Nine of twelve creatures were filed onto Ignit Island, The Ocean, or The Peninsula using only ground their own dossier or a region’s names, each placement carrying the sentence it was read from; the Lizzarnix, Mythical, and Humanoid stay deliberately unplaced with their reasons recorded
- [x] Audited the whole app in both directions and kept the tooling: `audit-app-surfaces.ts` walks all 244 pages as an administrator, resolves every internal link, and traces every one of 812 form fields to the action that receives it (following `Object.fromEntries` schemas and helper delegation); `audit-write-paths.ts` drives every save/edit/delete through the no-JavaScript form path and reads the database back, including the version guards, the malformed-sheet refusal, canon archiving instead of erasure, and the freeze; `audit-story-connections.ts` plants a probe reference in all 34 slug-typed sheet fields plus both arc links and asks the target whether it knows. Fixed a companion quest not counting as a tie to the world (its character read as an orphan), a latent dead link where a completed season linked to a chronicle that had not been written yet, and link nonces that only self-pruned for the member who retried; removed 7 expired nonces after proving nothing can reach them
- [x] Added the clickable campaign-level flow above the individual quest boards, derived from the same ENDING-to-arc continuations the game export reads: The Island Is Already Lost now branches structurally into The Last Days of Kestrel or The Evacuation, both full roads converge on a new Binding in Arcadia mainline board, its storm-beach and military-docks openings play separately before merging at Find the Soul Forge, and binding closes the true-death gap and explicitly begins Act I without erasing either route's survivors, cargo, reputation, or arrival state
- [x] Finished a Story Codex legibility pass: every document and nested writing pane now uses a dark tarnished-gold scrollbar, the canon navigator is modestly wider and wraps full quest/place titles instead of clipping them, and the Region atlas is a responsive region-first hierarchy with full-width region rows, adaptive place cards, and clearly nested destinations instead of three stretched, cramped columns
- [x] Consolidated the faction shelf into a map somebody can hold in their head: thirty-five powers filed as ten majors, twenty-one wings, and four that answer to nobody, on the same `meta.parent` tree law regions, systems, and races already run on — with `power` landing as a hand-set placeholder until strength is counted from territory, cities, wealth, population, and armies. The law rides in canon, not just in the docs: **major does not mean important** — a banner is a geopolitical umbrella, a wing lives inside its sphere and may be far more famous and dangerous than the power above it, and the tree is a political ecosystem rather than a chain of command. One power was invented to make the shape honest — **The Free Peoples Compact**, the marsh clans, desert caravans, mountain holdfasts, island league, and the road camps that signed, agreeing on nothing except that their land is not for sale — and twenty-seven dossiers gained an additive paragraph, each in its own voice, saying what the filing means from where it stands: the Wardens chartered by the Directorate but never employed by it, the Foundry Union organizing industries it cannot strike without stopping Aegis lines, Meridian claiming academic independence until the invoices come due, the Black Tithe insisting that stealing from Stormglass constitutes independence, and the Crimson Choir independent in the one way that matters — four powers each confidently misfile it. `the-faction-map` was redrawn around the law and the tree. Tino settled the canon question the filing forced: the Riftbound Legion is the Ashen Court’s instrument, recorded in the Legion’s own prose. Added a FACTION_QUEST arc category mirroring companion quests end to end — `factionEntryId` on StoryArc, a factions section in the canon navigator where a wing’s quest rolls up to its banner named by the wing, a factions canon-packet destination, dossier wings panel and “quests under this banner” block, and an additive `faction` field on the export
- [x] Finished the faction data behind that map: all thirteen prose-only major/independent powers now have schema-valid starter sheets derived only from their existing dossiers, with unknown leaders, seats, strength, and game tags left explicitly undecided; the idempotent seed never overwrites a writer-authored sheet
- [x] Rebuilt the Factions landing page as a premium political command map: ten cinematic major banners each contain their linked wings, four genuinely independent powers have a separate horizon, counts are accurate, parent creation offers only real major banners, and search still falls back to the complete flat result set on desktop and mobile
- [x] Replaced The Free Peoples Compact's moss placeholders with original AAA-style key art showing its five equal peoples at one field table and a transparent forged five-part emblem; the authored 1280×720 and 512×512 delivery contracts remain intact
- [x] Corrected doubled articles globally at render time without rewriting writer prose: an authored `a`, `an`, or `the` before a Codex link elides only that target's leading “The,” including links nested inside emphasis; the live audit currently checks 69 article-before-link instances and renders zero doubles
- [x] Resolved the dangling captivity reference with a five-card PROPOSED mainline scaffold that records only the confirmed capture-alive floor and places a visible owner gate before the captor, motive, site, or outcome; Amanda is now a CANON character while The Empty Cribs and its companion-mission resolution remain explicitly brainstorming

## 2026-08-20 - Complete one-way Martino Codex synchronization

- [x] Added the strict Bundle v2 contract as a separate full-resource handoff instead of weakening the canon-only v1 game export: all statuses and entry kinds, complete arcs/nodes/edges/entries/links, writer comments, sanitized revision history, and all Codex artwork travel together while auth, tokens, transient presence/courtesy locks, and Warden audit prompts remain private
- [x] Added an atomic publisher with revision-cursor retry, content-addressed SHA-256 artwork blobs, immutable releases, logical `/images/...` release paths, exact byte/hash/MIME/dimension manifests, a single `current.json` activation pointer, five-second change detection, retry without damaging the last good release, and no automatic deletion
- [x] Preserved `/api/story/export` compatibility by deriving `compatibility/canon-v1.json` from the same stable snapshot; live parity verification matched the existing exporter exactly after its timestamp/cursor were normalized (6 canon arcs and 155 canon Bible entries)
- [x] Added a read-only game-server mirror that verifies source content, copies into unique staging, materializes normal image paths, verifies every copy, and changes its local pointer only after a complete release; source/mirror paths must be absolute, separate, and non-nested
- [x] Published and independently reverified the first complete shared-folder release: 7 arcs, 48 nodes, 46 edges, 165 entries, 97 links, 774 revisions, and 209 materialized Codex images (190.77 MB); the second identical publish correctly created no release
- [x] Added focused path-traversal, corruption, idempotent-mirror, and revision-sanitization tests plus WinSW publisher installation and rolling-log configuration; no listener, firewall rule, public route, database address, or real infrastructure path is tracked
- [x] Installed the automatic publisher on the Habitat host, confirmed it remains running with an unchanged-content no-op cycle, and reverified the complete active release through the SMB UNC boundary; local-path and UNC `current.json` hashes match exactly

## 2026-08-21 - Story Codex art fallback sweep

- [x] Diffed the live CANON CHARACTER, CREATURE, FACTION, REGION, and SYSTEM entries against their real resolvers and disk conventions: all 35 factions and all 38 systems already resolved art; the remaining apparent gaps were fourteen finished but unwired assets plus two dossiers too thin to illustrate without inventing canon
- [x] Wrote `Docs/CODEX_ART_STYLE.md` from the existing art library, fixing the shared palette, lighting, material language, framing, Essence/corruption treatment, Mature 17+ tone, and the protected-mystery boundary for future work
- [x] Registered the Arcadian Devil and True Demons on the races shelf, and registered twelve Arcadian regions/POIs after inspecting each image against its dossier; the region masters were normalized from their oversized PNG sources to the resolver's optimized 1600x900 JPEG contract
- [x] With owner approval to settle Abraham Islay Kane's visual identity, created and registered dedicated character key art grounded in the existing Arcadian canon: visibly human, early sixties, military-genteel, oxblood and charcoal rather than a literal devil, with extensive healed facial trauma concentrated on his left side and a blinded milky left eye; The Docks remains on an honest fallback because it still has only its title, no body, and no parent
- [x] Focused art tests pass (6/6), the full web suite passes (333/333), strict typecheck and lint pass, and authenticated development rendering returns 200 with Abraham's exact key-art source and no profile placeholder on both his character-library result and dossier; the active 210-asset Codex handoff release includes the 1672x941 JPEG and verifies all content hashes

## 2026-08-24 - Martino interactive atlas vertical slice

- [x] Locked the architecture, Codex ownership rules, hierarchy, art/tiling pipeline, authoring workflow, security boundaries, phased delivery gates, and definition of done in `Docs/MARTINO_INTERACTIVE_ATLAS_PLAN.md`; the plan now makes the atlas a first-class private Codex bundle resource with a canonical game payload, stable identities, verified mirroring, staged importer generation, last-good retention, and atomic activation on the other computer
- [x] Locked `martino-world-map-approval-v2.png` as the approved geographic baseline and copied it non-destructively into the private versioned map-art library as `martino-world-map-v1.png`; the concept and approval files remain preserved under `Docs/map-concepts`
- [x] Added strict `StoryMap` and `StoryMapPlacement` models, normalized top-left scene coordinates, point/polygon/multipolygon geometry validation, parent/child scene support, Codex entry ownership, optimistic versions, authenticated authorship, and `MAP`/`PLACEMENT` audit revisions through two applied migrations
- [x] Seeded the live Codex idempotently with ten owner-established macro dossiers and one world scene: narrower branching Riverlands; long Peninsula; High Cliffs, Grand Lake, and Floating City; Grand Rift, expanded Red Forest, and luminescent Death Canyon; Desert; Magic-Torn Wasteland; and the deliberately undefined southeast. Twenty-four initial placements cover those regions plus Port Arcadia, Ignit Island, the ocean, and known Ignit POIs; missing city names and faction claims remain unguessed
- [x] Added authenticated `/codex/map` and `/api/codex/maps/[slug]` surfaces with OpenLayers pixel projection, pan/wheel/pinch zoom, selectable biome polygons and POI markers, zoom-gated Ignit detail, filters, search, Codex dossiers, derived quest pickup/step locations, faction/biome/system facts, mobile bottom-dossier behavior, and Codex revision-stream refreshes
- [x] Added the Atlas destination to Codex navigation and a lightweight, member-only Great Hall map card; the full OpenLayers renderer is route-scoped and the approved art is served through a fixed allow-listed USER-gated route that returns 404 anonymously
- [x] Upgraded the trusted machine bundle to v3 with map scenes, placements, normalized geometry, map art metadata, and the versioned map master in the existing content-addressed asset flow; snapshot verification reports one scene, 24 placements, 175 entries, a live revision cursor, and the correct 100000 x 66667 extent. An isolated full publish and integrity verification passed with 211 assets including the 3,330,020-byte map master; the configured publisher was not run because this checkout currently has no `HABITAT_CODEX_SYNC_ROOT`
- [x] Prisma migration/generation, strict shared/web/sync typechecks, web lint, all 333 web tests, all 3 sync tests, production build, repeatable live seed, bundle snapshot read, and anonymous access probes pass (`/codex/map` redirects to sign-in; protected map art returns 404)
- [x] Authenticated Chrome QA covered the world view, protected map art, desktop and 390 x 844 mobile layouts, search, biome and settlement selection, map pan/zoom, layer toggles, quest appearances, Codex dossier navigation, the Great Hall card, page overflow, and browser-console health. QA found and corrected two mobile issues: the layer rail now hides its scrollbar while remaining swipeable, and the detail dossier is a true viewport-fixed bottom sheet; search results now call repeated quest steps “quest markers” rather than overstating the number of quests
- [ ] Native 8K-class deep-zoom tiles, additional region/city/town scenes beyond Starting Island and Port Arcadia, an Unplaced authoring tray, polygon editing, political/route overlays, and explicit Unreal level calibration remain subsequent phases

## 2026-08-24 - Atlas calibration and regional drill-down

- [x] Generated and installed two label-free AAA regional masters from the current Codex: a full Starting Island tactical map with its established civilian, military, industrial, supernatural, faction, and coastal topology; and a seven-district Port Arcadia crescent-city map with the Exclusion Area land gate, enclosed harbor, reefs, jungle edge, military docks, and the outer black-sand Storm Beach/fishing settlement
- [x] Replaced the inaccurate one-image deep zoom with three linked atlas scenes. The macro world now carries only fourteen world-scale overlays and drills into dedicated Starting Island and Port Arcadia scenes, where thirty-six place overlays and ten quest-node overlays use image-pixel calibration converted into the shared normalized coordinate system
- [x] Added the audited `StoryMapNodePlacement` model and applied migration `20260824200000_add_story_atlas_quest_markers`, allowing exact Story Codex arc/node positions without creating false REGION records. The unresolved Port Arcadia Soul Forge remains an honest city-wide search area rather than a fabricated exact point
- [x] Corrected the Starting Island macro marker from an unrelated western ocean settlement onto the actual island immediately southwest of Port Arcadia; added parent breadcrumbs, search-driven focus, direct quest dossiers, child-map buttons, double-click drill-down, per-scene viewport memory, explicit regional zoom ceilings, and full-extent initial framing
- [x] Upgraded the trusted handoff contract to Bundle v4. Isolated publish and verification passed with 3 maps, 36 place placements, 10 quest-node placements, 213 assets, and all 3 protected map masters carried through the existing content-addressed, atomic release flow
- [x] Authenticated Chrome QA passed on desktop and 390 x 844 mobile: all three protected art routes render, the world/Starting Island/Port Arcadia hierarchy navigates, calibrated districts and sites track visible terrain, The Harbour Run and Storm Beach resolve to their intended quest nodes, the Soul Forge remains explicitly unresolved, close zoom retains readable regional detail, the mobile dossier behaves as a bottom sheet, page width does not overflow, and the browser console is clean
- [x] Corrected an OpenLayers extent constraint discovered during visual QA: `showFullExtent` plus a measured initial resolution now displays every scene from edge to edge before the player zooms, instead of cropping the north and south to satisfy the wider desktop viewport
- [x] Final regression is green: strict shared/database/web/sync typechecks, web lint, 335/335 web tests, 3/3 sync tests, all 58 database migrations applied, and a production Next.js build; focused atlas-art tests cover every allow-listed scene plus unknown-version and path-traversal rejection
- [x] Added the World Atlas as a first-class door in the Codex landing page's “Choose what you want to shape” grid, with dedicated original cinematic command-table art, direct access to the interactive map, and a balanced responsive six-card layout; authenticated production QA passed at desktop and 390 × 844 mobile, including exact link navigation, no horizontal overflow, and a clean page console. The image is promotional atmosphere only and is never presented as authoritative geography or live game data

## 2026-08-24 - Atlas 2.0 integrity and contract foundation

- [x] Added browser-safe fixed-point coordinate, bounded geometry, spatial-layer, shared-boundary topology, validation-severity, and first-class world-connection contracts to `packages/shared`; the production OpenLayers renderer and all persistence remain unchanged
- [x] Added a repeatable read-only Atlas integrity audit with human, deterministic JSON, and strict-warning modes; it decodes and hashes protected artwork, inventories maps, places, quest geometry, semantic metadata, legacy connections, and exact V1 polygon relationships without importing or invoking the destructive seed
- [x] Verified the live review baseline from source data: 3 scenes, 37 place entries, 36 place placements, 10 quest placements, 1 unplaced entry (`the-docks`), 25 resolved legacy connection rows, 26 independent polygons, and zero exact shared vertices or boundary segments; Port Arcadia remains unchanged and is correctly reported as 1599 x 984 artwork against 1536 x 1024 declarations requiring recalibration
- [x] Generated deterministic, review-only V1 geometry and connection manifests under `Docs/atlas-migration-manifests`; a second generation was byte-identical, preserving every original geometry/connection payload and stable source fingerprint without creating a runtime source of truth
- [x] Made `Docs/ATLAS_2_CONTRACT.md` authoritative for Atlas 2.0 contracts, migration tooling, severity semantics, known seed risk, absent discovery ownership, and deferred runtime work; persistence, renderer changes, Bundle V4 changes, and editing remain later phases

## 2026-08-24 - Atlas 2.0 additive persistence foundation

- [x] Added a strictly additive Prisma migration for empty shared-topology nodes, boundaries, placement-owned area rings and ordered shared-boundary references, stable world connections, and scene-specific line/multiline paths; all structural deletes are restrictive and no V1 row is read or transformed by the SQL
- [x] Added an internal server-only persistence service with fixed-point/map validation, bounded geometry and metadata validation, complete topology assembly checks, region-only connection endpoint policy, optimistic expected-version writes, serializable topology transactions, explicit safe deletes, and the existing `StoryRevision` stream for every entity class
- [x] Proved the complete 59-migration chain against the disposable local `habitat_atlas_p3_verify_20260824` database, confirmed all six new tables began empty, exercised shared/reversed boundaries, rollback, concurrency, multiple routes and scene paths, then removed the isolated database; the active `habitat` database was not migrated or written
- [x] Preserved `StoryMapPlacement.geometry`, `REGION.meta.connections`, renderer/API/URL/SSE behavior, Port Arcadia calibration, artwork, seed, and Bundle V4; generic analytical-layer persistence and all V1-to-V2 data migration remain deferred

## 2026-08-24 - Atlas 2.0 controlled migration rehearsal

- [x] Added deterministic read-only planning plus guarded rehearsal/verification tooling: all 25 legacy connection rows become distinct first-class candidates with exact manifest locator, fingerprint, original wording/full row, resolved endpoint, classifier rationale, and review state; the 2 ambiguous rows remain `OTHER`/review-required and all 5 reciprocal groups remain unmerged
- [x] Added a deliberately partial manual artwork trace: Grand Lake and the High Cliffs reuse four exact shoreline boundaries in opposite directions, yielding 8 nodes, 8 boundaries, 2 areas, 3 rings, and 12 references; three uncertain outer High Cliffs transitions stay owner-review-required, Starting Island topology is deferred rather than invented, and Port Arcadia remains blocked on recalibration
- [x] Added one deterministic owner-review packet, area inventory, parity report, trace manifest, connection-candidate manifest, and a development-only static V1/V2 comparison page under `Docs/atlas-migration-rehearsal`; these artifacts reference protected artwork unchanged and have no API or live-data access
- [x] Proved rollback, active-database refusal, idempotency, and fresh-run determinism against two disposable local rehearsal databases; both produced logical fingerprint `658d5b685de23ffea8b2d7775215a71e246d2e831291a29213a4b4b41141b682` and were removed, while active `habitat` retained the Prompt 3 migration as pending with zero source writes
- [x] Preserved V1 placement/quest geometry, `REGION.meta.connections`, artwork and allow-list, Port Arcadia declarations, renderer/API/routes/URLs/SSE, seed, player discovery behavior, Bundle V4, lore, statuses, and slugs; no connection paths, adjacency records, live V2 rows, dual-write, or renderer switch were introduced

## 2026-08-24 - Martino World Atlas Master V2 art candidate

- [x] Generated separate 1536 × 1024 clean and labeled world-map candidates from the approved V1 composition, with clearer shared-boundary-ready segmentation, preserved macro geography, Port Arcadia, the Floating City, and owner-confirmed Ignit Island placement
- [x] Saved both candidates outside the active art allow-list and documented their hashes, regions, anchors, soft-boundary decisions, preservation/refinement classification, generation constraints, and owner-review gates under `Docs/atlas-master-v2-candidate`
- [ ] Candidate art remains review-only: V1 artwork, renderer/API/routes, placements, topology, world connections, Codex entries, Bundle V4, and runtime art selection are unchanged pending explicit owner approval

## 2026-08-24 - Martino World Atlas Master V2 production refinement candidate

- [x] Generated one clean, unlabeled 1536 × 1024 production-refinement candidate from the V2 clean composition, preserving the established continent, regions, Grand Lake/Floating City, Port Arcadia, Ignit Island, far southwestern city-island, and southeastern volcanic archipelago
- [x] Added a visible Peninsula-neck closure, retained the `100000 × 66667` 3:2 coordinate contract, and kept labels, POI glyphs, runtime wiring, allow-list entries, placements, topology, connections, Codex records, and Bundle V4 unchanged
- [ ] The production candidate remains review-only: Death Canyon still lacks an unequivocal independently closed nested perimeter, the new Peninsula-neck/boundary stroke remains heavier than the requested premium hairline, coast/internal line separation needs final art polish, and a genuine 8K-class master is still unavailable from the current built-in generation path

## 2026-08-24 - Martino Atlas topology-lock surgical pass

- [x] Completed the requested maximum of two disciplined raster-edit attempts without overwriting or activating the controlling production candidate
- [x] Preserved the lower-drift attempt as `martino-world-map-v2-topology-lock-review-candidate.png`; it consolidates Red Forest into one top-level footprint and provides a visible nested Death Canyon loop while keeping established anchors, including Ignit Island, in place
- [x] Recorded the owner hierarchy decision: Grand Rift and Red Forest are neighboring top-level geographic regions, while Death Canyon is nested inside Grand Rift
- [x] Added a deterministic, contract-valid `100000 × 66667` Death Canyon polygon plus transparent SVG overlay for dynamic Atlas rendering; neither artifact is runtime-active or persisted
- [ ] Topology promotion remains blocked: generated boundary styling is still brighter than the target hairline, Grand Rift/Riverlands junctions require manual approval, and both generative attempts changed unrelated pixels outside the requested edit zone

## 2026-08-24 - Atlas 2.0 canonical vector topology lock

- [x] Froze `martino-world-map-v2-clean-production-candidate.png` byte-for-byte at SHA-256 `427bf4967afa8a96afa2175d5aed261225cf7fbeed17944be527f4616b5713b6`; the later topology-lock raster remains review-only and neither raster was edited or activated
- [x] Replaced the partial rehearsal trace with deterministic `100000 x 66667` shared topology for eight interlocking top-level land regions, Grand Lake, and nested Death Canyon: 19 exact nodes, 26 boundaries, 11 rings, and 43 ordered references, with all nine multi-region junctions resolving to single node IDs
- [x] Locked Red Forest as one contiguous top-level neighbor and Death Canyon as a 23-point child of Grand Rift; machine checks report exact land-partition area, zero unintended crossings, zero orphan nodes, zero unused boundaries, no duplicate editable borders, and valid containment with no Red Forest overlap
- [x] Added deterministic topology-manifest, derived-geometry, transparent-SVG, and interactive HTML review artifacts with raster/V1/V2/node/ID/semantic/nested/label toggles plus hover and URL-hash-persisted selection; public `/codex/map` remains unchanged
- [x] Rehearsed from clean state in two fresh guarded databases, including rollback proof, and obtained identical logical fingerprint `60368a93b625328cbc0beb638eb7b657431d3d64a4d711bab81f217d2810b517`; each run persisted 19 nodes, 26 boundaries, 11 rings, 43 ordered references, 25 unchanged connection candidates, and zero paths before both databases were removed
- [x] Kept active database writes, active migration applications, and seed runs at zero; Ignit Island and Port Arcadia remain world anchors/independent child scenes, and V1 renderer/API/routes/URLs/SSE/artwork/Bundle V4 remain active and untouched

## 2026-08-24 - Atlas 2.0 controlled activation foundation

- [x] Added guarded explicit V2 activation, read-only verification, deterministic V1/V2 parity reporting, exact artifact-hash gates, production/development database identity checks, serializable all-or-nothing writes, stable audited IDs, exact-content idempotency, conflicting-row refusal, intentional rollback proof, and a provenance-verified V2-only cleanup path
- [x] Proved the pending additive migration and canonical activation twice on fresh disposable production-backup clones: 19 nodes, 26 boundaries, 11 rings, 43 references, 25 connections, zero paths, complete 25/25 legacy provenance, zero topology defects, valid Grand Rift/Death Canyon containment, and identical logical fingerprint `401275849b972e4a6945914fd24ad8b62d3529a59b9342da7802319949802176`; both clones were removed
- [x] Added a separate server-selected V2 projection and OpenLayers renderer behind `HABITAT_ATLAS_V2_INTERNAL_ENABLED=true`, authenticated `ADMIN`, and explicit `?atlas=v2`; V1 remains the default and its component, projection, routes, geometry, connections, lore, slugs, child scenes, and Bundle V4 remain intact
- [x] Added invisible region hit geometry, lightweight native hover/selection styling, click/tap-to-fit, hash-persisted selection, dynamic Codex region labels with stored-anchor support and decluttering, zoom-thresholded canonical points/quests, Grand Rift to Death Canyon nested discovery, Grand Lake selection, search, child-scene drill-down, and in-place SSE source refresh
- [x] Authenticated isolated QA passed on desktop and 390 x 844 mobile for clean rest state, hover, persistent selection, click-to-fit, nested Death Canyon, Grand Lake, Floating City, Ignit Island, and child-map navigation; V2 now derives `Ignit Island Tactical Atlas` from the owning canonical entry while preserving the stale V1 map title as compatibility data
- [x] A repository backup completed before any activation rehearsal. The active `habitat` database was verified as the deployed production database, so migration `20260824230000_add_atlas_topology_connections` remains pending and V2 data activation was correctly blocked there; production services continued running and received no Atlas schema/data writes
- [x] Prisma format/validate/generate, database/shared/web/codex-sync strict typechecks, 375/375 web tests, 3/3 Bundle V4 sync tests, web lint, production build, live read-only Atlas audit, isolated activation verification/parity, frozen hashes, and guarded cleanup all pass; detailed evidence is in `Docs/atlas-v2-activation/prompt-7-verification.json`

## 2026-08-24 - Atlas 2.0 persistent development activation

- [x] Took a fresh verified production backup, restored it into the retained loopback-only `habitat_atlas_dev` database, and added an ignored no-secret `.env.local` development opt-in that derives this database from the existing local base URL; deployed `habitat` and its services received no migration or data writes
- [x] Applied only the additive Atlas migration to the development target, activated and independently verified 19 nodes, 26 boundaries, 11 rings, 43 references, and 25 provenance-complete world connections; V1's 25 legacy rows retained fingerprint `1368aac487354551aad60cb7ec18b572db9b9ea9078de680f309eca89f1ad2ef` and V2 logical fingerprint is `401275849b972e4a6945914fd24ad8b62d3529a59b9342da7802319949802176`
- [x] Proved exact-content idempotency, seed refusal before reconciliation, guarded V2-only cleanup, and reactivation on the retained development database; added a read-only `atlas:dev:verify` command and local-target resolver tests to prevent accidental production targeting

## 2026-08-24 - Atlas 2.0 internal authoring environment

- [x] Added a development-only, server-guarded ADMIN Atlas workbench with explicit SELECT/REGIONS/POIS/LABELS/CONNECTIONS modes, local unsaved previews, discard/exit warnings, stale-version messaging, and compact revision history; authoring is refused anywhere except loopback `habitat_atlas_dev`
- [x] Added direct shared-node and boundary-interior editing against canonical topology, complete-map validation, transactional expected-version saves, shared-region warnings, and an atomic boundary split that creates one node/two edges and rewrites every consuming area-ring reference; unsafe boundary merge is explicitly deferred
- [x] Added canonical Codex placement authoring with a live-derived Unplaced Locations tray, draggable point and independent label-anchor previews, zoom/priority properties, and placement-only removal that cannot delete lore
- [x] Added semantic connection create/update/strong-confirm delete, authored/missing filtering, click-and-vertex LineString path editing, validated LineString/MultiLineString persistence, scene-path removal without semantic deletion, and a restrained player route layer hidden by default and absent when there are no paths
- [x] Reused the Atlas persistence transactions, optimistic versions, and existing StoryRevision stream; V1 compatibility, activated-V2 seed refusal, Bundle V4, public routes, production defaults, and the frozen world raster remain unchanged

## 2026-08-24 - Atlas 2.0 internal acceptance and canonical route baseline

- [x] Made `/codex/map` resolve to V2 only for authenticated development administrators with the existing internal flag; explicit `?atlas=v1` remains a working comparison/rollback path and production/non-admin defaults remain V1
- [x] Added scene-aware direct links and browser history for world selection, nested Death Canyon, Ignit Island, and Port Arcadia; Back/Forward and World breadcrumbs restore the expected scene and selection
- [x] Reviewed all 25 semantic connections in one deterministic backlog, persisted nine high-confidence paths (five Ignit roads, two world river corridors, one world sea route, one air route), left fourteen for review, and deferred two non-route transitions
- [x] Kept authored routes hidden by default, added a restrained in-place route toggle, and reveal only selected-context routes when the global route layer is off
- [x] Completed authenticated desktop and 390 x 844 owner-style browser QA across V2/V1 comparison, all top-level regions, Grand Rift/Death Canyon hierarchy, both child scenes, search, route filtering, mobile overflow, all editor modes, and reversible node/POI/label saves; a real Next.js server-action export defect found by the browser pass was fixed and regression-covered
- [x] Preserved the frozen raster, V1 renderer and legacy geometry, Codex lore, URLs, Bundle V4, production configuration, and production database; all Prompt 10 authoring was confined to loopback `habitat_atlas_dev`

## 2026-08-25 - Atlas 2.0 production release controls

- [x] Added an owner-authorized production mode to the existing transactionally guarded activation workflow, requiring exact production identity, release HEAD/build ID, fresh verified backup, frozen raster/artifact hashes, applied migration, and the pre-cutover V1 fingerprint
- [x] Froze the accepted activation payload at 19 nodes, 26 boundaries, 11 rings, 43 references, 25 semantic connections, and exactly nine approved persisted paths with normal audit revisions
- [x] Added read-only production baseline and route verification commands plus an explicit release-file inventory; disposable acceptance screenshots remain preserved outside the executable release commit
- [x] Added separate production staging controls: ADMIN-requested internal V2 can be proven while V1 remains default, production V2 default requires its own flag, and explicit `?atlas=v1` remains the immediate rollback
- [x] Kept Atlas author mode independently guarded to development and prohibited destructive seed reconciliation from the production deployment path

## 2026-08-25 - Atlas 2.0 production cutover

- [x] Created release commit `39a854f073e01301e11d5de5bcceb4af1b44d921`, pushed it to `origin/main`, and deployed validated production build `FBr23Z0qzwskOVtI3bdRL`
- [x] Completed and restore-list-verified a fresh production backup before database mutation; the PostgreSQL dump contains 696 catalog entries and repository/configuration backups are retained on the established backup volume
- [x] Applied only additive migration `20260824230000_add_atlas_topology_connections`, transactionally activated 19 nodes, 26 boundaries, 11 rings, 43 references, 25 provenance-complete connections, and exactly nine approved paths
- [x] Re-verified unchanged V1 fingerprint, 25/25 legacy connection parity, zero topology gaps/overlaps/crossings, valid Death Canyon containment, frozen raster hash, and zero potential parity regressions
- [x] Passed staged authenticated desktop and 390 x 844 mobile QA with V1 kept default first, then enabled V2 as the production default; search, hierarchy, child scenes, routes, browser history, breadcrumbs, and responsive layout all passed
- [x] Kept explicit `?atlas=v1` rollback working, kept production Atlas authoring disabled, confirmed both Habitat services healthy, and observed no introduced client, HTTP 5xx, or database errors
- [x] Recorded the non-secret cutover evidence in `Docs/atlas-v2-production-cutover-2026-08-25.json`; disposable acceptance screenshots remain preserved as untracked local evidence

## 2026-08-25 - Bloomfall Reach canonical rename foundation

- [x] Audited and renamed the retained development StoryEntry from the out-of-world `Unknown Southeast` placeholder to `Bloomfall Reach` / `bloomfall-reach` in place, preserving its record ID, placement, revision lineage, locked ring and boundary ownership, polygon hash, area, bounds, label anchor, and Riverlands/Magic-Torn Wasteland neighbors
- [x] Migrated current seed, projection, parity, audit, authoring, search, label, Codex, and contract references; added a narrow legacy Codex redirect while preserving immutable evidence and stable topology locators as provenance rather than in-world canon
- [x] Added one authoritative naming manifest and a repository-specific continuity/content/art foundation for the next phase, explicitly reserving all main-campaign integration decisions
- [x] Verified V1 compatibility, Atlas V2 label/search/dossier behavior, authoring selectors, topology integrity, route endpoint integrity, Bundle V4 serialization, and zero player-facing former-title results in development
- [x] Kept production data, migrations, configuration, artwork, and Atlas content unchanged; no new world connections, route geometry, mass lore, POIs, creatures, quests, local scene, or art were authored

## 2026-08-25 - Bloomfall Reach canon-lock architecture proposal

- [x] Added one explicitly non-canonical owner-review package covering the pre-disaster identity, multi-agency Essence complex, layered disaster chronology, three-subregion logic, buildable regional systems, taxonomy boundaries, 15 interconnected POIs, seven regional-only characters/entities, ecology, resources, ten local quest/event structures, connection review, local Atlas architecture, deterministic world-patch specification, and 15-shot AAA art brief
- [x] Grounded faction roles in current Codex dossiers: Aegis industrial operation, NDD strategic security, Meridian certification/research, Wardens current hunts, constrained ACA/Army/Stormglass/Verdant interests, and no confirmed Helix culpability
- [x] Kept Blackbloom Exposure separate from Infusion Corruption, kept Aberrant as an orthogonal regional designation rather than a race/synonym, and preserved Abomination/Monstrosity provenance
- [x] Authored no canonical database records, mainline arcs, world connections, paths, local Atlas geometry, art, production data, migrations, or configuration
- [x] Owner approved the complete regional architecture for Prompt 3

## 2026-08-25 - Bloomfall Reach canonical development content

- [x] Expanded the retained `Bloomfall Reach` record in place with Southreach history, the multi-agency Southreach Complex, exact public cause, two-decade chronology, north-to-south regional logic, modern value/danger, and explicitly deferred deeper cause and campaign integration
- [x] Added 3 subregions, all 15 approved POIs, 9 linked concept-status regional systems, 7 regional characters/entities, 8 base creature concepts, 4 taxonomy-preserving Aberrants, 6 new resources plus Essence/Stormglass links, and 11 event dossiers covering the Bloomfall and all 10 regional story concepts
- [x] Added 6 canonical non-mainline regional arcs with complete graphs and a `Nobody Came` ending in every arc; no mainline arc or mainline node link was modified or created
- [x] Added the approved bidirectional Riverlands ROAD and Ocean SEA_ROUTE semantic connections with zero route paths, retained Magic-Torn as adjacency only, and created an owned 3:2 local Atlas foundation with zero art, placements, topology, geometry, or player-facing activation
- [x] Added an idempotent guarded development implementation command and repeatable Bloomfall-specific audit; exact counts, typed metadata, cross-links, taxonomy, story graphs, connections, scene inactivity, zero broken references, and zero orphan major entries pass
- [x] Finalized the 15-shot AAA visual-production brief without generating or activating imagery; production data, migrations, configuration, artwork, and Atlas state remain unchanged

## 2026-08-25 - Bloomfall Reach AAA visual candidate package

- [x] Established one deterministic visual bible from current Martino key art, preserving grounded cyan/storm-blue Essence, rugged near-future industrial materials, Blackbloom's ecological-adaptation identity, and clear separation from Seven-Phase Corruption and Magic-Torn reality distortion
- [x] Generated, reviewed, and normalized all 15 Prompt 4 visual assets: the topology-masked world candidate; regional hero; Shattercore, Southreach exterior/interior, Mutation Belt, and Living Marsh day/night environments; Bellwether, Switchmother, marsh-coordination, resource, Bloomstorm, and expedition studies; plus one local Atlas asset with 3072 x 2048 master and 1536 x 1024 runtime representations
- [x] Revised an ornamental first-pass marsh and an overly oblique first-pass local Atlas, and rejected a Bloomstorm candidate that accidentally implied a Bellwether event connection; retained all three iterations as explicit review evidence
- [x] Built the world candidate from the frozen 1536 x 1024 raster and exact locked Bloomfall topology using raw deterministic compositing; verification records outside-mask changed pixels `0`, outside maximum channel delta `0`, and unchanged controlling SHA-256 `427bf4967afa8a96afa2175d5aed261225cf7fbeed17944be527f4616b5713b6`
- [x] Added an authoritative hash/dimension/status manifest, machine-readable mask, aligned RGBA patch, deterministic composite, verification JSON, side-by-side evidence, private owner-review gallery, normalized prompt record, and qualitative 15-POI visual-placement concept with no coordinates
- [x] Kept all art under the private candidate tree and inactive: no public image registration, database write, migration, production configuration change, Atlas topology change, route geometry, label anchor, Bundle V4 export, or player-visible activation occurred; Prompt 5 geometry and placement remain deferred

## 2026-08-25 - Bloomfall Reach local Atlas development activation

- [x] Registered the owner-approved 1536 x 1024 local Atlas runtime art through the authenticated private map route and activated only the guarded `habitat_atlas_dev` scene as `martino-bloomfall-reach:v1`; production remains unchanged
- [x] Persisted one deterministic fixed-point partition with 3 subregions, 8 topology nodes, 10 boundaries, 3 rings, 12 ordered boundary references, zero gaps/overlaps/holes, 15 canonical POIs, authored label/zoom priorities, and no fabricated spawn points
- [x] Added exactly two high-confidence paths for the existing Riverlands ROAD and Ocean SEA_ROUTE connections; retained the Cairnwood–Glassroot trail and Complex service alignment for review and deferred moving/ecological corridors and Magic-Torn routing
- [x] Connected world drill-down, child-scene breadcrumbs/history, all-scene Atlas search, Codex-to-Atlas links, local V2 projection metadata, and numbered-map Bundle V4 inclusion while retaining explicit V1 rollback and private artwork delivery
- [x] Added a deterministic manifest, development guard, serializable audited activation, exact verification, and disposable-database rehearsal proving first-run apply and second-run no-op idempotence; no production write or commit was made

## 2026-08-25 - Global geographic hierarchy and Peninsula dossier repair

- [x] Paused Bloomfall production release, traced `Inside the Peninsula` from `StoryEntry.meta.parent` through the shared recursive place graph into the dossier, and identified bad canonical containment rather than a query exclusion/rendering defect
- [x] Audited all 55 development geographic/place entries and all 37 production comparison entries; captured immutable before/after matrices under `Docs/geographic-hierarchy`, including the complete 41-entry bad development Peninsula projection and the 23-entry production projection
- [x] Repaired seven existing development records in place: Bloomfall Reach, Desert, Grand Rift, High Cliffs, Magic-Torn Wasteland, Red Forest, and Riverlands are now top-level; Red Forest is normalized from `zone` to `region`; IDs and unrelated metadata remain intact
- [x] Preserved legitimate hierarchy: Port Arcadia remains inside Peninsula with seven districts and five destinations, Death Canyon remains inside Grand Rift, Grand Lake and Floating City remain inside High Cliffs, all Bloomfall subregions/POIs remain attached, and Ignit Island/child-scene/progression structure remains unchanged
- [x] Added repeatable global hierarchy, live dossier-projection, strict all-or-none repair, parent-integrity, cycle, regression, and idempotency checks; the second repair run returned `ALREADY_APPLIED` with zero mutations
- [x] Proved all Atlas maps, placements, topology, connections, paths, and geometry byte-logically unchanged inside the repair transaction; world topology remains 19/26/11/43 and Bloomfall remains 8/10/3/12 with 15 POIs and two paths
- [x] Passed 403 web tests, strict web/shared/database/Codex Sync typechecks, Prisma validation, web lint, production build, Atlas development/authoring/routes/V2/parity checks, Bloomfall audits, dossier audit, 3 Codex Sync tests, and isolated Bundle V4 publish/verification with 218 hashed assets
- [x] Production was queried read-only and remains affected by the six pre-Bloomfall hierarchy defects; production writes, migrations, configuration changes, Atlas changes, Codex changes, and commits for this repair remain zero pending a revised controlled release prompt

## 2026-08-25 - Bloomfall visual V2 owner-review package

- [x] Completed a native-pixel forensic audit of the V1 world raster, Bloomfall patch, local Atlas master/runtime, and all 13 cinematic/concept assets; retained all V1 files separately as 15 `V1_SUPERSEDED_CANDIDATE` records
- [x] Locked `WORLD_ATLAS_FULL_VISUAL_REMASTER_REQUIRED` because the repeated boundary/filament/fake-microdetail defect affected the full world raster rather than Bloomfall's 9.79% mask alone
- [x] Generated 15 clean V2 candidates at true native output resolution: 1536 x 1024 world/local Atlas rasters and 1672 x 941 scene/concept rasters; no simple upscales or fake 8K claims
- [x] Replaced two native-pixel blockers before selection: the world Atlas advanced to iteration 3 to remove reticulated microdetail and restore topology/anchor alignment, and Bellwether advanced to iteration 3 to pass limb, joint, hoof, and antler anatomy QA
- [x] Verified all selected assets at or above 8/10 in all ten visual categories; preserved four `V2_REVISE` and two `V2_REJECTED` iterations with explicit reasons
- [x] Added 15 OLD/NEW comparisons, 20 lossless 100%-pixel crops, world topology overlay, local three-polygon/15-POI/two-route overlay, contact sheet, manifest, normalized prompt record, V2 Visual Bible with prohibited-drift rules, and private owner-review gallery
- [x] Kept V2 wholly inactive and private: production writes, migrations, configuration changes, art activation, Atlas changes, Codex changes, StoryEntry changes, topology changes, POI/route changes, campaign changes, and Prompt 6 execution remain zero
- [ ] Owner visual review remains pending; production release remains paused and no release prompt may be regenerated until owner approval identifies the final V2 hashes

## 2026-08-25 - Bloomfall V3 hard visual reset owner-review package

- [x] Re-read the canonical Bloomfall naming authority, regional architecture, implemented development Codex entries, local placement manifest, world topology, and world-anchor support record; previous Bloomfall visual prompts and candidates were excluded as style/content references
- [x] Applied only the eight authorized world-map anchor and island-identity corrections against the V2 geography anchor: restored the Floating City, offshore island groups, major desert city, and shielded Magic-Torn city; filled Death Canyon with confined purple/green death gas; enlarged Port Arcadia into a crescent major harbor; and reinforced volcanic and tropical island identity
- [x] Rebuilt the other 14 visual subjects from canon: 13 fresh text-only cinematic/concept generations and one fresh local Atlas generated from the clean canonical placement guide
- [x] Increased the story weight through state-scale industrial failure, contaminated air/water/soil/materials, severe host-specific mutation, mature environmental consequence, meaningful body horror, human cost, and visibly functional marsh absorption
- [x] Revised the world once for excessive island density, superseded the original four-correction selection when the Ultra brief added four anchors, and revised the local Atlas twice for missing ocean and then misaligned Drowned Intake support; the selected maps pass locked world topology/anchors and all three local polygons, 15 POIs, and two routes without moving canonical geometry
- [x] Built 15 V2-versus-V3/reset comparisons, 37 native-pixel crops, world/local alignment overlays, contact sheet, manifest, canon-direction document, final prompt record, owner report, and responsive private review gallery
- [x] Verified 15 approved V3/reset candidates, four retained revise iterations, 55 evidence files, honest native resolutions, recorded SHA-256 values, inactive runtime copies, and a minimum internal QA score of 8.8
- [x] Preserved zero StoryEntry, database, topology, POI-coordinate, route, campaign, application-logic, production-write, migration, configuration, Atlas, Codex, and production-art-activation changes; Prompt 6 remains unrun
- [x] Owner approved the 15 V3 hard-reset candidates for release engineering; V1/V2 history remains preserved, and production release stays paused behind the Prompt 6B activation gates

## 2026-08-25 - Bloomfall V3 repository and release engineering

- [x] Selectively checkpointed the validated Bloomfall rename/content, geographic hierarchy, local Atlas, tests, manifests, and authoritative docs without staging rejected visual candidates or the local review/evidence tree
- [x] Copied only the 15 owner-approved V3 rasters into stable private production destinations, registered two Atlas V3 keys and 13 canonical Codex bindings, and added byte-level SHA-256/dimension regression checks with V1/V2 selection fixed at zero
- [x] Preserved separate development and production publication behavior: development can review V3, while production requires exact database-backed art markers and two explicit StoryMap V3 selections
- [x] Refactored the proven development mutations into shared deterministic apply functions while retaining every `habitat_atlas_dev` wrapper guard
- [x] Added a separate production/rehearsal entrypoint with explicit target, environment, database, owner-token, HEAD, build-ID, fresh verified backup, baseline fingerprint, exact-count, hierarchy, and V3 hash gates plus zero-write dry-run support
- [x] Added negative tests for development/wrong targets, missing authorization, wrong HEAD/build/backup, placeholder and hierarchy drift, mismatched hashes, V1/V2 selection, and partial/conflicting activation
- [x] Exercised zero-write dry-run, clean apply, and zero-mutation second invocation on a disposable production clone; repeated the clean apply on a second independent clone and obtained the same exact logical fingerprint and counts
- [x] Browser-rendered all 15 registered V3 assets at desktop and mobile viewports with exact native dimensions and zero broken images; authenticated application routes remain covered by protected-route and resolver tests without weakening sign-in
- [x] Passed 415 web tests, three Codex Sync tests, strict web/shared/database/Codex Sync typechecks, Prisma validation, web lint, all Bloomfall/geography/Atlas/V2/parity/Bundle V4 verifiers, production read-only hierarchy comparison, final diff checks, and the normal-workflow push
- [ ] Production cutover remains reserved for Prompt 6B; no production database, configuration, Codex, Atlas, or art publication change is authorized here

## 2026-08-26 - Codex place-thumbnail artwork repair

- [x] Replaced the Regions directory and contained-place card dependency on full region branding with one place-art resolver that checks the approved Bloomfall V3 binding first, then existing public region artwork
- [x] Preserved child-place metadata through the shared dossier projection so production V3 publication markers remain enforced rather than bypassed
- [x] Registered existing artwork for Death Canyon, Grand Lake, Floating City, and The Docks independently of whether each place has a settled accent/brand package
- [x] Confirmed the six observed production placeholders now resolve to real registered images in development, verified every file at desktop and mobile viewport sizes, and passed 418 web tests, strict typecheck, lint, and diff checks
- [x] Production writes, configuration changes, Atlas changes, Codex changes, art activation, deployment, and restart remain zero

## 2026-08-26 - Bloomfall V3 production cutover

- [x] Verified the rehearsed release source rather than trusting it: HEAD, origin/main, clean worktree, and a release build proven to postdate the last source commit
- [x] Found HabitatWeb serving a build whose chunks had been overwritten underneath it, deployed the release build first per the build-identity and publication-boundary contract, and cleared a pre-existing `/chronicle` 500 in the process
- [x] Took and independently restore-list verified a dedicated fresh production dump rather than reusing the nightly or rehearsal dumps
- [x] Captured the read-only production baseline at fingerprint `98fc7466...ebe27`, matching rehearsal exactly, then passed a zero-write dry run
- [x] Activated in the locked order and converged on fingerprint `c3fd0ff0...c7a40` with 114 mutations, 1227 revisions, 238 entries, four maps, and 27/36/14/55 topology - byte-identical to two independent rehearsal clones
- [x] Confirmed world topology unchanged at 19/26/11 per map, zero hierarchy defects, a 13-entry Peninsula with no world-region leakage, and zero mainline campaign modifications
- [x] Published exactly 15 owner-locked V3 selections with V1/V2 at zero, verified production art resolution and SHA-256 byte-for-byte, and inspected the served world and local rasters directly
- [x] Re-ran the activator for a zero-mutation `ALREADY_APPLIED`, observed zero new client/5xx/database/asset errors, and left all four rollback levels available and unused
- [ ] Authenticated desktop and mobile interaction QA (selection, search, breadcrumbs, POI/route controls) remains an owner-side confirmation step; every such surface is sign-in gated

## 2026-08-26 - Canonical title article normalization

- [x] Deep-dive audited every "The" across 238 production entries, 810 wiki links, and ~55 slug-referencing code files; froze slugs as immutable identifiers and scoped the fix to display titles only
- [x] Normalized 50 titles (37 article drift, 11 geographic labels, 2 casing/spelling) through a frozen manifest and a guarded, serializable, revision-audited, idempotent tool with dev and production modes
- [x] Kept authored articles (creatures, events, rules, systems, missions, six the- factions) and recorded the retained set in code so the decision is auditable
- [x] Aligned the hierarchy-repair manifest, atlas seeds, shared Bloomfall canon, and test fixtures in lockstep; left frozen atlas migration artifacts untouched
- [x] Applied to development and production behind fresh verified backups; both report ALREADY_APPLIED / 0 mutations on rerun, hierarchy audits show zero defects, and the Bloomfall V3 activation fingerprint is byte-identical before and after
- [ ] HabitatWeb restart onto build Cb-qCH9ihKFBPUCvZWldT pending

## 2026-08-26 - Bloomfall regional simulation system canon

- [x] Re-read the live production Codex read-only across all 28 requested records, including the existing Systems hierarchy, global Environment/Weather/Magic/Harvest/Damage dependencies, three Bloomfall subregions, Southreach, the Bloomfall, and four named Aberrants; all requested records were present and production writes were zero
- [x] Locked the Bloomfall-only causal network as Reactor -> Essence -> Environment -> Life -> Player Interference -> Consequences, with Living Marsh absorption as the stabilizing feedback and no unexplained random source terms
- [x] Defined an event-driven 18-24-cell ownership model, internal 0-100 saturation with four readable bands, explicit legal sources/sinks, subregion tendencies, the seven-state Reactor Cycle machine, and five-stage Bloomstorm progression
- [x] Defined two-axis Adaptive Mutation eligibility/designation, optional functional states, bounded environmental/combat inputs, propagation and persistence rules, promoted-survivor caps, named Aberrant mobility/intel/life-state architecture, and per-tier Codex image requirements without assigning current species
- [x] Defined harvesting consequence classes, local pressure/sink recovery, ten cross-system gameplay scenarios, MVP/Phase 2/Aspirational boundaries, world-authoritative save/network state, optional Atlas overlays, and Permanent/Conditional/Dynamic/Deferred route classes
- [x] Specified the six Systems-area page plan, typed future content metadata, exact Prompt B/Prompt C responsibilities, future Unreal integration needs, six AAA system visual briefs, and same-species mutation progression standards in `Docs/BLOOMFALL_REGIONAL_SIMULATION_ARCHITECTURE.md`
- [x] Kept production data, migrations, configuration, Codex records, Atlas state, runtime code, creature assignments, and image generation unchanged

## 2026-08-26 - Bloomfall creature Codex and Adaptive Mutation classification

- [x] Audited the twelve live Bloomfall creature records plus Maintenance Unit M-17, their Beasts/Human/Monstrosities taxonomy parents, six ordinary Human characters, and seven living ecological Region/Item surfaces without misfiling ecosystems or resources as creatures
- [x] Classified all thirteen target records: four `NONE`, one `MINOR_ADAPTIVE`, two `FUNCTIONAL_ADAPTIVE`, two `ADVANCED_ADAPTIVE`, and four `EXCEPTIONAL_ABERRANT`; kept Blackbloom exposure, Adaptive Mutation, Aberrant designation, Monstrosity provenance, and Seven-Phase Corruption distinct
- [x] Authored finite species state paths for Hart, Rootback, Mirejaw, Sump Eel, and Latchhound; bounded combat families; reactor/environment transfer rules; Bloomstorm behavior; saturation tolerance; ecology; harvesting consequence; visual continuity; and promotion eligibility limited to Hart, Mirejaw, and Latchhound
- [x] Preserved Bellwether, Switchmother, Old Drowner, and Last Shift as unique named histories rather than generic ladders; preserved Mender as corrupted maintenance integration and Bloommarked Remnant as a case-specific Human classification
- [x] Added a typed development source manifest, deterministic prose renderer, strict tests, guarded preview/apply command, serializable revision audit trail, and independent exact-content audit; enhanced thirteen records in loopback `habitat_atlas_dev` and corrected one canon-name typo through the same audited path
- [x] Planned 27 new images across P0/P1/P2/P3 with exact continuity requirements and reuse of the approved Bellwether and Switchmother V3 heroes; generated and activated no images
- [x] Documented current Codex UI/schema limits, future shared-type and migration needs, the complete 23-part Prompt B report, owner decisions, and a gated P0-only Prompt C recommendation in `Docs/BLOOMFALL_CREATURE_MUTATION_CLASSIFICATION.md`
- [x] Independent audit passes with zero broken references, zero schema/runtime changes, and zero production writes

## 2026-08-26 - Bloomfall Adaptive Mutation P0 visual proof

- [x] Generated the exact twelve Prompt B P0 finals: five Blackbloom Hart images, five Latchhound images, and two Last Shift continuity images; retained four revision attempts and generated no P1/P2/P3 or bonus-creature art
- [x] Locked a 20-record typed visual manifest covering twelve approved candidates, four revisions, and four unchanged V3 context/comparison references with dimensions, SHA-256, iteration, binding, continuity, alt text, and eight-category QA scores
- [x] Passed anatomy and state continuity for Hart and Latchhound; preserved the Last Shift's three worker identities, PPE, tools, bay, functional industrial logic, and unresolved consciousness across before/current evidence
- [x] Added a protected DEVELOPMENT-only owner gallery and dossier panels for Hart, Latchhound, Last Shift, and the explicit NONE example Glasswing Kite; production resolvers and presentation remain closed
- [x] Captured three desktop contact sheets and a 390 × 844 mobile evidence frame with zero document overflow, loaded native images, and contained horizontal state navigation
- [x] Passed the 20-file P0 audit, 425 web tests, strict typecheck, creature/regional audits, lint, production build, read-only 13-record production fingerprint comparison, and final diff checks
- [ ] Owner approval of the twelve P0 candidates remains pending; Prompt C2 proceeded as an isolated development-only package without reopening them

## 2026-08-26 - Bloomfall Adaptive Mutation P1/P2 visual package

- [x] Reconciled Prompt B's 27-image plan to twelve unchanged P0 finals, fourteen required P1/P2 finals, and one optional P3 Bloommarked Remnant image that remains explicitly deferred
- [x] Generated fourteen selected P1/P2 visuals across Rootback Grazer, Mirejaw, Sump Eel, Glasswing Kite, Spore Lantern Colony, Switchmother, Old Drowner, and Mender; rejected one first-pass humanoid Mender and selected a nonhumanoid industrial crawler revision
- [x] Preserved fixed-form `NONE` treatment for Glasswing, Lantern Colony, Mender, and Bloommarked Remnant; preserved Switchmother, Old Drowner, Bellwether, and Last Shift as exceptional history/continuity cases rather than generic mutation ladders
- [x] Added a 17-record typed manifest covering fourteen selected candidates, two locked V3 hero reuses, and one P0 Hart lineage reuse with exact dimensions, SHA-256, generation iteration, development binding, mature-tone note, and eight-category QA scores; recorded the rejected attempt as a count without staging rejected art
- [x] Extended the existing DEVELOPMENT-only dossier panel and protected owner-review flow without runtime mutation logic, production art activation, production UI activation, Codex data writes, Atlas changes, or migrations
- [x] Captured Rootback, Mirejaw, Sump Eel, Old Drowner, and Switchmother contact sheets plus a 390 × 844 mobile evidence frame; browser QA found zero broken images and zero document overflow
- [x] P1/P2 audit passes at 14/14 selected with critical minimums at or above 9.4, P0 remains 12/12, promotion eligibility remains Hart/Mirejaw/Latchhound only, and the combined required generated package is 26 visuals
- [ ] Owner approval of the fourteen P1/P2 candidates remains the visual gate; optional P3 art remains deferred

## 2026-08-26 - Bloomfall system-aware route authoring

- [x] Re-read the regional simulation architecture, creature classification, current development Codex package, local/world route manifests, two persisted paths, and locked V3 world/local Atlas art before making route decisions
- [x] Classified twelve candidates as one Permanent, three Conditional, five Dynamic, and three Deferred; kept Magic-Torn adjacency route-less and both world-scene continuations deferred for lack of exact V3 line evidence
- [x] Preserved the Riverlands/Ashline and Drowned Intake/Ocean geometries exactly; authored one nine-vertex Cairnwood/Glassroot trail and one nine-vertex Reserve Vault Twelve/Southreach/Crown Break service bed in guarded `habitat_atlas_dev`
- [x] Avoided duplicating the existing Ashline-Southreach and Redline segments, used `OTHER` for mixed service/rail infrastructure, and increased local stable paths from two to four with deterministic IDs, bounded metadata, optimistic version checks, serializable writes, and StoryRevision history
- [x] Kept Walking Orchard/Reedless, Long Graze, Heartfen, and secondary marsh channels runtime-owned and unpersisted; defined OPEN/DANGEROUS/CLOSED authority separately from KNOWN_OPEN/KNOWN_CLOSED/HAZARDOUS/UNVERIFIED/LOST player knowledge without implementing runtime state
- [x] Added the authoritative route-status manifest, bounded five-system travel matrix, shared travel vocabulary, independent development audit, deterministic author/plan tooling, and a development-only review overlay
- [x] Browser-reviewed the V3 overlay at 1440 x 1000 and 390 x 844 with all imagery/routes present and zero horizontal overflow; full tests, audits, typecheck, lint, build, production fingerprint comparison, and final diff checks are recorded in `Docs/BLOOMFALL_SYSTEM_AWARE_ROUTES_REPORT.md`
- [x] Production writes, migrations, Atlas changes, and Codex changes remain zero; runtime route state, timers, simulation, Aberrant blocking, and replication remain unimplemented
- [ ] Owner review of the two new stable base alignments and the full route classification package remains pending

## 2026-08-28 - Bloomfall Reach character portrait publication

- [x] Remade Tomas Vey as an older, visibly alcohol-worn Southreach survivor while preserving his burn history, obsolete engineering kit, workshop setting, and mature photorealistic character direction
- [x] Added the approved Mara Quill, Keira Ansel, Nalia Reed, Major Selene Ward, Jaro Fen, and Tomas Vey 4:5 portraits to the shared character key-art resolver for their directory cards and individual Codex dossiers
- [x] Added resolver regression coverage for all six exact character slugs and static asset paths
- [x] Passed the focused resolver tests, strict web typecheck, web lint, production build, diff check, and HabitatWeb restart; authenticated live desktop and 390 × 844 mobile QA confirmed all six 3072 × 3840 portraits, zero horizontal overflow on Tomas's dossier, and zero browser console errors

## 2026-08-28 - Bloomfall character and Human-lineage art discoverability

- [x] Reused the production Bloomfall V4 art resolver on directory cards so Maintenance Unit M-17 “Mender” wears its approved 1639 × 2048 plate on the Characters page instead of the generic placeholder
- [x] Made nested creature parents render their direct children, exposing Bloommarked Remnant and The Last Shift with approved artwork beneath the Human dossier while preserving their Human-origin CREATURE taxonomy
- [x] Locked explicit hero-resolution tests for Mender, Bloommarked Remnant, and The Last Shift and corrected stale art-package documentation that still described the two Human-derived plates as missing
- [x] Passed five focused art/resolver tests, strict web typecheck, web lint, production build, HabitatWeb restart, and authenticated live desktop/mobile QA; all three served plates report their locked native dimensions, both navigation links are present, mobile has zero horizontal overflow, and browser errors are zero

## 2026-08-31 - Eight Trees trainer portrait run

- [x] Generated the fourteen depictable standing trainer subjects as distinct mature cinematic portraits with species/state locks treated as load-bearing; the prohibited Crossroads bargain and unwritten hidden Concordance elder were not depicted
- [x] Added all fourteen selected finals to the private convention-path character-art shelf as 1672 x 941 RGB24 PNGs; normalized two one-pixel generator deviations without changing image content and retained the final prompt, hash, and QA ledger in `Docs/SOL56_TRAINER_PORTRAIT_LEDGER.md`
- [x] Inspected every full-resolution final and simulated both the destructive 104 x 174 directory-card center crop and responsive mobile dossier crop; all defining faces, objects, actions, and non-human anatomy remain readable
- [x] Verified all fourteen slugs resolve through authenticated `/codex-art/characters/...` URLs and passed the focused Codex art privacy/key-art tests with 6 passed and 0 failed
- [x] Preserved the publication boundary: NAG is the only subject with an existing canonical character record; the other thirteen images remain dormant assets pending authored dossiers, with zero StoryEntry, database, taxonomy, credential, infrastructure, or production-state changes
- [ ] Owner art-direction review and the thirteen missing dossier writes remain future gates; dormant assets are not represented as live Codex entries

## 2026-08-31 - SEQ-000 Codex enlistment handoff

- [x] Matched the named `20260831T112820920Z-4ce7b0474f87` release against the loopback live `habitat` database before writing: Steve was unchanged at CANON v9, Enlistment was unchanged at CANON v1, and Wendy did not yet exist
- [x] Created `wendy` as a PROPOSED v1 CHARACTER with the four established enlistment questions, queue-driven voice, exactly one earned non-contempt beat, Materiel background, non-magical phase-zero state, Stormglass employment, and unresolved scalar facts left null with an explicit `TBD — ask Tino` owner question
- [x] Revised `steve` additively to CANON v10: he used Wendy's desk, shipped to Ignit Island beside the player, and is grieved at Forward Camp Kestrel by Tino; his death, wordless stealth lesson, and original eulogy remain unchanged
- [x] Revised `enlistment` to PROPOSED v2 while retaining the complete v1 prose as the prior canonical baseline; added pre-form grooming/uniform/appearance intake, Wendy's desk beat, the terminal injection, and the first-person mid-gauntlet cinematic handoff without inventing a missing cinematic slug
- [x] Preserved all seven owner decisions exactly once on their responsible records and explicitly exposed the inherited desk-location conflict instead of erasing the v1 unlock-stage metadata; Commander Rook and the protected out-of-scope character remained outside the authoring query and mutation paths
- [x] Applied the three-row change in one Serializable, optimistic-version-guarded transaction with four Tino-attributed revisions, a closed introduced-link allow-list, exact post-commit state and revision-provenance checks, and an idempotent second preview reporting zero changes
- [x] Captured and byte-verified the target-only preimage at `N:\The Habitat\backups\codex-preimages\seq-000-2026-08-31T17-02-05-026Z.json` (25,202 bytes; SHA-256 `e847a3616b9a3ec2d7ec6a5543785067d92158420c624407001b690585e8fb5c`); no broad database dump was taken
- [x] The guarded authoring script, focused ESLint, and full workspace strict TypeScript check pass
- [ ] The display spelling “hypogriff” versus canonical `hippogriff` slug/link remains separately flagged; this handoff made no spelling change

## 2026-08-31 - SEQ-000 owner rulings and Wendy portrait

- [x] Created `stormglass-recruitment-camp` as a CANON v1 Red Forest site with Wendy’s table at center, the wardrobe pod to the right, separate disposable two-person deployment pods to the left, no authored Atlas point, and no Soul Forge
- [x] Promoted `wendy` to CANON v2: she works before the island at the Red Forest camp, survives because she is not present for the Strike, returns later in the region, uses she/her, and carries an explicit casting/generation reference rather than an in-world ethnicity
- [x] Revised `steve` to CANON v11 as Wendy’s Blue Spiral guard and two-person pod escort; his prior leg and face injuries were real but completely grafted and healed, his exact background remains unknown, and his rooftop death, tutorial function, and Tino eulogy remain intact
- [x] Revised `enlistment` to CANON v3 and authored CANON scene `the-island-is-already-lost/seq-000` v1: wardrobe choices, visible service file, name/home/history/background/class/origin, Wendy’s “Brains Test” attribute screen, signature, Steve’s injection and final joke, and direct cinematic handoff are now one explicit sequence
- [x] Established the class allocation law without inventing the missing table: class determines the base numeric pool and placement; the player adds two flexible points and may move at most one class-allotted point; species ceilings remain hard
- [x] Separated background history from the eight class choices in `character-classes` CANON v5, established the known growth directions, and left exact base totals, starting skills, and cybernetics as explicit owner questions
- [x] Revised `transportation` CANON v3 and `stormglass-cartel` CANON v9 for the unreliable deployment pods and Steve’s Blue Spiral membership without claiming the whole crew owns the recruitment line
- [x] Inserted `seq-000 -> live-from-the-island` as the sole opening route and verified the mainline arc still has exactly one root; linked the scene to twelve exact Codex entries
- [x] Normalized every current player-facing Codex and story occurrence to “Hypogriff,” retained the immutable technical `hippogriff` slug/link, and synchronized the relevant seed and reauthor sources so the old display spelling cannot return on reseed
- [x] Applied the live package in one Serializable, optimistic-version-guarded transaction with exact fingerprints, active-lock checks, mixed-state refusal, audit revisions, and an idempotent zero-write second preview; an initial metadata-null attempt rolled back fully before the successful retry
- [x] Captured and byte-verified the successful target-only preimage at `N:\The Habitat\backups\codex-preimages\seq-000-owner-rulings-2026-08-31T19-58-16-835Z.json` (192,020 bytes; SHA-256 `e6add37e61981b54d5f11283041da7f3824912bea10be3694de84f3112b37b66`)
- [x] Generated, full-resolution reviewed, center-crop tested, and published Wendy’s 1672 × 941 RGB24 portrait at `apps/web/private/codex-art/characters/wendy.png` (SHA-256 `3f9d8e11099339ba4e16475e7e2b46865bcf90af36efc476c33d93bd54d77f7d`); the private convention-path resolver serves it without a public asset or restart
- [x] Passed 31 focused art/race/talent tests, strict web TypeScript, focused ESLint, three seed JSON parses, diff checks, live revision/link/root verification, and the final guarded no-op preview
- [ ] Exact Eight Trees starting allotments, starting skills/cybernetics, dialogue variants, Blue Spiral organization, pod engineering, camp Atlas placement/fate, and Wendy’s later Red Forest scene remain explicit owner questions

## 2026-08-31 - Nine Trades art run

- [x] Generated all nine no-people profession plates and all twenty-seven named regional seat-keeper portraits as 1672 x 941 RGB24 PNGs; all nine reserved unnamed seats remained deliberately undepicted
- [x] Preserved every load-bearing kind and identity lock, including the nonhumanoid Tally, figureless Ledger of Brine, ordinary Heron Speaker, dual-station Ansel organism, fully human Chartered keepers, non-elf Returnee, understated Risen tradesman, and the specified mixed human roster
- [x] Checked Mara Quill against her live CANON v7 CHARACTER dossier before replacing her convention-path portrait; the other twenty-six keeper images remain dormant visual proposals pending authored dossiers
- [x] Inspected every full-resolution final and rendered both 564 x 941 and 1122 x 941 center crops; verified exact dimensions, RGB24 encoding, selected-file SHA-256 hashes, no readable text, and the complete filename set in Docs/SOL56_TRADE_ART_LEDGER.md
- [x] Verified all nine trade plates and all twenty-seven keeper portraits resolve through the existing authenticated private convention paths; focused profession, character-art, and privacy tests passed 23 of 23
- [x] Preserved the publication boundary: trade plates appear on the next authenticated professions-page reload, while no StoryEntry, database, taxonomy, route, application-code, credential, infrastructure, or production-state change was made
- [ ] Owner art-direction review and the twenty-six missing keeper dossiers remain future gates; dormant portraits are not represented as live Codex entries

## 2026-08-31 - Draw Nine legendary site art

- [x] Checked the live CANON v3 `draw-nine` site before generation and preserved its exact Peninsula parentage, abandoned Aegis draw, unsealed adit, flooded hard-rock workings, haul-road approach, Warden recovery marker, and unresolved surface-ground effects
- [x] Generated and selected a 1672 x 941 RGB24 cinematic PNG centered on the unsealed adit, ruined loading gantry, wet rails, jungle reclamation, two grey recovery stakes, subtle road stain, ordinary bats, and a low flooded-Essence reflection; the Hollow Wing remains implied rather than revealed
- [x] Removed an initial upright cyan shape that could read as an unsupported portal or Veil Anchor, leaving only the low waterline shimmer and no people, bodies, gore, readable text, numeral, logo, insignia, explicit creature anatomy, Soul Forge, or altered-ground claim
- [x] Registered Draw Nine as standalone region key art without inventing an accent or full branding identity, and added resolver coverage for the dossier and place-thumbnail surfaces
- [x] Reviewed the full final plus 564 x 941 and 1122 x 941 center crops; final SHA-256 is `4ba717c4d6708d129c040b8c1a5243e84484a9e2cf55cc18c7b42852c16f3b1a`
- [x] Passed the 6/6 read-only release audit and production build, switched HabitatWeb from `.next-20260831-142014` to healthy release `.next-20260831-201524`, and published the image to the production dossier and region-directory surfaces

## 2026-08-31 - World's Missing Pictures art run

- [x] Filled all 56 audited missing Codex-art slots: 2 creatures, 11 events, 11 flags, 6 items, 18 regions, and 8 systems; the coverage audit moved from exactly 56 empty slots to 0
- [x] Produced or live-authority-carried every final as a 1672 x 941 RGB24 sRGB PNG; an independent 56-file manifest pass recomputed all SHA-256 hashes and reported zero dimension, channel, depth, alpha, or format failures
- [x] Read each live dossier before its plate, preserved canonical NAG and SEQ-000 recruitment-camp continuity, reviewed every full frame and exact 564 x 941 center crop, and kept all five RADIANT plates at full earned brightness
- [x] Added convention-path region discovery so new region plates resolve without requiring an invented branding/accent registration; focused Codex art, dossier, privacy, derivative, and region tests pass 22 of 22
- [x] Marked the retired Bloomfall adaptive P0 and P1/P2 review packages, reports, package readmes, index entry, and every displayed candidate as SUPERSEDED / UNAPPROVED HISTORICAL evidence; only current live-resolved Bloomfall art is authoritative
- [x] Preserved scope: no StoryEntry, database, taxonomy, credential, infrastructure, service, or production-state mutation was made

## 2026-09-01 - SOL 5.6 Riverlands art run

- [x] Reconciled the live Codex-art audit against the issued brief before production: the audit required exactly 80 plates, the brief contained 79 asset blocks, and the omitted CANON `velvet-reach` slot was recovered from its live dossier
- [x] Generated and installed the exact 49 REGION, 7 SYSTEM, 15 CREATURE, 8 CHARACTER, and 1 THREAD allowlist in the required order, publishing `the-fuse-at-heartland` last; no previously delivered plate was replaced
- [x] Preserved all overriding story laws, including living Alder Wade, the fully shrouded standing statue, unseen First Weir bottom, dormant Outfall Anchor, closed Deadhaul cars, non-emotive faceless Machines, unhurried Collector, and no depicted Old Roads bargain
- [x] Recomputed all 80 installed-file SHA-256 hashes and passed the exact format gate at 80/80: 1672 x 941 PNG, sRGB, 8-bit RGB24, three channels, and no alpha
- [x] Reviewed every full frame and exact 564 x 941 center crop plus all eight 1122 x 941 character crops; strict reshoots corrected pseudo-writing, identity overlap, and every named story element that initially fell outside the protected crop
- [x] Recorded the reconciliation, canonical per-asset prompt blocks, retained source paths, superseded attempts, normalization disclosures, final hash manifest, and QA evidence in `Docs/art/SOL56_RIVERLANDS_ART_LEDGER.md`
- [x] Passed the final coverage audit at exactly 0 empty slots and the focused Codex-art privacy/dossier/region resolver suite at 16 of 16
- [x] Preserved scope: no StoryEntry, database, taxonomy, application-code, credential, infrastructure, service, public-asset, or production-state mutation was made

## 2026-09-01 - Codex creature child-thumbnail parity

- [x] Traced the remaining family-page placeholders to a resolver mismatch rather than missing art: dossier pages and directory cards used the shared convention-aware resolver, while `Children of ...` thumbnails still used a legacy creature map plus a Bloomfall-only fallback
- [x] Routed child thumbnails through the same `getDossierArt("CREATURE", slug, meta)` result as their dossiers and forwarded each child's metadata, restoring all 21 affected current entries: 7 Machines, 8 Beasts (including Shrieker Bat), 5 Humanoids, and the Hollow Wing creature
- [x] Added exhaustive regression coverage for every formerly missing slug plus a source-contract guard that keeps family thumbnails on the shared resolver
- [x] Audited the other current Codex art surfaces and found no equivalent resolver mismatch across 106 regions, 35 factions, companion mission chains, or ordinary directory cards
- [x] Passed 32 of 32 focused resolver/privacy/race tests, strict web TypeScript, and focused ESLint
- [x] Verified the public authenticated release: every repaired row now emits its private thumbnail URL without a placeholder; all 21 assets resolve, including the below-fold lazy-loaded image checked directly, and no deploy or service restart was required

## 2026-09-01 - SOL 5.6 Eight as People class-art run

- [x] Generated and installed one action-led class embodiment for each exact Eight Trees slug: Bastion, Spector, Conduit, Surger, Archon, Procurator, Cypherist, and Maverick; these are representative class bodies rather than new named canon characters
- [x] Preserved the load-bearing class arguments and mutual-exclusion locks, including Deep Pool Conduit, phase-two Surger, a consenting anatomically correct Hypogriff for Archon, an inert half-open frame for Cypherist, and exactly one pistol plus one ember hand for Maverick
- [x] Published all eight through the existing authenticated private convention path as exact 1672 x 941 sRGB RGB24 PNGs; the class shelf and dossiers resolve them on reload without a build, deploy, service restart, public asset, or fallback registration
- [x] Reviewed every final at full width, the exact 706 x 941 shelf crop, a 752 x 941 dossier-center crop, and a stacked 1672 x 557 banner simulation; heads, working hands, defining gear, and class-owned color remain readable in both required crops
- [x] Added exact inventory, resolver, and image-metadata regression coverage; the focused class-art suite passes 2 of 2
- [x] Authenticated live QA passes on the shelf and Conduit dossier at 1500 x 900, 720 x 900, and 390 x 844: all eight native images load, no fallback paths or horizontal overflow appear, and browser warnings/errors are zero
- [x] Recorded source provenance, accepted and superseded attempts, normalization and side-field disclosures, hashes, crop contracts, canon gates, and QA evidence in `Docs/art/SOL56_CLASS_ART_LEDGER.md`
- [x] Preserved scope: no StoryEntry, database, taxonomy, credential, infrastructure, application-runtime, service, or production-state mutation was made

## 2026-09-01 - Amanda key-art photoreal remaster

- [x] Remade Amanda's existing key art as an identity-preserving photoreal remaster while retaining her exact approved face, pose, armor, tail, Peninsula sunset, teal infrastructure, phoenix-fire silhouette, and public-form Lizzarnix canon locks
- [x] Replaced the previous 493 KB 4:2:0 JPEG at the existing authenticated path with a 1672 x 941 sRGB RGB24 progressive quality-97 4:4:4 JPEG; final SHA-256 is `06112dbdc3c8c67ec657e904307056c3fe7a05916e13d5151861af59cc842ca0`
- [x] Reviewed the full remaster, directory crop, dossier crop, and face-detail comparison; skin, scales, hair, leather, metal, smoke, flame, gold eyes, hands, and tail remain clean and readable without text, watermark, anatomy drift, or ending-tier true-form additions
- [x] Passed 23 of 23 focused character-art, derivative, privacy, and dossier tests plus diff checks; the private derivative route invalidated the old image by source size/mtime without a build, deploy, or restart
- [x] Authenticated live QA passed on `/codex/bible/amanda`, `/codex/library/characters`, and `/codex/library/companion-missions`, including 1500 x 900, 720 x 900, and 390 x 844 dossier views; no horizontal overflow or browser warnings/errors appeared, and anonymous direct art access still returns 404
- [x] Recorded the accepted prompt, original/source/final hashes, encoding disclosure, crop evidence, and live verification in `Docs/art/AMANDA_KEYART_REMASTER_LEDGER.md`

## 2026-09-02 - Play section rework: talents, spells, skills, character as readable cards

- [x] Owner rulings: every talent node reads like a Final Fantasy XIV action tooltip (labeled Type / Cost / Cooldown / Range / Duration / Effect / Notes), numbers everywhere with hand-written ones tagged `untested`, the tree shape (core + five branches, weaves, choice nodes, capstones, corrupted ladder) unchanged; the constellation path lines stay and a class backdrop image goes under them
- [x] Wrote the law in `Docs/codex/ABILITY_CARD_STYLE.md` and the shared `AbilityCard` type; rewrote all 394 nodes plus 56 corrupted phases into `lib/talent-cards/<class>.ts`, with every sim number from `lib/talent-effects.ts` stated verbatim (test-enforced) and the old one-liners kept as flavor
- [x] Wrote the 108 licensed spells as cards (`lib/spellbook.ts`: pillar, licence, tier, cast, damage type, effect, overcharge failure) and the 20 skills / 60 techniques (`lib/skills.ts`), 36 techniques linked to the talent node they share numbers with; `lib/spell-unlocks.ts` derives which nodes open which spells (First Ward → Seal, War Licence → a choice of eight, etc.) and the test holds unresolved links at zero
- [x] Rebuilt the calculator as icon tiles with type chips, a hover card and a docked popout on the same card data, and a backdrop slot (`private/codex-art/talent-backdrops/<class>.png`, the constellation chart standing in); rebuilt `/codex/classes/<slug>` as a job guide (at a glance, builds, every node as a card by branch, spells reached, shared techniques, teachers, corrupted branch); added `/codex/spells` (filter by pillar, tier, class), `/codex/skills`, and the `/codex/character` hub (species caps, backgrounds, origins, class tiles, attributes, the ten ledgers); Play nav now Character · Classes · Talents · Spells · Skills · Trades · Nation
- [x] Art slots by the drop-in convention for talent icons, spell icons, skill plates and backdrops; brief in `Docs/art/SOL56_TALENT_BACKDROP_AND_ICON_PROMPT.txt`; `scripts/list-art-slots.ts` prints every required filename with its four brief lines
- [x] Typecheck clean, 535 of 535 tests pass (three new suites), lint clean; screenshot-verified on a local dev server at 1440 and 390 wide including hover and popout states (`scripts/shot-codex-pages.ts` now accepts `SHOT_SITE=http://localhost:<port>`)
- [ ] Not committed, not built, not deployed - the owner reviews the cards first; no StoryEntry or database change was made (canon dossiers untouched; the pages are a layout over them)

## 2026-09-02 - SOL 5.6 talent grounds and icon delivery

- [x] Generated and installed the complete 586-file commission: 8 talent backdrops, 450 talent icons, 20 skill plates, and 108 spell icons; `list-art-slots.ts --missing` reports `586 delivered · 0 open · 586 slots`
- [x] Reconciled the brief's 394-talent headline with the authoritative registry: 394 ordinary nodes plus 56 corrupted phases (seven for each of eight classes) produces the delivered 450 talent icons
- [x] Normalized and decoded every installed final to the exact publication contract: 1672 × 941 backdrops, 256 × 256 talent/spell icons, and 512 × 512 skill plates, all PNG, sRGB, RGB24, 8-bit `uchar`, three channels, and no alpha; Conduit's retained 1671 × 941 source was normalized to the required backdrop width
- [x] Reviewed full/display-size contact sheets for every family and the current calculator backdrop wash; targeted redraws removed face-like forms, text/glyph-like markings, edge-margin failures, and an ambiguous phase-seven subject, while rejected and moderation-refused attempts remain disclosed without being treated as accepted artwork
- [x] Reconciled accepted generated-source IDs and source/final hashes, sizes, metadata, and superseded/refused attempt notes into `Docs/art/SOL56_TALENT_BACKDROP_LEDGER.md`, `Docs/art/SOL56_ICON_LEDGER.md`, and the retained machine manifests
- [x] Strict art regression passes all four contracts: exact generated inventory, private-resolver round trip/non-empty files, exact decoded format/dimensions, and no duplicate SHA-256 within a family; the associated web validation also passes strict typecheck, focused ESLint, and 544 of 544 tests

## 2026-09-02 - Play rulings: cells, Noon, Temporal, History, the allotment

- [x] Owner delegated four design calls surfaced by the card rewrite; each is recorded with its balance reasoning in `Docs/codex/PLAY_RULINGS_2026-09-02.md`
- [x] Cypherist spell nodes cast through capacitor cells (a cell = 4 charges; no origin needed, no corruption phase advanced, reads as hardware on every instrument, ELECTRICAL vents every cell; Spell in a Can stays Licensed tier) - `lib/talent-cards/cypherist.ts`, style guide cost table
- [x] Noon typed FIRE (1 Hit each 10s to every uncovered body, both sides); the four Temporal spells typed ARCANE as evidence (a day-long scar instruments flag), Rewind expels late arrivals for 1 ARCANE Hit - `lib/spellbook.ts`
- [x] Fabrication's History is bench time (7 days at a Master's bench, one named piece per maker at a time) instead of a "once per season" cooldown - `lib/skills.ts`, style guide duration rule
- [x] Per-class starting allotment ruled: nine rungs shaped 3 · 2 · 1 · 1 · 1 · 1 from the class's growth line, +2 player points capped at 4 at the desk, one reassignment, origin's rung on top, level 11-12; shown on `/codex/character` with a test pinning the shape, and written into the CANON `attributes` entry's open paragraph (version 3 → 4, open question retired) by the idempotent `scripts/author-attribute-allotment.ts`
- [x] Landed the Sol session's corrupted-branch icon wiring and scrollport backdrop layer with its test; typecheck, lint and 540 of 540 tests pass; deployed and pushed

## 2026-09-02 - Nation and Trades pages in the Character page's grammar

- [x] Both pages open with an "in gamer terms" line and put everything on labeled cards, the way the character section reads
- [x] Trades: each trade is four rung columns - the gate as a labeled block (licence, issuer, price; illicit gates tagged), every blueprint as an ability card (new Blueprint kind), and the rung's standing party bonus stated from the sim weights (`lib/trade-cards.ts` over `lib/professions.ts`); seats and grounds as cards
- [x] Nation: `lib/nation.ts` holds Holding Ground as data - rungs and the verbs each adds, the four ways to get ground, the Nation Level law (1.6x curve, ceilings every third level), six realm trees, faiths with the campaign's morale numbers, the siege as a Forge clock with the measured storm/wait table and the soulless garrison, Court Day's four priced options, Syndicate, Mourning, standing laws - rendered through the new `components/field-card.tsx`; the live world board is unchanged
- [x] Typecheck, lint and 547 of 547 tests pass; screenshot-verified locally at desktop and mobile; deployed and pushed

## 2026-09-02 - SOL 5.6 The Crown Nation-art delivery

- [x] Generated and installed the exact 12-plate commission under `private/codex-art/nation`: one Map Table hero, five late-evening Ranks of the Crown, and six physical realm-tree sigils
- [x] Preserved the standing ruler viewpoint, blank-surface rule, restrained hand-worked brass, steady Forge infrastructure light, and every hard story lock; no god view, HUD, crossroads, throne gloss, heraldry, exposed First Weir bottom, active Outfall Anchor, Alder Wade memorial, Brother Aster figure, or anthropomorphic machine appears
- [x] Refused or superseded every visible count and thumbnail-readability miss: the hero advanced through six and four levers to the locked five; the Ward advanced from six to eight garrison; Court Day advanced from seven to exactly six seated officers plus its fatigued vassal; Might and Coffers were rebuilt after independent 64px review
- [x] Decoded-format verification passes 12/12 at the exact contracts: 1672x941 hero, 1200x800 ranks, and 1024x1024 sigils, all sRGB RGB24 PNGs with no alpha and twelve unique SHA-256 hashes
- [x] Corrected the realm-tree presentation to the commissioned 64x64 slot and pinned exact inventory, private-resolver round trips, decoded metadata, unique hashes, one reconciled ledger row per plate, page wiring, and CSS size in a 6/6 regression suite; the coverage audit reports `nation: 12/12 crown plates present`
- [x] Full repository tests pass, including 554/554 web tests; workspace typecheck and lint pass, with one pre-existing class-page image warning and no lint errors
- [x] Recorded the one-row-per-plate delivery/revision record, accepted generated-source IDs and hashes, normalization, retained evidence, and honest browser boundary in `Docs/art/SOL56_NATION_ART_LEDGER.md`; the available local browser had no member session and correctly redirected to sign-in, so authenticated live-page QA is not claimed
- [x] Preserved scope: no StoryEntry, database row, public asset, credential, infrastructure address, server control, deploy, or production service was changed

## 2026-09-02 - SOL 5.6 The Faiths, Kept art delivery

- [x] Generated and installed the exact four-file commission: the Congregation's First Hour faction plate and Ledger-and-Bell emblem, plus portraits of Sexton Edda Brook and Anouk Sarr; the six existing Faith Lane plates were not regenerated or changed
- [x] Preserved every visual and story lock: Brother Aster remains figureless Core light, the Forge remains physical infrastructure, the faith reads as a working hall and ledger, Anouk remains a host rather than clergy, and no text, marked insignia, cross, halo, glowing altar, fantasy-church iconography, or saint lighting appears
- [x] Superseded the emblem's clock-like fastened first pass and proved the flat revision at exactly 32px; superseded Anouk's separate-vessel first pass and made exactly two riders drink from one shared bucket with both weapons slung
- [x] Decoded all four finals at the exact contracts — three 1672x941 plates and one 1024x1024 emblem, all opaque non-palette sRGB RGB24 PNGs with unique SHA-256 hashes — and independently reviewed both 706x941 portrait crops, the faction display crop, and the 32px emblem
- [x] Registered the new PNG faction identity and strengthened coverage to require both faction files on disk; all 42/42 portrait-eligible characters and 36/37 factions now wear art, with the unnamed Grand Advocate explicitly reserved without a portrait and only the separately out-of-scope Radiant Path still empty
- [x] Enforced the Grand Advocate lock at resolution, UI-slot, and audit time until a nonblank `fullName` is authored; appearance or model-copy changes alone cannot cast the seat
- [x] Passed 23/23 focused art/resolver tests, full repository tests including 569/569 web tests, workspace typecheck, workspace lint with one pre-existing class-page image warning, the live Codex-art coverage audit, diff checks, and anonymous private-route checks; full-frame and crop QA plus exact prompts, sources, hashes, normalization, and revision evidence are reconciled in `Docs/art/SOL56_FAITH_ART_LEDGER.md` and retained local manifests
- [x] Preserved scope: no StoryEntry, database row, seed prose, Faith Lane plate, public asset, credential, infrastructure address, server control, deploy, or production service was changed

## 2026-09-02 - Nation terminology migration

- [x] Renamed the player-facing system, page, source modules, tests, simulation artifacts, art paths, metadata, seeds, and documentation to Nation/NM without changing the underlying ranks, progression, balance, or world-management mechanics
- [x] Made `/codex/nation` and `/codex/bible/nation-management` canonical while retaining permanent route compatibility for existing bookmarks and a shared route-to-storage alias for already-persisted StoryEntry rows
- [x] Projected legacy persisted StoryEntry copy and management-tier tags to Nation/NM at read time, including search aliases, so existing databases render the new terminology before any data migration
- [x] Added `scripts/migrate-nation-terminology.ts`: preview-only by default; applying requires an active ADMIN actor, an explicit confirmation token, a serializable transaction, optimistic version guards, and a StoryRevision before/after audit record
- [x] Kept `NATION_MANAGEMENT_PERSISTED_SLUG` on the pre-migration storage key for compatibility; new seed installs use Nation title/body/metadata and the compatibility key, while existing installations can use the audited migration path without a broken intermediate state
- [x] Audited the other live story text surfaces plus immutable StoryRevision and StoryRelease JSON. Frozen releases are never rewritten or hash-broken; after live canon is normalized, downstream game exports receive Nation wording only when an administrator deliberately cuts and promotes a new release
- [x] No database migration, external write, deployment, service restart, credential change, or server-control action was run as part of the source terminology change

## 2026-09-02 - SOL 5.6 The Blackweir Anaconda art delivery

- [x] Generated, revised, and installed the exact 25-plate commission: two figure anchors, three boss scenes, three recovered spoils, four encounter-mechanic tiles, six Phase One ability tiles, and seven Phase Two ability tiles
- [x] Preserved the canon and visual locks: clinical rather than anguished Vey, infrastructure-scale Phase Two with one tiny amber-lit adult, Blackweir continuity, localized contaminated-Essence light, intact ordered catalogue bodies, blank discs and fittings, and no readable text, brass, coin-warm gold, rainbow Essence, collage framing, or gratuitous gore
- [x] Decoded all finals at the exact contracts — eight 1672x941 plates and seventeen 256x256 tiles, all opaque non-palette sRGB RGB24 PNGs with 25 unique SHA-256 hashes — and reconciled every installed path, source, revision, byte count, and hash in `Docs/art/SOL56_ANACONDA_ART_LEDGER.md`
- [x] Reviewed all large masters, exact 564x941 center crops, the 1122x941 Phase One character crop, and every tile at 256px, commissioned 96px, and the live page's stricter 44px size; targeted reshoots corrected archetype drift, missing scale proof, clipped anatomy, and narrow-crop object loss
- [x] Added a seven-test exact-inventory regression suite covering authenticated resolver round trips, decoded metadata, unique hashes, ledger reconciliation, all three scene paths, all seventeen derived ability paths, and the live 44px CSS contract; the coverage audit reports `bosses: 20/20 mythic plates present`
- [x] Passed 582/582 web tests, workspace typecheck across seven projects, workspace lint with zero errors and one pre-existing class-page image warning, the full production build, diff checks, and an anonymous 404 privacy probe
- [x] Used the owner's authenticated Chrome session to load all 25 production private-art endpoints at their exact native dimensions and visually verify the Phase Two hero with zero browser warnings/errors; the running production build still returns 404 for the authored boss dossier, so page-level desktop/mobile QA is not claimed before a future deploy
- [x] Preserved scope: no StoryEntry, authoring database row, frozen game release, public asset, credential, infrastructure address, server-control surface, deployment, or production service was changed

## 2026-09-03 - SOL 5.6 The Lamplight Road art delivery

- [x] Generated, revised, and installed the exact 28-plate commission: eight character portraits, two faction key-art plates, two transparent faction emblems, one item, one rule plate, two creatures, and twelve regions
- [x] Made Wren Salloway the deliberately sexy adult character requested for the set: a striking, clearly curvaceous woman in her forties whose hourglass figure reads through a close-tailored closed coat, with full clothing, credible anatomy, natural posture and light, and no pin-up or fetish treatment
- [x] Preserved every story and visual lock, including trustworthy Ilse, exactly two inked Corrin fingers, inviting Radiants, quiet Arcadian power, constructive Forge anatomy, an entirely unseen Lamplighter, a fast two-pincered Arcadian Devil, unexplained Ash Ground geometry, unreadable ledgers and markers, and the deliberately undrawn Dam
- [x] Decoded all 28 finals at the exact contracts: 26 opaque 1672x941 sRGB RGB24 PNGs and two 1024x1024 sRGB RGBA PNG emblems with meaningful alpha; all 28 final SHA-256 hashes are unique
- [x] Reviewed every full frame and exact 564x941 center crop, all eight 1122x941 and 706x941 character crops, and both emblems on light/dark grounds at 104px, 48px, and 32px; targeted revisions corrected every substantive visual miss
- [x] Registered the two new PNG faction pairs and repointed the Arcadian Devil from its superseded race plate to the new creature plate after all corresponding private files were installed
- [x] Recorded one row per final, accepted-source hashes, normalization, refusals, revisions, prompt provenance, crop evidence, and publication scope in `Docs/art/SOL56_LAMPLIGHT_ROAD_ART_LEDGER.md`
- [x] Passed 27/27 focused art/resolver/privacy tests, the 6/6 release audit, full repository tests including 595/595 web tests, workspace typecheck, workspace lint with one pre-existing class-page image warning, the full production build, and diff checks; only the unrelated `the-weir-has-no-keeper` flag remains an eligible empty art slot
- [x] Preserved scope: no StoryEntry, database row, seed prose, public asset, credential, infrastructure address, server-control surface, deployment, or production service was changed

## 2026-09-04 - SOL 5.6 The Pale Mother Revision A art delivery

- [x] Generated, revised, and installed the exact 22-plate Revision A commission in order: the Mother and Brood figures, Wenna Crake, five boss scenes, three recovered spoils, and eleven ability tiles
- [x] Replaced the superseded yellow-green canyon register throughout with cold cyan-leaning blue-green marsh-teal; added Wenna and the fourteen-vent reveal, rebuilt the hero around the closed occupied cage and level heavy gas, and replaced Settle with the vent-smothering action
- [x] Decoded all finals at the exact contracts — eleven 1672x941 plates and eleven 256x256 tiles, all opaque non-palette sRGB RGB24 PNGs — with 22 unique SHA-256 hashes and 22 unique 64-bit average hashes
- [x] Reviewed all wides, exact x=554 / 564x941 center crops, and every tile at 256px, the commissioned 96px size, and the current source implementation's stricter 44px size; the Vents plate independently counts exactly thirteen teal mouths plus its central burning mouth
- [x] Preserved and hash-reconciled all 55 generated attempts, with 4 first-attempt deliveries, 18 revised finals, and no ImageGen refusals, in `tmp/sol56-pale-mother/manifest.json`; recorded one manifest-backed row per final in `Docs/art/SOL56_PALE_MOTHER_ART_LEDGER.md`
- [x] Added a five-test commission regression covering exact ordered inventory, authenticated private resolver round trips, decoded metadata, unique hashes, and ledger reconciliation; the combined focused resolver/privacy suite passes 20/20 and the full workspace test run passes, including 612/612 web tests
- [x] Workspace typecheck, lint, production build, and diff checks pass; lint retains one pre-existing class-page image warning and the build retains its existing private-art dynamic-trace warning
- [x] Preserved the authored-not-live boundary: no StoryEntry or bounty row was added, no authoring script or migration was applied, no Mythic registry/field-guide wiring was claimed, and no database, deploy, service, credential, public asset, or infrastructure state was changed

## 2026-12-18 - Forensic audit, branch unification, dedicated-server pipeline overhaul, and frontend slimming

- [x] Stabilized `MartServ102`: disabled legacy Valheim scheduled tasks, enabled Enshrouded UDP 15636/15637 firewall rules, disabled Palworld RCON and 7DTD Telnet, blocked non-loopback Palworld TCP 8212, and moved 9.14 GB of old recovery backups to `O:\Backups\Habitat-Recovery\` (reclaiming `C:` to 76+ GB free).
- [x] Restored 7 Days to Die V3.5.0 (`East Bovopofu Valley / HabitatLife`) into `C:\ProgramData\The Habitat\game-data\7-days-to-die` with pre-change backup on `O:`, updated community mods (`ProjectZ 3.5` + `Z_Sorting_Box` English config, `OcbStopFuelWaste 2.0.0`, `EasyHoney 1.0.1`), and verified clean live startup/shutdown with zero mod or world errors.
- [x] Unified `dedicated-server-experience` and `origin/main` onto one clean branch; enforced WinSW `sizeThreshold=10240`, `keepFiles=14`, `autoRollAtTime=00:00:00`, Build 42 Zomboid classpath, Palworld `stopparentprocessfirst=false`, and `SLEEPING`-preserving updates (`finalState: "STOPPED"` when updated from stopped).
- [x] Overhauled `apps/agent` and `apps/worker`: replaced PowerShell WMI/disk spawning with native `statfs()`, cached executable versions, and a batched 4s process snapshot; added Project Zomboid Build 42 `*_user.txt` parser, Enshrouded mtime-offset timestamps, Valheim restart-banner session reset, Dragonwilds pre-stop log archiving, and decoupled Palworld `/v1/api/game-data` onto `/history`; split worker loops into 6 non-blocking schedulers with concurrent per-world command dispatch, composite `CollectorSourceState` PK, historical boss-kill announcement gating, DB hot-path indexes, and auth/notification retention pruning.
- [x] Slimmed and hardened `apps/web`: converted 32 active public PNGs to WebP and deleted 5 unused PNGs (`96.95 MB -> 6.25 MB`, 93.6% reduction), removed Rive (`@rive-app/canvas-advanced-single` + `public/rive/*`) and unused Tailwind v4, switched `Manrope` to its single variable font (fixing Next.js 16.2.11 Turbopack font compilation), added React `cache()` around `auth()`, 2-tap inline confirm on `/admin/operations`, CSP header, CSRF origin checks, EXIF-stripping `sharp` WebP avatar re-encoding, and serializable Steam/Twitch link transactions.
- [x] Pruned 158 obsolete one-off scripts, 54 dead npm scripts, 6 obsolete migration tests, `ModelGallery.zip` (9.4 MB), and 112 archived docs/evidence files (14.6 MB, verified archived to `O:\Backups\Habitat-Recovery\repo-archive-20261218\`); added nightly `MartServ102` config backup task (`apps/agent/scripts/backup-agent-config.ps1`).
