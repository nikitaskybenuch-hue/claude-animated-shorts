---
name: humanity-editorial
description: Permanent editorial direction and the episode production workflow for the HUMANITY documentary channel (60 s vertical 2D shorts about everything related to humanity and our world - wars and peace, civilizations, history, science/tech/AI, space, society/culture/economics, world events, the future). Use when choosing a topic, researching, fact-checking, scripting, planning, building, rendering or QA-ing ANY HUMANITY episode. Works together with the humanity-visuals skill, which fixes the 2D look.
---

# HUMANITY editorial direction (permanent)

HUMANITY is a documentary channel about **everything related to humanity and our world**.

## Scope (all categories are in)
1. Wars, conflicts and peace
2. Ancient and modern civilizations
3. History and important historical events
4. Science, technology and AI
5. Space and discoveries
6. Human society, culture and economics
7. Major world events
8. The future of humanity

## Non-negotiables
- **Every episode has a different, interesting topic.** Before pitching, read `humanity/episodes/INDEX.md`. Never repeat a topic or the same
  angle on a topic. Spread categories over time; avoid two consecutive episodes in the same category.
- **Every episode uses the permanent HUMANITY 2D visual identity** (skill `humanity-visuals`). Subject matter never changes the style.
- **Never invent facts. Never present speculation as confirmed.** If it is not sourced, it is not in the script.
- **Do not modify finished episodes** unless the user asks. Episode 1 is frozen.

## Truth rules
Every claim in the narration gets a tier, recorded in the episode's `facts.md`:
| Tier | Meaning | How the narration may say it |
|---|---|---|
| A - Established | Documented and agreed across independent reliable sources | Plain statement ("In 1969, ...") |
| B - Best estimate | Real range or scholarly estimate (dates, death tolls, populations, costs) | "About", "roughly", "an estimated", with a rounded number inside the range |
| C - Contested | Serious sources disagree, or only one side's account exists | Attribute it: "Historians disagree...", "According to ..." - or leave it out |
| D - Speculation | Hypothesis, prediction, legend | Say so explicitly ("scientists think", "one theory", "legend says", "might"). Never in a plain statement |

- **Sources:** each key claim needs at least 2 independent reliable sources (peer-reviewed work, encyclopedias, official records,
  major institutions such as NASA/ESA/UN/national archives, established history books). Prefer primary or institutional sources.
  Blogs, social media, AI-generated text and single-source claims are not enough.
- **Check numbers twice.** Dates, counts, distances and money: confirm in two sources, state the unit and the year, and avoid false precision.
- **Recent or fast-moving topics** (AI, politics, economics, current events): search the web for the latest facts, state the "as of" date
  in `facts.md`, and keep the narration true even if the numbers move. Do not assert unfinished events as outcomes.
- **Future topics** are scenarios, not facts: name who forecasts it, label it as a projection, never as a certainty.
- **Do not rely on memory.** Memory only suggests where to search; every kept claim must be verified in this session with a search or a source you read.
- If research cannot confirm a claim, **cut it or soften it to what the sources support.** Say what was cut in the episode notes.
- Contested politics and history: neutral, attributed, multiple perspectives. No propaganda, no glorifying violence, no demonising groups or
  nationalities, no endorsing a party. Be accurate about victims and causes.

## Sensitive subjects (wars, atrocities, disasters)
- Stay inside the 2D style and keep it dignified: silhouettes, distance shots, lights going out, empty streets, smoke on the skyline. **No gore,
  no graphic injury, no realistic weapons use, no recreations of real atrocity scenes.**
- No identifiable real people. Characters are the generic minimalist cast. No real flags or symbols of hate groups; use real national/period
  symbols only when essential and accurate.
- Respect victims; give human scale, not spectacle. End on understanding or consequence, not triumph over an enemy.

## Choosing a topic
A good HUMANITY topic is: a **specific, surprising, true story or idea** that can be told in 60 s (about 110-140 words) with a clear visual
motion, not a vague overview. Test: one-sentence hook that is true and makes a viewer curious.
1. Pick a category (rotate), list 3 candidate topics, check `INDEX.md` for overlap.
2. For each: Is it verifiable? Is it visual in 2D night-city / navy language? Is it sensitive in a way we can handle respectfully?
3. Choose one. Write a one-line hook and the single takeaway. Add it to `INDEX.md` with status `planned`.
Use the idea backlog in `INDEX.md` as a start; those ideas are **unresearched prompts, not facts**.

## Production workflow (all categories)
**0. Brief.** Copy `humanity/episodes/_TEMPLATE/` to `humanity/episodes/epNN-slug/`. Fill `brief.md`: category, topic, hook, takeaway, tone, sensitivity.
**1. Research** (use WebSearch / reading real sources; extended mode for hard, recent or niche topics). Write `facts.md`: every candidate claim, its
   tier (A-D), at least 2 sources with URLs and the date accessed, and "as of" date for live topics. Note disagreements.
**2. Narrative.** Hook, 3-5 escalating beats, one clear turn, a closing line with meaning. ~110-140 words, ~3 words per second plus pauses,
   short sentences, plain words. Each sentence maps to a claim ID in `facts.md`. Wording must match the claim's tier.
**3. Fact-check pass.** Re-read the script against `facts.md`: every sentence supported, no tier-D claim stated plainly, numbers verified,
   no sensitive-content breach. Fix before any money is spent on voice or render. Save the final script in `script.md`.
**4. Visual plan.** One scene per beat (about 7 s, 8-10 scenes), each in the HUMANITY 2D language. Category cues:
   - *War and peace:* skyline at dusk, searchlights/lights going out then relit, silhouettes, treaty table seen from far, a single gold window.
   - *Civilizations and history:* era architecture from `World.tsx` (add new roof/props there), torches, markets, ships, scribes under constellations.
   - *Science, tech and AI:* gold line-art diagrams and constellations, glowing screens in windows, lab and factory silhouettes, signals crossing the skyline.
   - *Space:* the city looking up, rooftop observers, launch glow, planets as flat gold-edged discs on navy.
   - *Society, culture, economics:* streets, markets, crowds with the generic cast, trade lines of light between cities, rising/falling window-light as metaphor.
   - *World events:* the same city-scale view; keep it factual and neutral.
   - *Future:* clearly labelled as scenario; the city extended with taller towers and more light, never presented as fact.
   Keep camera subtle (see `humanity-visuals`). Reuse `Person` and `OUTFITS`; add shared props to `World.tsx`.
**5. Voice.** ElevenLabs "Adrian - Cinematic History Storyteller" (`eQ3CIG9xw3bKocVQVkg2`, `eleven_v4`), ONE take; call `estimate_only` if long.
   Generating costs credits: never regenerate to retry. Download, get phrase timings, update `PH`/`CUTS` in `tools/build_audio.py` (or an episode copy).
**6. Build.** Episode code in `humanity/src/episodes/epNN/` (scenes) with its own Remotion composition id (`HumanityEpNN`), registered in `Root.tsx`
   next to the existing one. Do not edit Episode 1's files. Shared parts (`Person`, `World`, `theme`, `Subtitles`) may only be extended in a backward-compatible way;
   re-render a still of an Episode 1 frame afterwards to prove nothing changed.
**7. Stills.** Render key frames, check navy dominance, golden light, subtitle legibility, no 3D/photo element.
**8. Render + mux** as specified in `humanity-visuals` (1080x1920, 30 fps, exactly 60 s, -16 LUFS, `+faststart`).
**9. QA on the final MP4.** Duration, black/freeze detection, full decode, subtitle-vs-audio onset check, frames at key words, and a last
   fact-check read of the on-screen text and subtitles.
**10. Close out.** Deliver the MP4 file itself. Update `INDEX.md` (status `published-ready`, date, category, hook), save `facts.md` and `script.md`,
   and commit/push the episode folder (renders in `out/` stay gitignored). Tell the user what was cut or softened and any residual uncertainty.

## Episode record format
`INDEX.md` row: `# | slug | title | category | angle | status | date`. Status: planned, researching, scripted, built, rendered, ready.
