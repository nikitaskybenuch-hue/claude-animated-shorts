---
name: humanity-visuals
description: The permanent visual identity and production rules for the HUMANITY video series (60 s vertical English documentary shorts, Remotion + React + SVG). Use whenever making, extending, reviewing or rendering any HUMANITY episode or any scene, character, background, camera move, subtitle or title for it. Enforces exclusively cinematic 2D animation: dark navy environments, golden lights, minimalist 2D characters. Never 3D, never photorealistic, never mixed.
---

# HUMANITY visuals (permanent, exclusive 2D)

HUMANITY uses ONLY a cinematic 2D animation style. This is fixed for every episode. If a request, a tool or another
skill in this repo (notably the root `cartoon-3d-short` skill) suggests otherwise, the HUMANITY rules win.

## The rules
1. **2D cartoon characters only.** Minimalist, flat shapes, no gradients-as-3D, no depth modelling.
2. **Dark navy environments.** Night cities and landscapes. Cinematic 2D backgrounds built from layered flat shapes.
3. **Golden yellow lights and glowing windows.** Warm gold is the only warm light; it carries the mood.
4. **Minimalist human designs** with a fixed look (see "Cast").
5. **Smooth 2D character animation.** Everything moves continuously from the frame number. No still images as animation.
6. **Subtle 2D parallax camera.** Layers shift at different speeds; the camera never feels like a 3D fly-through.
7. **Bold white and yellow subtitles.** Word-by-word, current word yellow.
8. **Consistent characters across episodes.** Reuse the rig and outfits; never redesign them.

## Never
- 3D characters or 3D worlds; three.js, `@remotion/three`, WebGL, Blender renders, 3D-looking lighting or extrusions.
- Photorealistic scenes, photos, stock footage, AI-generated photoreal images, film grain/photo textures.
- Mixed 3D/2D styles, or 2D characters placed in a 3D environment.
- Static images or a slideshow used in place of animation.
- Bright daylight palettes, saturated rainbow colour, or any non-navy dominant background.
- The root `SKILL.md`, `templates/bridge`, or `references/` (all 3D look) as a style source.

## Palette (from `src/theme.ts`)
| Role | Value |
|---|---|
| Sky top to horizon | `#02050f` -> `#081437` -> `#1a3a86` (also `url(#sky)`) |
| Far / mid / near buildings | `#0a1741` / `#0e2056` / `#13276a` |
| Ground | `#060c22` (`url(#ground)`) |
| Gold light and windows | `#ffc95a`, hot `#ffe6a3`, amber `#ffab3d`; window colours `#ffd27a #ffc95a #ffe3a0 #ffb347 #fff0c4` |
| Subtitle yellow / white | `#ffd21f` / `#ffffff`, navy stroke `#050b26` |
Navy must dominate every frame; gold is the accent and always glows (radial gradients `glow`, `glowW`, `glowB`). Small
accents (pale green sprouts, cool screen-blue) are allowed only sparingly.

## Cast (consistent across episodes)
- One rig: `src/Person.tsx`, feet at (0,0), ~200 units tall, round head r=25, thick rounded limbs, two dot eyes, no mouth.
  Back view via `back`. Golden rim light on the lit side (`light`).
- Poses: stand, walk, sit, talk, point, sow, work, cheer, phone, dance. Add a pose by extending the `Person` function,
  never by drawing a one-off character.
- Outfits: tunic, fur, robe, coat, dress, modern. Colours come from `OUTFITS` (8 fixed body/skin/hair sets). Extend by
  appending to the arrays, never by changing existing entries.
- Era is shown by outfit and hat (`hood`, `hat`, `cap`, `tophat`, `helmet`), not by changing the character style.
- Scale: characters 0.5-1.4x; they stay small against big environments.

## Backgrounds and light
- Build with `src/World.tsx`: `Sky`/`Stars` (twinkling), `Ridge`, `Ground`, `Building`/`genCity` (procedural, with
  flickering golden windows and optional lighting-up progress), `Lamp` (gas, electric, torch), `Fire`, `Glow`,
  `Constellation`. Add new props there so every episode shares them.
- A city is always 2-4 depth layers (far, mid, near) so parallax reads.
- Glow with radial-gradient circles and translucent rects, not SVG blur filters (keeps renders fast).
- Ground line `GY = 1330`; the lower third stays quiet for subtitles. Vignette and a soft gold flash ride each cut.

## Camera (subtle)
- Use `<Layer par={...}>` with `camAt(keys, t)`. Parallax factors: sky 0.1, far 0.3, mid 0.55-0.6, near 0.8-1, foreground 1.35.
- Default moves: slow push-in, z up to about 1.3 max, pans up to about 300 px, tilts up to about 300 px, all eased
  (smootherstep). A slow drift is always added so no shot is frozen.
- Scene changes: 14-frame crossfade with a slight scale and a gold flash.
- Note: Episode 1 has three larger tilts (scene 1 tilt-up, scene 8b window rise, scene 9 rocket tilt). They stay as
  they are, but they are NOT the precedent; new episodes keep camera moves subtle.

## Subtitles
- `src/Subtitles.tsx`: Inter weight 900, uppercase, 112-150 px (auto-shrinks for long words), navy stroke 14 px, gold glow
  on emphasis. Pages of up to 3-4 words, words pop in on their timing, current word yellow, emphasis words yellow, the rest white.
- Position: lower third (top 1470 px). Never place subtitles over a character's face.

## Format and audio
- 1080x1920, 30 fps, exactly 60 s, English.
- Voice: ElevenLabs "Adrian - Cinematic History Storyteller" (`eQ3CIG9xw3bKocVQVkg2`), model `eleven_v4`, one take. Keep it for every episode.
- Voice sits at about 2.6 s after a title intro; add dramatic gaps so narration plus gaps fills about 50 s, then an end card.
- Original ambient score (D minor, slow pads, soft plucks, riser into the modern scene), fire/wind/city FX, ducked under the voice.
  Generated by `tools/build_audio.py`.
- Master -16 LUFS, peak <= -1.5 dBFS.

## Episode workflow
1. Script ~110-140 words, one story beat per scene, scenes timed to the narration.
2. Generate the voice, run `tools/build_audio.py` (update the pause map `PH` and `CUTS`), get `src/phrases.json` and `public/audio.wav`.
3. Add scenes in `src/scenes/` using only the shared rig and `World.tsx` parts; register them in the schedule in `src/Humanity.tsx`.
4. Render stills at key frames and look at them; check navy dominance, gold light, readable subtitles.
5. Render: `npx remotion render src/index.ts <Comp> out/silent.mp4 --codec h264 --crf 17 --concurrency=4`, then mux with ffmpeg
   (`libx264 -profile:v high -pix_fmt yuv420p`, AAC 256k 48 kHz, `-movflags +faststart`, `loudnorm=I=-16:TP=-1.5`).
6. QA on the final MP4: duration, black/freeze detection, decode with no errors, subtitles against audio onsets, frames at key words.
7. Deliver the MP4 file itself, not only previews.

## Quick self-check before delivering any frame
- Is every character a flat 2D `Person`? Is navy the dominant colour? Are lights and windows golden and glowing?
- Is there any 3D, photographic or stock element? If yes, remove it.
- Are subtitles bold, white/yellow, and legible? Does the camera feel subtle and 2D?

## Premium-quality additions (from the Episode 1 remaster; apply to every new episode)
- **Hook first.** Frame 0 is already the payoff or a striking image, never a black frame or a title card. The first 3 s pose a question.
- **Subtitles v2** (`src/ep01hq/Subs.tsx`, word times from a real transcript, not estimates): max TWO lines, 90 px side margins, block at y 1325-1575
  (the lower 20% of the frame is the TikTok/Shorts UI zone: no essential content below y 1580). White text, golden-yellow keywords, the current
  word pops slightly. All words of a page are visible; unspoken words are dimmed. Font size is fitted per page so it never wraps to a third line,
  and a page never lingers after its words (no ghosts).
- **Layout:** lift the whole world by `SH = -230` (see `ep01hq/Comp.tsx`) so characters stand around y 1100-1250 and the lower third is free.
- **Character life (backward-compatible `Person` props):** `alive` (blinking), `look`, `mouth` (smile/open/o/flat), `headTilt` (negative = looks up,
  positive = looks down), `sitK` (smooth stand-to-sit), `armsOv`, `leanOv`. Use them to show reactions: wonder, smiles, awe.
- **Transitions:** vary them with the story: ember iris out of a light source, diagonal gold light-sweep, iris through a lit window, vertical lift
  to orbit, ghost double-exposure. Not one repeated crossfade. Implemented in `ep01hq/Comp.tsx`.
- **Depth and atmosphere:** 3-5 parallax layers, drifting `Fog`, rising `Motes` (embers, dust), big soft foreground bokeh, light `Rays`, and a vignette.
- **Emotional structure:** hook, smallness, turning point, escalation, a quiet beat, a release, a climax, a warm full-circle ending. Use silence on purpose.
- **Audio:** narration clear first (voice at least about 10 dB above the music/SFX during speech, sidechain-ducked); music and SFX built from event times
  stored in one timeline file so picture, music and effects cannot drift; key change or lift at the emotional release.

## Camera timing rule (learned the hard way in Episode 2)
- `camAt(keys, t)` interpolates by the `t` it is given. **Pass scene-local time** (`t - sceneStart`) and write the keys in scene-local seconds.
  Passing absolute film time with local keys makes the camera snap to the last key and never move. Check with two stills of the same scene
  (start vs end): framing must visibly differ.
- Episode 1's remaster (`src/ep01hq/`) was built before this rule: in most of its scenes the camera sits at the last key (only a slow drift
  moves it). It is delivered and frozen; a future camera pass could fix it if the user asks.
