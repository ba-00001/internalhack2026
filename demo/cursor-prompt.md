# Prompt for Cursor: record two narrated demo videos

Paste everything below the line into Cursor (Agent mode).

---

Work in the repo ba-00001/internalhack2026. Make a new branch from the latest `main` named `demo-videos`. Do not push to main. Commits use ba-00001 <124537281+ba-00001@users.noreply.github.com> as author and committer, with no co-author or tool lines. Open a draft pull request when it works.

## Goal

Make two pages that play a narrated demo by themselves, with a voice-over and captions. I open one full screen in Chrome, press Start and record the screen.

- `/demo/index.html`: **Video 1, the event**, 2:00 or less.
- `/demo/tech.html`: **Video 2, the partner tech**, 1:40 or less.

Plain HTML, CSS and JavaScript in `demo/`. Share the player code in `demo/player.js` and `demo/player.css`. No build step, no libraries, no keys. The spoken lines are in `demo/voice-over-video-1.txt` and `demo/voice-over-video-2.txt`. Use them word for word.

## Names

The team is Team Ducky. The app is OrganizerHQ Ducky. Use `brand/ducky-mark.svg` and `brand/ducky-icon.svg` for the logo. Do not use the MLH logo. Say "hackathon" or "hackathons" everywhere. On each last screen write "Built with Cursor". Do not name any other AI coding tool.

## Screen

- 1920 x 1080, 16:9, scaled to fit the window.
- The real app runs in a same-origin iframe. Inside it, hide the walkthrough bar (`.guide`), the simulation bar (`.simbar`) and the Ask Ducky button (`.duckfab`).
- A yellow dot acts as the mouse. It moves smoothly to each control, shows a small ring on click, then the script does the real click. Type text one letter at a time. Scroll a control into view before moving to it.
- Captions at the bottom: navy `#0B1F38` background, white Open Sans, 34 px, two lines at most, showing the sentence being spoken.
- The first and last scene of each video are full navy title screens with the duck. Yellow `#F8B92A` for the main number. Roboto Mono for titles.
- Cut between scenes with a 200 ms fade. No other effects.

## Voice

Use the same voice as my habla365ingles app: the browser's Web Speech API with the voice named **"Google US English"** (lang `en-US`), **rate 0.92, pitch 1**. That app picks it like this: wait for `voiceschanged`, keep voices whose lang starts with `en`, prefer names containing "Google", prefer `en-US`.

- If "Google US English" is missing, stop and show: "Open this page in Google Chrome, online, to get the Google US English voice." Do not switch to another voice silently.
- Speak one sentence per utterance, because Chrome cuts off long text with online voices. Keep a reference to each utterance until it ends, or Chrome may drop its `end` event.
- Speech needs a click first, so nothing plays until I press Start.
- Move to the next scene only when both the speech and the actions are finished.
- In the spoken text only: "Ducky" as "duck-ee", "MLH" as "M L H", ".Tech" as "dot tech". Captions keep the normal spelling.

## Video 1: the event (`/demo/index.html`)

Every `?at=N` link opens a fresh sample after walkthrough step N. All selectors below exist on `main`.

**Scene 1, 0:00 to 0:15. Title.** Show the duck, "241 hackathons", "232 in person", then the app name. Small text: "2026 season, counted from MLH's public schedule".

**Scene 2, 0:15 to 0:33. One application.** Open `/?at=1#/hcm/applications`. Click `.btn[data-act="askChange"][data-field="venueCapacity"]`. In `#dlg`, type "Can the venue confirm a higher limit?" in `#dt` and click "Send to organizer". Set the hash to `#/organizer/application` and click `[data-ui="section"][data-v="venue"]`.

**Scene 3, 0:33 to 0:49. The agenda and her own website.** Open `/?at=5#/organizer/setup`. Click the fourth `[data-act="editSession"]`. Change `#se_t` to "Find a team and snacks". Click "Save session". Point at the website preview on the right when it changes.

**Scene 4, 0:49 to 1:05. One check-in.** Open `/?at=6#/organizer/checkin`. Type "maya" in `#find`, click "Check in". Set the hash to `#/hacker/myhack` and show the three states.

**Scene 5, 1:05 to 1:17. The coach.** Open `/?at=8#/coach/teams`. Scroll slowly through the TideTable brief.

**Scene 6, 1:17 to 1:35. Judging.** Open `/?at=11#/organizer/judging`. Click `[data-act="publishTables"]` and show the room map. Open `/?at=12#/judge/visits`, pick a different team in `#top0`, `#top1` and `#top2`, and click "Turn in and get next set".

**Scene 7, 1:35 to 1:50. People choose the winners.** Open `/?at=14#/organizer/results`. Before the scene, off screen, save the `[data-form="pick"][data-id="c_beginner"]` winner (it has no reason box when the leader is chosen). On screen, in `[data-form="pick"][data-id="c_overall"]`: choose the first team in `#w_c_overall`, type "The live demo was clearer." in `#y_c_overall`, tick all four `[name="ck"]` boxes and click "Save winner". Click `[data-act="announce"]`, then `[data-act="announceYes"]`. Set the hash to `#/hacker/winners`.

**Scene 8, 1:50 to 2:00. Close.** Show the duck, the app name, "internalhackathon2026.vercel.app/try", "Built with Cursor", and small text: "Simulation. People and teams are made up."

## Video 2: the partner tech (`/demo/tech.html`)

All scenes use one page: `/?at=10#/coach/tech` (the project is submitted, so every partner has data). Each partner card has one button per feature: `[data-act="tryPartner"][data-p="<partner>"][data-op="<feature>"]`. After a click, wait for that card's `.presult` box and hold on it for a moment. It says "Live" or "Simulated". Without keys it is Simulated, which is what we want to show.

**Scene 1, 0:00 to 0:10. Title.** The duck, "13 partners", "one app", then the app name. Under it, a tiny row of the partner names: Gemini, ElevenLabs, Grok Bot, Snowflake, MongoDB Atlas, Tiger Data, Vultr, GoDaddy Registry, .Tech, Solana, DEV, DevRelay, Entire. Text only, no logos.

**Scene 2, 0:10 to 0:32. AI.** Click in order: `gemini`/`match`, `grok`/`triage`, `snowflake`/`recap`, `elevenlabs`/`speak`. ElevenLabs without a key uses the browser voice. Mute the app's own speech in the iframe (`speechSynthesis.cancel()` right after the click), so it never talks over the voice-over.

**Scene 3, 0:32 to 0:48. Data.** Click `mongodb`/`checkin`, then `tigerdata`/`arrivals`. Point at the "Check-ins" lines of both results.

**Scene 4, 0:48 to 1:03. Hosting and domains.** Click `vultr`/`health`, `godaddy`/`check`, `dottech`/`check`. Point at the free names in the last two results.

**Scene 5, 1:03 to 1:20. Sharing.** Click `solana`/`badge`, `devrelay`/`release`, `dev`/`draft`, `entire`/`story`.

**Scene 6, 1:20 to 1:30. The fallback.** Scroll back to the top. Move the dot over three "Simulated" labels, one after the other, with a yellow outline on each.

**Scene 7, 1:30 to 1:40. Close.** Show the duck, the app name, "internalhackathon2026.vercel.app/try", "Built with Cursor", and small text: "Simulation. People and teams are made up. No keys were used."

## Timing and controls

- A small timer I can hide with the H key. At the end, print the real length of each scene in the console.
- If a video runs long, shorten the pauses first, then raise the rate, up to 1.0. Never cut sentences.
- Start, Restart (R), hide timer (H). `?scene=4` starts at scene 4, so I can record one scene again.
- A link on each title screen to the other video.

## Recording notes for demo/README.md

The browser voice plays through the computer's speakers, so recording only a Chrome tab misses it. Record the screen with system audio on, for example OBS at 1920 x 1080 and 30 fps. Close notifications first. Record each video in one take; use `?scene=N` to redo one scene and cut it in.

## Check before you finish

1. Run each page in Chrome from start to end with no console errors.
2. Every click works, and every caption matches what is spoken.
3. Video 1 is 2:00 or less, video 2 is 1:40 or less.
4. `npm test` passes (store and connector tests) and `node tests/e2e.js` passes. Do not change anything in `js/` or `connectors/`.
5. Tell me the branch name and how long each scene took.
