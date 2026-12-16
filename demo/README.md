# Narrated demo pages

Two pages play a walkthrough of OrganizerHQ Ducky by themselves. Captions sit on the navy bar at the bottom.

| Page | Video | Length |
| --- | --- | --- |
| `/demo/index.html` | Video 1 — the event | ≤ 2:00 |
| `/demo/tech.html` | Video 2 — the partner tech | ≤ 1:40 |

## Download (continuous ~2 min)

| File | What |
| --- | --- |
| [`videos/organizerhq-ducky-demo.mp4`](videos/organizerhq-ducky-demo.mp4) | Continuous event walkthrough (1920×1080, audio + captions) |
| [`videos/organizerhq-ducky-event.mp4`](videos/organizerhq-ducky-event.mp4) | Same recording (canonical Video 1 name) |

Slide player: [`../slides/demo-video.html`](../slides/demo-video.html)

Re-record:

```bash
# Prefer Grok: export XAI_API_KEY=...   (https://console.x.ai/)
node demo/record.mjs --video 1          # continuous event MP4
node demo/record.mjs                    # both videos
```

Without `XAI_API_KEY`, narration is baked with macOS `say` and muxed into the MP4 so the download still has audio.

## Live playback

```bash
npm run start
# open http://127.0.0.1:8080/demo/
```

Press **Start**. Controls: **R** restart, **H** timer, `?scene=N`.

Live pages default to Chrome **Google US English** (rate 0.9). For pre-baked files: `?voice=files&audio=audio/v1`.

## Files

- `player.js` / `player.css` — stage, cursor, captions, iframe actions
- `voice-over-video-1.txt` / `voice-over-video-2.txt` — scripts
- `record.mjs` — bake audio + write MP4s under `videos/`
- `voice-test.html` — short voice sample page
