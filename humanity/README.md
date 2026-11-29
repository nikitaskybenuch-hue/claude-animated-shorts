# HUMANITY - Episode 1: The Story of Humanity

60 s, 9:16, 1080x1920, 30 fps. Pure Remotion + React + SVG: no stock footage, no static images.
Dark navy 2D night cities, minimalist cartoon people, golden windows and street lights,
animated yellow/white subtitles, English documentary voiceover and an original score.

## Run
```bash
npm install
npm run studio                       # preview
npx remotion render src/index.ts Humanity out/humanity-silent.mp4 --codec h264 --crf 17
# audio is already inside the composition (public/audio.wav); mux if you want it in the file:
ffmpeg -i out/humanity-silent.mp4 -i public/audio.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest out/HUMANITY_ep1.mp4
```

## Layout
| Path | What |
|---|---|
| `src/Humanity.tsx` | Timeline: scene schedule synced to the voice, crossfades with gold light flash, vignette, title and end card |
| `src/scenes/a.tsx` `b.tsx` `c.tsx` | The 10 animated scenes (campfire -> tribe -> village -> ancient city -> sea -> printing -> steam/electricity -> modern city -> windows -> rooftop and rocket) |
| `src/Person.tsx` | The 2D character rig (walk, sit, talk, point, sow, work, dance, cheer, back view; golden rim light) |
| `src/World.tsx` | Sky, stars, fire, lamps, procedural buildings with flickering golden windows, constellations |
| `src/theme.ts` | Palette, parallax camera (`camAt` + `Layer`), easing |
| `src/Subtitles.tsx` | Word-by-word pop-in subtitles, current word yellow |
| `src/phrases.json` | Word timings (generated) |
| `tools/build_audio.py` | Splices the voice with dramatic gaps, builds word timings, synthesizes the score + FX, mixes `public/audio.wav` |
| `public/voice.mp3` | Narration (ElevenLabs, voice "Adrian - Cinematic History Storyteller", model eleven_v4) |

## Re-timing / changing the script
Replace `public/voice.mp3`, update the pause map (`PH`, `CUTS`) in `tools/build_audio.py`, run it, then adjust scene start times in `src/Humanity.tsx`.
