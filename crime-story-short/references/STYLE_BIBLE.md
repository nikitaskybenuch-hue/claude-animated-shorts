# Style bible (measured on 12 frames of a reference short, 576x1024, 85.8 s)

Studied for rhythm and craft only; story, drawings and wording are always our own.

| Element | What it does | How we do it |
|---|---|---|
| Opening | Case folder with big red title + second-person hook + "ЧАСТЬ 1" tag | `Folder`, `Stamp`, `PartTag` |
| Clock HUD | Pill top-left: red dot + "08:15 утро", "23:41 ночь", "03:48 ночь" | `TimeTag` |
| Scenes | Object/situation illustrations: lab with donuts, evidence box with items then "ПУСТО", boat under the moon, wrapped body, photo wall | `props.tsx`, `Canvas` SVG |
| Faces | Simple flat faces with 3-4 expression states, used for emotion beats | `people.tsx` |
| Palette | Warm brown (office/past) vs cold blue/teal (night); red for danger stamps | per-shot gradients |
| Subtitles | Heavy white caps, black outline, ~72% height, yellow/red key words, 2-3 word chunks | `Subs` in `Main.tsx` |
| Pace | A new picture every 2-3 s, objects slide/slam in on the beat | `Stage` cuts via `CUTS`, `Stamp` |
| Structure | Hook -> setup -> rules -> escalation -> reveal; each part ends on a hook | see SKILL.md |

Palette tokens: ink `#14101a`, danger red `#d01626`, paper `#e7cf9b`, night `#0a1230`, dusk `#2a3a6a`, money green `#5f9a62`.


## Measured shot list (reference, 36 shots)
Durations (s): 2.4 2.2 0.3 1.2 3.5 2.1 5.7 3.6 3.8 1.7 1.8 2.7 2.4 2.5 2.3 1.1 1.0 3.3 1.4 2.9 1.6 2.2 0.9 3.9 2.4 1.8 5.7 3.1 1.9 1.6 1.6 2.0 1.9 1.9 1.7 3.7.
Structure: second-person hook (0-6 s) -> setup (Miami, day job, quirk) -> "three rules" each with its own object scene -> escalation (second-person POV) -> reversal in the last 5 s -> "ПРОДОЛЖЕНИЕ СЛЕДУЕТ". Pattern to reuse: **hook / setup / numbered beats with one prop each / twist / next-part card**.
Rendering traits: no outlines, gradient-lit flat scenes, perspective locations (pier, car park, corridor), moon and water reflections, lens-circle inserts, UI mock-ups, hands in frame for insert shots.
