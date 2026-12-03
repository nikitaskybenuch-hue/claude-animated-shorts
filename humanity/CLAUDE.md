# HUMANITY - permanent project rules

HUMANITY is a series of 60 s vertical (1080x1920, 30 fps, 9:16) English documentary shorts.
Episode 1, "The Story of Humanity", is finished and lives in this folder. Every future episode is built in this
same project and MUST follow the permanent visual identity below. Full detail: the `humanity-visuals` skill
(`../.claude/skills/humanity-visuals/SKILL.md`). Read it before making or changing any visual.

## Permanent visual identity (non-negotiable)
- **2D cartoon characters only**, minimalist designs, drawn as flat SVG shapes.
- **Dark navy blue environments** (night cities and landscapes). Cinematic 2D backgrounds.
- **Golden yellow lights and glowing windows** are the only warm light source in the frame.
- **Smooth 2D character animation** (rig in `src/Person.tsx`, driven by time, never a still image).
- **Subtle 2D parallax camera movements** (`Layer` + `camAt` in `src/theme.ts`).
- **Bold white and yellow subtitles** (`src/Subtitles.tsx`).
- **Consistent character designs across episodes**: reuse `Person` and `OUTFITS`; never redesign the cast.

## Never
- No 3D characters, 3D worlds or 3D rendering. No three.js, `@remotion/three`, WebGL scenes or Blender renders.
- No photorealistic scenes, stock footage, photos, or AI-generated photoreal imagery.
- No mixed 3D/2D styles, and no static images standing in for animation.
- Do NOT use the repo-root `SKILL.md` (cartoon-3d-short) or `../templates/bridge`, or the 3D look in `../references`,
  for HUMANITY. That is a different, 3D project. Its audio tools may be studied, but are not part of this style.

## Project facts
- Stack: Remotion + React + SVG. Source in `src/`, timeline in `src/Humanity.tsx`, scenes in `src/scenes/`.
- Voice: Kokoro-82M (free, open-weight, local TTS), voice `am_liam`, via `tools/kokoro_tts.py` (runs under `/opt/kokoro-venv`, Python 3.11 - the main tooling's Python is too new for Kokoro's deps). Keep it for every episode. `tools/regen_all_voices.py` regenerates every episode's narration word-for-word, preserving each build.py's MERGE/PAUSES/word-index marks. (Through Episode 4, episodes used ElevenLabs "Adrian - Cinematic History Storyteller"; switched to Kokoro once ElevenLabs credits ran out, per user request for a free voice.)
- Audio pipeline: `tools/build_audio.py` (voice splice, word timings, original score, mix to `public/audio.wav`).
- Deliverable: `HUMANITY_Episode<N>.mp4`, H.264 High, yuv420p, AAC 256k 48 kHz, `+faststart`, loudness -16 LUFS, peak <= -1.5 dBFS, exactly 60.000 s.
- Do not rebuild finished episodes unless asked. `out/` and `node_modules/` are gitignored.

## Permanent editorial direction
HUMANITY is a documentary channel about everything related to humanity and our world: wars, conflicts and peace; ancient and modern
civilizations; history and major events; science, technology and AI; space and discoveries; society, culture and economics; world
events; and the future of humanity. Full rules and the production workflow: the `humanity-editorial` skill
(`../.claude/skills/humanity-editorial/SKILL.md`). Summary:
- **Every episode has a different, interesting topic.** Check `episodes/INDEX.md` first; log each episode there.
- **Same permanent 2D visual identity for every episode, whatever the subject.**
- **Research factual topics carefully. Never invent facts and never present speculation as confirmed.** Every claim goes in an episode `facts.md` with a
  tier (A established, B estimate, C contested, D speculation) and at least 2 reliable sources; narration wording must match the tier.
- Sensitive subjects (war, atrocity, disaster): dignified, no gore, no identifiable real people, neutral and attributed.
- Finished episodes are not rebuilt unless the user asks. Episode 1 exists twice: the original (`Humanity`, `releases/HUMANITY_Episode1_v1_original.mp4`, git tag `ep1-v1-original`) and the remaster (`Episode1HQ`, code in `src/ep01hq/`, research in `episodes/ep01-remaster/`). Never overwrite either. Episode 2 (`Episode2Rome`, `src/ep02rome/`, `episodes/ep02-rome/`) is delivered. New episodes get their own folder `episodes/epNN-slug/`, `src/epNNslug/`, `public/epNNslug/`, `tools/epNNslug/` and a composition built like `ep02rome` (timeline.json driven by a real transcript; scene-local camera time). Episode 6 (`Episode6Journey`, `src/ep06journey/`, `tools/ep06journey/`, `episodes/ep06-journey/`) is a ~15-minute long-form film (12 chapters) built on the same beat/word-timing system; voice via `tools/ep06journey/voice.py` (Kokoro venv), then `tools/ep06journey/build.py`. Episode 7 (`Episode7Time`, `src/ep07time/`, `tools/ep07time/`, `episodes/ep07-time/`) is a ~2-minute vertical Short (why 60 seconds) on the same beat system, with its own cover compositions `Ep7Cover` / `Ep7CoverWide`. Episode 8 (`Episode8Night`, `src/ep08night/`, `tools/ep08night/`, `episodes/ep08-night/`) is a ~30-minute 16:9 long-form film (hook + 10 parts + finale) about artificial light, on the same beat system (voice `tools/ep08night/voice.py` caches by text hash, then `tools/ep08night/build.py`), with a PART/MYSTERIES HUD and cover `Ep8Cover`.
