---
name: crime-story-short
description: Make a vertical (1080x1920) animated true-crime / mystery / series-recap short with Russian voice-over, word-synced subtitles and an original synthesized score, entirely with free tools (Remotion + SVG props + Piper CC0 voice + ffmpeg). Clean flat-vector, outline-free cartoon style with clock pill, case folders, tags and stamps (v2). Supports 40 s trial parts and 2-3 minute multi-part episodes. Use when the user asks for a short/series video about a crime, mystery, show recap or true story "in the same style", "part 1/2/3", or says "use the crime story skill".
---

# crime-story-short

Zero-budget pipeline. No paid API, no keys, no subscriptions. Proven on `DEXTER_SEASON_1` (94 s, 14 scenes) and `DB_COOPER_PART_1` (51 s, 10 scenes).

## Hard rules
- **Free only.** Never call a paid generator (ElevenLabs credits, video/image APIs). Everything is drawn in code.
- **Facts first.** Verify every claim from a reliable source (English Wikipedia works through the API: `https://en.wikipedia.org/w/api.php?action=query&prop=extracts&explaintext=1&format=json&titles=<Title>`). Never mix seasons/episodes, never invent events. Put a fact table (claim -> source) next to the script.
- **Own story, own look.** Study a reference for rhythm and structure only. Never copy another channel's script, shots or characters. Never name the reference channel in voice-over.
- **Licences.** Voice: Piper `ru_RU-denis-medium` or `dmitri` (dataset CC0). Not `ruslan` (CC BY-NC-SA), not `irina` (unknown). Music and SFX are synthesized in `audio.py`, so no third-party audio at all. Remotion is free for individuals and companies up to 3 people.
- **Violence.** Imply, do not show: silhouettes, props, shadows, sound. Keep it YouTube-Shorts-safe.

## Setup (once per machine)
```bash
crime-story-short/template/tools/setup.sh        # venv + piper + CC0 voice (needs pypi, npm, huggingface.co; set HF_HUB_DISABLE_XET=1 behind a proxy)
crime-story-short/template/tools/new_project.sh /path/to/MY_STORY_PART_1   # copies template, installs Remotion
```
Chrome: pass `--browser-executable=/usr/bin/google-chrome` to every Remotion command.

## Pipeline (one project = one part)
1. **Facts + script** -> `script/`. Numbers, years and units written **in words** (the TTS reads digits badly). Short sentences. Hook in the first 3 s: second person or a startling contradiction ("Он угнал самолёт ... и бесследно исчез"). One scene = one beat of 3-8 s of voice, one line in `voice/vo_script.txt`: `N|text`.
2. **Pronunciation.** Put respellings in `tts_subs.json` (`[["Дебра","Дэ́бра"]]`, applied to speech only; subtitles keep the real spelling). Check names by transcribing the wav (faster-whisper) or by ear.
3. **Voice + timings:** `PROJECT_ROOT=<proj> python tools/voice.py` -> `voice/scenes/sNN.wav`, `voice/words.json` (word times from audio silences, not from ASR). Copy `voice/words.json` to `app/src/words.json`.
4. **Sound plan:** write `audio_plan.json` (see below), run `python tools/audio.py` -> `app/public/timeline.json` and `app/public/mix.wav` (-14 LUFS, voice above ducked music).
5. **Shots:** write `app/src/shots.tsx` (`SCENES` = list of shots per scene, `CUTS` = word index at which each later shot starts, `'end'` = outro). Build each shot from `Stage` + parallax layers `L` + props + people + `hud` elements. Edit `app/src/keywords.json` (red / yellow subtitle stems).
6. **Look check:** render a still every ~1.5 s (`remotion still ... --frame=N`, 4 in parallel with xargs), tile into contact sheets with Pillow, LOOK at them. Fix overlaps first.
7. **Render:** `npx remotion render src/index.ts Main ../final_video/raw.mp4 --codec h264 --crf 16 --pixel-format yuv420p --audio-codec aac --audio-bitrate 320k --concurrency 4 --browser-executable=...` (about 10-17 s of wall time per second of video on 4 cores; run in background).
8. **Finish:** `ffmpeg -i raw.mp4 -vf "scale=in_range=full:out_range=limited,format=yuv420p" -c:v libx264 -preset slow -crf 15 -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart FINAL.mp4` (Remotion output is full-range `yuvj420p`; players differ).
9. **QA (all must pass):** `ffprobe` 1080x1920 / 30 fps / h264 / aac; `blackdetect=d=0.05:pix_th=0.06` (only the final fade may trigger); `freezedetect=n=0.0008:d=0.6` (nothing); `ebur128` about -14 LUFS; frames at every cut against the script; subtitles vs. voice at 5+ spots.

## audio_plan.json
```json
{"outro": 2.6, "root_hz": 49,
 "intensity": [[1,0,0.5],[6,"w2",0.85],[10,"end",0.1]],
 "pulse": {"bpm": [[4,0,64],[9,0,84]], "until": [10,"w6"], "tick_from": [8,0]},
 "hits": [[1,0,1.0],[6,"w6",0.9]],
 "risers": [[6,"w3",1.6]],
 "pops": [[10,"w6"]]}
```
Time refs are `[scene, seconds-from-scene-start | "wN" (Nth word of that scene) | "end"]`. Intensity (0-1) shapes drone/pad/pulse; hits = impacts (power); risers = noise sweeps (seconds long); pops = title "ping"s. Keep the music dropping out right before the key line.

## Shot toolbox (`app/src/`)
- `fx.tsx`: `Stage` (camera move c0 -> c1: x, y, z, r; `shake`; `intro` flash/whip/fade/dip), `L` (parallax layer: `par`, `zk`, `blur`), `Actor` (a person from `people.tsx`), `Dust`, `Fog`, `Vignette`, `Grain`, `Strobe`, `Beam`, `Glow`, `Bokeh`, `Blinds`, `Skyline`, `Label`.
- `people.tsx`: `SPECS` (one entry per character -> identical look in every scene). Looks: `smile -1..1`, `brow`, `lookX/Y`, `turn`, `blink`, `shadow`, `dark` (silhouette), `rimL/rimR` light colours. Hair: short, side, gray, bald, long, bob, wavy. Clothes: tee, police, blazer, cardigan, sweater, dark, uniform, suit.
- `props.tsx`: `Folder`, `Ticket`, `Note`, `Briefcase`, `Cash`, `Glass`, `Parachute(s4)`, `Clock`, `Plane`, `Cabin`, `SeatMap`, `Moon`, `Stars`, `Skyline2`, `Mountains`, `Forest`. Add new props here, flat fills + 5-6 px ink outline `#14101a`.
- `hud.tsx`: `TimeTag` (top-left "• 23:41 ночь"), `PartTag`, `Stamp` (slams in), `Bubble`.
Prefer **objects and situations over talking heads**: a case folder with a stamp, a ticket, a briefcase, a clock, a map beat a face every time. Use a face for emotion beats only.

## Look rules (v2, measured on the reference short)
Reference facts: 85.8 s, **36 shots (avg 2.4 s, 0.9-5.7 s), all hard cuts**, loudness -19.6 LUFS, 196 spoken words, second-person hook.
- **Clean and straight.** Flat shapes with soft gradients, **no outlines** on people (`people.tsx` `INK` is transparent), no grain, no fog, light vignette only (`k` about 0.3), no rotation or wobble, no blur transitions. The camera only does a slow straight push (`z` 1 -> 1.06) or a few px of pan. Tilt only on deliberate stickers (`Tag`, stamps).
- **Hard cuts only.** No whips, no dips, no flashes. A new picture every 1.5-3 s; insert shots (a lens on a detail, a phone, an ID badge, a dossier, a door) between face shots.
- **HUD on every shot:** clock pill (`TimeTag time="23:41" period="ночь"`) top-left, channel mark top-right. Labels as `Tag` (red, tilted), `Plate` (yellow), stamps.
- **Subtitles:** heavy caps, thick round black stroke, 2-3 word chunks at y 1215-1545, yellow for names/numbers, red for danger words, 8% pop only (no overshoot).
- **Composition:** art area y 200-1180, subtitles below, bottom 300 px free. Environments are full-frame SVG (`art.tsx`: `LabRoom`, `Plastic`, `WarmRoom`, `NightRoad`, `OldHouse`, `Container`, `BarsWindow`, `CarNight`), people are `Actor` busts or `Standing` figures, details are props (`Dossier`, `Phone`, `Card`, `IdBadge`, `UiPanel`, `Lens`, `Pawn`, `Door`, `Cup`, `Limb`).
- **Cuts by word, not by index:** `CUTS` entries are the spoken word a shot starts on (`'Ночью'`, `'А#2'` = second "А"); the first shot starts at 0; `'end'` = outro.
- Do not reproduce the reference's script or scenes. Same craft, own story, own drawings, own HUD mark.

## Layout rules learned the hard way
- Subtitles live at y 1215-1545 (Shorts UI covers the bottom ~300 px). Keep labels/big text at y < 1180 or in the top band (y ~230). Never put a prop label under the subtitles.
- Cuts land on words: `vt(i)` gives a word's start frame inside a shot. `CUTS` indices count **every whitespace-separated token, including a lone "—"**. (A one-off shift here put a night shot over "Днём".)
- A shot is 1.5-4 s. No more than ~4 s without a cut, camera always drifting a little. Use `flash` for shocks, `whip` for place/time changes.
- Avoid pure black frames except the final fade. Do not use `dip` into a black base.
- Subtitle chunks are 2-3 words; red = danger words, yellow = names and numbers. Strip "—" tokens from display.
- Render is the slow step: always look at stills first; re-render only when stills are clean.

## Long form (2-3 minutes)
- 2 min is about 330 spoken words, 3 min about 500. Plan **parts of 45-90 s** ("ЧАСТЬ 1/2/3", cliffhanger at each end) or a single 2-3 min cut with a mini-peak every 30-40 s.
- 45-60 shots. Reuse props and layouts, vary composition (close / wide / top-down / split).
- For 3 min expect 30-50 min of rendering; render in background (`run_in_background`) and monitor the log.
- End of every part: open question or reveal teased, a card "ЧАСТЬ N+1 · СКОРО", optional A/B comment question.
