# The Fuse at Heartland — integration plan for the chapter after the Lamplight Road

Written 2026-09-15 for the agent who builds it. Owner (Tino) has approved the shape below in one paragraph; everything marked **OWNER** is a ruling already in the codex and is not up for reinterpretation. Everything marked **decide** is a call the building agent makes and records in the arc's summary or a FLAG body.

## 0. What Tino asked for, in his words

> The Lamplight Road connects with the 3 decisions Ahead of It, With It, Behind It. Each one brings the player to the Heartland that will start the detective quest as to who killed the Commander. The three decisions play a creative role on how the player is treated in the Heartland and his reputation there — fill in that content creatively and strategically — but in the end put him with the Judge, who starts the detective story and keeps the campaign flow moving. At the end of the detective chain the player learns of kingdom management, and learns how to open the Cliffgate, which stretches him on to the other regions that currently have no content.

## 1. The one thing to confirm with Tino first

**OWNER ruling already in the codex (thread `the-fuse-at-heartland`, packet "the Statue"):** Commander Alder Wade dies at the unveiling of his own pact-anniversary statue. **It was an accident. No faction did it. Nobody did it.** Five factions each shaved their share of the statue's cost, the bargain crane sling snapped, and every rope, scale and invoice in the city belongs to one of the five, so every clue points somewhere. "Do not seed a real culprit, do not leave a deliberate loose end that implies one, and do not let any later writer solve it into an assassination."

"Who killed the Commander" is therefore the question the *city* asks and the player is appointed to answer. The detective chain is real, the suspects are real, the clue trail is real; the answer is that the pact's cheapness killed the peace. The arc's climax (packet "the ruling") is the player choosing between **the true verdict nobody will believe** and **a useful lie that starts the war on the player's terms**. Both must be full roads.

Build on that. If Tino wants an actual murderer, that is a reversal of a locked ruling and he has to say so out loud before anything is written.

## 2. Where it sits in the campaign

```
Chapter 5  The Lamplight Road ── Ahead Of It ──┐
                                ── With It    ──┼──►  Chapter 6  THE FUSE AT HEARTLAND  ──►  the-lever-at-the-sill (side board, already CANON)
                                ── Behind It  ──┘        (new mainline arc, position 6)          "Five Countries, Five Sockets" = the open world
```

- New `StoryArc`: slug **`the-fuse-at-heartland`**, `isMainline: true`, `category: MAINLINE`, `position: 6`, `regionEntryId` = `heartland`. Same slug as the THREAD on purpose; when the arc exists, set the thread's `meta.arcs = ["the-fuse-at-heartland"]` so it stops being "planned" on the campaign map and its four pending canon packets can be marked woven.
- The three Lamplight endings (`ahead-of-it`, `with-it`, `behind-it`) get `continuesInArcId` = the new arc. That is the structural handoff the game export reads and the campaign map draws; nothing else counts.
- The new arc's ending(s) get `continuesInArcId` = **`the-lever-at-the-sill`**. That board is already written and CANON (High Sill, the Sill Engine, five empty sockets, "the shape of the rest of the game"). Its ending is deliberately open: five countries, five unwritten final powers. It is the door to the regions with no content, and the campaign map will show it as the new open end, which is correct.
- **OWNER (thread `the-sill-engine`):** Heartland arc first, the five countries as the mid-game in any order, the Sill last. Do not write the five Weights or the five final powers. The arc only needs to *tell the player the door exists and what opens it.*

## 3. The shape of the arc — four movements

Keep it in standard gamer shapes (Tino's standing order: nothing novel, plain and followable). Hub-and-spokes investigation, one hub (the courthouse), seven spokes, one verdict.

### Movement 1 — Three arrivals (the reputation content Tino asked for)

One QUEST_START card ("Heartland at the Gate", region Arcadia Gate / the city wall) that reads the Lamplight flags and branches into three arrival scenes, exactly the way `binding-in-arcadia`'s `arcadia-landfall` reads `defended-the-island` / `fled-the-island`. The three arrivals converge on one card: **the wharf walk** (`sit-still-commander` is the template: Wade is alive, the statue is being unveiled tomorrow, and the newcomer with no wharf is asked to walk the five wharves in his place). That convergence card is where every arrival's reputation is *shown* rather than told: each wharf greets the party by what it has heard.

| Lamplight ending | What Heartland saw arrive | Standing it starts with | The card that pays it |
|---|---|---|---|
| **Ahead Of It** — went fast, warned the city, carrying Arcadia's thanks | A courier of the city-state. The Watch is grateful and the gate opens; the Radiant Path's procession arrives a day later to a city already braced. | Watch +, Aegis (Arcadia Gate, the money wharf) +, Radiant Path −, Sexton Edda Brook neutral. The city files you as **Arcadia's**. | The Watch captain, Maren Odu, meets you at the gate herself. She wants to know what Arcadia paid you. |
| **With It** — walked in among the Unlit | One of the procession. The Exclusion Area register said "Path-affiliated" and Heartland's register copies it. Fed at the Forge hall before anyone official speaks to you. | Sexton/Forge +, Bone Market night quay + (they like people the city cannot place), Watch −, Aegis −. The city files you as **Unlit**. | Brother Aster addresses you first, from the Core, and knows your name before the clerk does. |
| **Behind It** — broke the Path at the stones, followed what was left | Nobody. You came up the road behind a scattered movement with its dead counted. The Marker's count travels with you. | Meridian survey office + (they want the count), Watch neutral, Path remnants hostile, Ilse Vetch's fate is a rumour you carry. The city files you as **nobody's**. | The Judge's clerk notes that you are the only person on the road register with no sponsor, which is the sentence the Judge later uses to appoint you. |

**Reputation mechanic — decide, but keep it dumb:** one standing per wharf (five) plus the Watch, three values (wary / neutral / warm), shown on the page as a line in the card summary and set as flags. No new system. The existing Riverlands law already says "her respect is the recruitment mechanic" for Odu; reuse that.

**The rest of the Lamplight flags must be read here.** This is the part that closes the campaign map's eleven "set and read nowhere" findings. Each of these needs at least one branch condition or one line in the new arc, and its FLAG entry body updated from "Read at: nothing yet" to the card that reads it:

| Flag | Where the new arc reads it |
|---|---|
| `passage-by-commission` | Odu's gate interview: the ASIS report you owe is the first thing Heartland's Watch asks about. Aegis warms; the Path cools. |
| `passage-with-the-path` | Register copy says Path-affiliated; the muster hall will not recruit you until Odu vouches. |
| `passage-by-freight` | Stormglass's factor on the Arcadia Gate wharf calls the debt in during the freight-wharf stop. |
| `the-veto-held` | The Clearance fell; the procession arriving is a pilgrimage, not a deportation. Sets the tone of the Path's presence in the city. |
| `crane-burned-a-wagon` / `crane-made-it-a-war` | Aegis's survey office has the wagon ledger on the wall; Ivo Crane is on the Watch board as a bounty. |
| `kane-vetoed-the-clearance` / `the-chamber-reached-unanimity` | The Judge cites Arcadia's unanimity as the precedent she refuses to set: "a bench that finds unanimity once finds it again." One line, her appointment speech. |
| `floor-answered-by-party` / `floor-answered-by-kane` | Whether Heartland heard you fought for a Chancellor: the Holdfasts respect it, the Bone Market prices it. |
| `clearance-evidence-tabled` | If tabled, the Choir's page is in an Arcadian minute-book and cannot be shown to Vetch here; if not, it can still be played at the night quay. |
| `took-the-asis-commission` | Meridian's survey office knows, and offers to buy the report first. |
| `stood-in-the-field` | Aster asks about the stones. Only a party that stood there can answer him. |

### Movement 2 — The Statue, and the appointment

**OWNER:** the unveiling, the sling snaps, Wade is killed by his own monument in front of the whole city. Then, fast and from somebody ordinary, the question *why hasn't the Forge brought him back?* — answered by the DNR packet: he filed a do-not-reconstruct years ago, witnessed by Brother Aster, and pulled his own schematic. It is not foreknowledge, it is not a clue, nobody overturns it, and the city takes it as a betrayal that is not one.

Then the courthouse. **The Judge (Verity Lam) appoints the player detective because the player is the one person in Heartland with no wharf and no flag** — say it on the page. The three arrivals shade *how* she says it (Arcadia's courier, the Unlit stranger, the sponsorless name on the register) and one wharf objects in each case, but the appointment happens on every road. This is the convergence Tino asked for: whatever the arrival, the player ends in front of the Judge, and the campaign moves.

### Movement 3 — The tour (the detective chain = the management tutorial)

**OWNER (packet "the tour as tutorial")**: seven stops, one verb each, one suspect each. Learning the systems and reading the suspects are the same act. Free order from the courthouse hub, the Forge stop last (it is the one that explains what a settlement is and it is where the DNR lives).

| Stop | Faction / suspect | Verb taught | Clue it yields | Existing Riverlands boards that hang off it |
|---|---|---|---|---|
| The freight wharf | Aegis | Trade and economy — buy your first storefront to open its books | Aegis shaved the crane contract | `the-deed-does-not-add-up`, `dark-lamps`, `what-the-river-takes`, `one-toll-too-many`, `binding-beyond-the-grave` (the Arcadia Gate cluster) |
| The lift-yard | Mountain Holdfasts | Defenses — walls, emplacements, chokepoints | The sling was Holdfast chain, bought second-hand | `drill-order` (Odu drills gate seizure at Cliffgate), `nobody-opens-the-cars`, `when-the-chains-go-quiet`, `the-rope-at-honest-well`, `the-bell-finds-a-rhythm` |
| The night quay | Bone Market | The gray economy — tariffs, smuggling, what untaxed trade costs | The rope was smuggled in untaxed and uninspected | `where-the-water-turns-red`, `the-third-drop`, `believe-the-needles`, `weather-hold` |
| The caravanserai | Desert Nomad Compact | Diplomacy and supply lines | The Compact's share was paid in kind, late | (Sandgate boards unwritten — placeholder stop, one card) |
| The survey office | Meridian | Intel and assay — read the power balance | Meridian's load calculation was right and ignored | `the-road-to-the-wound`, `the-essence-road`, `ash-on-the-water`, the Bloomfall cluster via the Ashline |
| The muster hall | The Heartland Watch | Raising armies — units, wages, patrols | The Watch corporal on the crane was not trained for it | `drill-order` (again), `past-the-last-levee` (the Watch board's bounty), `the-queue-is-not-for-sale` |
| The Forge | Brother Aster | "The Forge is the settlement" | The DNR, in Wade's own hand — the sixth false lead | `the-queue-is-not-for-sale` (the Hold played straight, Sexton Edda Brook) |

Hanging the orphan boards: a stop **sets a flag** when it opens ("opened-the-freight-books"), and the side board's QUEST_START gains a **condition** that reads it, or the stop's card gains a line to it in prose plus an `[[arc-slug]]` link. The campaign map draws flag joins; it does not draw prose. Use flags. This is what empties the six "boards nothing reaches" clusters on the map without rewriting any of those boards.

### Movement 4 — The ruling, the charter, the door

**OWNER (packet "the ruling")**: back at the courthouse the player passes ruling. The truth (accident) or a faction verdict (a lie that starts the war on your terms). Then **join one of the five factions, or start your own with the Heartland Watch as your first units.** Either way the Standstill is over and the player did it.

Then the three things Tino named:

1. **Kingdom management is granted here.** The Judge releases **`first-charter`** (the bankside plot) as the reward for the ruling — the first deed her office has ever released, and the packet says the factions react like it. Set `kingdom-management.meta.unlockArc = "the-fuse-at-heartland"` and retire its open question "Which arc actually grants the charter?" — **only in the same script that creates the arc, never before** (packet's own words). `faction-membership` and `the-power-balance` go live off the same beat; note it in their `unlockArc` too if they are null.
2. **The Cliffgate door.** The Holdfasts' lift-yard stop plants it (the leg that goes up stops at the top; nobody asks why). After the ruling, whichever way it went, the party is sent up the climb — as the Holdfasts' guest, as the new crown's first survey, or because the war makes the city no place to stay — and the arc's ending hands off to `the-lever-at-the-sill`. That board tells them: five sockets, five countries, five Weights held by five unwritten powers. **That is the stretch to the other regions.** The arc must not name the Weights or the powers.
3. **The endings.** Keep it to **two ENDING cards** (the true ruling, the useful lie), each carrying the join-or-found choice as flags (`joined-<faction>` ×5 or `founded-a-crown`), both with `continuesInArcId` → `the-lever-at-the-sill`. Do not write seven endings; the campaign map's convergence rule is that rejoining never erases the cost, and flags carry it.

## 4. Data and script work, in order

Template: `apps/web/scripts/author-lamplight-road.ts` and `author-riverlands-side-quests` scripts — `BoardWriter` in `scripts/lib/story-authoring.ts` (preview by default, `--apply`, idempotent, link-checked). One script, `scripts/author-the-fuse-at-heartland.ts`, that does all of this so it can be rerun to zero changes:

1. Create the arc (mainline, position 6, region `heartland`), its nodes, edges, lines. Voiced lines need a speaker who is a CANON CHARACTER or a `speakerRole`; Wade, the Judge, Odu, Aster and Sexton Brook are CANON.
2. **Every `set flag:` gets a FLAG entry** (law as of 2026-09-15 — see `author-lamplight-bookkeeping-flags.ts` for why). Every FLAG body says where it is set and where it is read. Update the eleven Lamplight FLAG bodies from "Read at: nothing yet" to the card that now reads them.
3. Set `continuesInArcId` on the three Lamplight endings (arc is locked? check `lockedAt` on `the-lamplight-road`; an ADMIN must unlock it for the edit and relock after — `BoardWriter` will refuse otherwise).
4. Set `continuesInArcId` on the two new endings → `the-lever-at-the-sill`.
5. Conditions on the orphan boards' QUEST_START cards (or edges) reading the stop flags. Touch only conditions; do not rewrite those boards.
6. Thread `the-fuse-at-heartland`: `meta.arcs = [arc slug]`, mark its five packets woven with the arc as `wovenInto`.
7. `kingdom-management`: `unlockArc`, retire the open question. `faction-membership` / `the-power-balance` likewise if null.
8. Dossiers: `alder-wade` `status.actual` may now record the death and the DNR (it is the arc's spoiler); `the-judge-of-heartland` gains "she released the First Charter" only as a consequence line, not as a spoiler of when. Do not touch `brother-aster`'s silence on the works beneath the city.
9. Entry links (`writer.links`) on each card only for entries that are *in* the scene — never blanket-link.

Verification, all must pass before commit:

```
pnpm --filter @habitat/web exec tsx scripts/audit-chapter-graphs.ts the-lamplight-road the-fuse-at-heartland the-lever-at-the-sill
pnpm --filter @habitat/web exec tsx scripts/audit-world-connections.ts
pnpm --filter @habitat/web exec tsx scripts/audit-story-connections.ts
pnpm --filter @habitat/web audit:release
pnpm --filter @habitat/web test
```

Then look at `/codex/stories/map` (dev server on 3111 + `scripts/shot-codex-pages.ts` via PowerShell; see memory `habitat-campaign-map` for the zoom recipe). Success looks like: Chapter 6 lane between Lamplight and the gap; the "Where's Tino" ribbon not red on Chapter 6 (give it at least one card — the Woman in the Green is hunting him too, and Amanda's chain runs on its own clock, so one line at the survey office about a face queried is enough); the six orphan clusters gone from the shelf; the gap lane now after `the-lever-at-the-sill`'s "Five Countries" ending, which is correct and stays.

## 5. What must not break

- **OWNER:** the accident is the answer. No culprit, no assassination, no premonition in the DNR.
- **OWNER:** Wade does not come back; nobody overturns the DNR.
- **OWNER:** the Holdfasts' leg, Winchworks, Kolm's lever stay exactly as written; the Holdfasts have never opened the top.
- Amanda's nine-mission chain is untouched; the mainline hits `the-woman-in-the-green` once and never waits for her.
- NAG is planted, never written.
- The Standstill does not break before the ruling; the statue is not fallen in any dossier until the arc exists.
- Tino's dark material stays at full weight; no taste lines.
- Standard gamer shapes. If a mechanic needs a paragraph to explain, it is the wrong mechanic.

## 6. Decisions left to Tino (ask, do not assume)

1. Confirm section 1: the detective story ends in an accident and a ruling, as ruled on 2026-09-01.
Yes , was a accident, no faction did it, nobody did it. The city asks "who killed the Commander" and the player is appointed to answer. The detective chain is real, the suspects are real, the clue trail is real; the answer is that the pact's cheapness killed the peace. The arc's climax (packet "the ruling") is the player choosing between **the true verdict nobody will believe** and **a useful lie that starts the war on the player's terms**. Both must be full roads.
2. Is the tour free-order from the courthouse hub (recommended, standard investigation-board shape) or fixed order? 
We will go with the standard investigation-board shape.
3. Does the join-or-found choice happen inside this arc's endings (recommended) or open its own short arc?
The join or found choice happens inside this arc's endings.
4. Whether `alder-wade`'s dossier may now show the death, given the codex is read by contributors before they play.
alder-wade's dossier may show the death, given the codex is read by contributors before they play.
