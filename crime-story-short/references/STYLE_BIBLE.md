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
