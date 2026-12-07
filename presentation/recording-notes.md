# FranchiseDunia — Recording & Production Notes

## Capture & Synthesis Method
- **Live Browser Capture:** Real running application at `http://localhost:3000` driven via Chrome Headless DevTools Protocol (`1440x810` desktop viewport + `390x844` mobile check) with WebGL 3D rendering active (`--enable-webgl --use-gl=angle --use-angle=swiftshader`).
- **Narration Audio:** Generated via macOS speech synthesis (`/usr/bin/say`, voice `Daniel`, `en_GB`, rate `172` wpm, `LEI16@44100` uncompressed WAV) synchronized per storyboard segment (`part1` through `part8`).
- **Background Underscore Audio:** Royalty-free warm harmonic Cmaj9 ambient pad generated deterministically with `ffmpeg` (`aevalsrc`), low-pass filtered (`620 Hz`), and mixed cleanly underneath loudness-normalized narration (`loudnorm I=-16 TP=-1.5`).
- **Subtitles:** Time-aligned SRT captions (`subtitles.srt`) burned into the video stream (`MarginV=24`, crisp readable contrast) and provided alongside as a standalone file.
- **Note on Voiceover Generation:** Voiceover uses locally synthesized macOS speech (`Daniel` neural/system voice) rather than a paid cloud studio voice API (per constraint avoiding external paid services). For commercial broadcast, `voiceover-script.md` and `subtitles.srt` allow dropping in an upgraded studio voice track directly if desired.

## Deliverables in `presentation/`
1. `franchisedunia-investor-demo.mp4` — Full 8-part synchronized 16:9 product demonstration video with narration, ambient audio, and subtitles.
2. `voiceover-script.md` — Complete business-oriented executive script (zero technical jargon).
3. `subtitles.srt` — Time-synced subtitle file aligned to audio segment durations.
4. `storyboard.md` — Visual sequence & route mapping across all 8 sections.
5. `screenshots/` — High-resolution screenshots from desktop (`1440x810`) and mobile (`390x844`) captures.
6. `recording-notes.md` — This production summary.
