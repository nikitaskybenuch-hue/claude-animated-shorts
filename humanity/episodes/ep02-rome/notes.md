# Episode 2 production notes (How Rome Built an Empire)

- Composition `Episode2Rome` (1080x1920, 30 fps, 2555 frames = 85.17 s). Code: `src/ep02rome/`. Assets: `public/ep02rome/` (voice.mp3, audio.wav). Build: `python3 tools/ep02rome/build.py` (timeline, subtitle pages, score, SFX, mix).
- Voice: ElevenLabs "Adrian - Cinematic History Storyteller", model eleven_v4, ONE take (81.0 s). Years were written out as spoken words ("seven fifty-three B.C.") to control the reading; the subtitle builder merges them back into "753 BC".
- Pacing: the take was slow (about 2.2 words/s), so the voice got a pitch-preserving tempo lift of 7% (ffmpeg atempo 1.07) -> 75.7 s, plus about 5 s of dramatic pauses (before the empire reveal, after "in a single day", at the Rubicon, 1.2 s of silence after "Ides of March"). All word times come from a real transcription of the take, scaled by 1/1.07.
- Deliberately NOT in the narration: the name "Cannae" (pronunciation risk), Romulus and Remus (legend), any quotation (e.g. "the die is cast"), casualty figures, Pax Romana, population estimates, the "salted earth" myth.
- On screen, dates appear as year captions (753 BC, 509 BC, 264 BC, 146 BC, 49 BC, 27 BC, 117 AD) and the map shows coarse territory hulls (stylised, not exact borders): Italy 264 BC; + islands, Spain strip, Africa, Greece 146 BC; + Gaul etc. 44 BC; empire at its height 117 AD.
- Violence is shown only as silhouettes, dust, fire and lights going out. The assassination is implied (lights die, a laurel wreath falls to the steps); nothing graphic.
- Cast reuse: `Person` rig extended backward-compatibly with `crest`/`laurel` hair and `toga`/`armor` outfits. Episode 1 renders were re-verified byte-identical after the change (see release log).
- Lesson recorded in the style guide: pass scene-local time to the camera (see humanity-visuals "Camera timing rule").
