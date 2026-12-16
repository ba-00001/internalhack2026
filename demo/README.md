# Narrated demo pages

Two pages play a walkthrough of OrganizerHQ Ducky by themselves. Voice-over is the browser's Google US English voice. Captions sit on the navy bar at the bottom.

| Page | Video | Length |
| --- | --- | --- |
| `/demo/index.html` | Video 1 — the event | 2:00 or less |
| `/demo/tech.html` | Video 2 — the partner tech | 1:40 or less |

Serve the repo from its root so the iframe is same-origin:

```bash
npm run start
# or: python3 -m http.server 8000
```

Open `http://127.0.0.1:8080/demo/` or `http://127.0.0.1:8080/demo/tech.html` in Google Chrome, online. The page needs the voice named Google US English. Press **Start**. Nothing speaks before that click.

## Recording

The browser voice plays through the computer's speakers, so recording only a Chrome tab misses it. Record the screen with system audio on, for example OBS at 1920 x 1080 and 30 fps. Close notifications first. Record each video in one take. Use `?scene=N` (1-based) to redo one scene and cut it in. Start is still required.

Controls:

- **Start** — begins speech and playback
- **Restart** button, or **R**
- **H** — hide or show the on-screen timer

## Files

- `player.js` / `player.css` — shared stage, cursor, captions, and iframe actions
- `voice-over-video-1.txt` / `voice-over-video-2.txt` — one spoken sentence per line, grouped by scene
