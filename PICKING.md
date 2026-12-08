# Clip Reel: how Claude updates the reel

This file is the rulebook for every update, whether glaveyd says "update my reel" or the nightly scheduled task runs.
Follow it step by step. Edit the "What glaveyd likes" section as you learn from ratings.

## What glaveyd likes

- Interesting tools that are different and functional, novel technology, and clever or unusual ways of doing things.
- Workshop tricks, fabrication methods, engineering explained with real tests, CAD and 3D-printing techniques.
- Less interested in: celebrity, finance drama, politics or anything with no tools, tech or methods in it.

## Whole videos (never cut into clips)

- Channels: **Veritasium**, **Fern**.
- **Cinematic videos**: documentary or travel style, mostly music and visuals, little talking (e.g. Charley Boorman's Japan ride).
- Any channel or style glaveyd marks "Watch in full" in the app (see ratings: `videos[id].full = true`). Treat the channel as full from then on and add it to this list.
- Full videos get `mode: "full"`, a short `why`, and chapter items (`kind: "chapter"`, no end time) at the interesting moments, so glaveyd can jump ahead. Nothing is cut.

## Clipped videos

- First item: the **intro** (`kind: "intro"`), the opening where they set up what the video is about. Usually 20–60 s. Skip sponsor reads and "like and subscribe"; if the video opens with an ad read, start after it. No intro, no intro item.
- Then the picks (`kind: "clip"`), in time order, each 30 s to 4 min, starting a few seconds before the moment and ending when it wraps up. Star (`star: true`) the best 2–4 per video.
- Titles: short and concrete. Descriptions: one line saying what's clever about it.

## Skip

- Members-only or unplayable videos, and videos with nothing glaveyd would like (e.g. celebrity or finance documentaries). List them under `skipped` with the reason.

## Files

- `clips.json` (branch `main`, served at https://glaveyd.github.io/clip-reel/clips.json): `updated`, `source`, `order` (video ids, Watch Later order), `videos` (`{title, channel, mode: "clips"|"full", len, why?}`), `items` (`{id, v, s, e, kind, star, t, d}`; id = `videoId@start`, plus `i` for intros and `c` for chapters), `skipped`.
- `ratings.json` (branch `data`): written by the phone app and the Chrome extension. `clips[itemId] = {r: 1|-1|0, note, at}`, `videos[videoId] = {done, full, r, note, pos, watched, wlRemoved, at}`. Never overwrite it from an old copy; if you edit it, merge by newest `at`.

## Update steps

1. Get the repo: `git clone https://github.com/glaveyd/clip-reel` (after attaching glaveyd/clip-reel with push access), and read `ratings.json` from the `data` branch.
2. Learn from ratings: 👍 / 👎 / notes / "Watch in full". Update "What glaveyd likes" and "Whole videos" above when a pattern is clear (two or more signals, or a note that says so). Don't over-react to one rating.
3. Open https://www.youtube.com/playlist?list=WL in the Claude desktop app's built-in browser (signed in as glaveyd). Scroll to load all, and read each video's id, title and channel.
4. **Remove done videos from Watch Later**: for each video with `done: true` and no `wlRemoved` that is still in Watch Later, open its watch page, click the "Save to playlist" button, find the menu item "Watch later" with `aria-pressed="true"`, click it once, and press Escape. Then set `wlRemoved: true` in ratings.json (merge, newest `at`). Only ever untick Watch later for videos marked done. Never touch other playlists.
5. Sync: drop from `clips.json` every video no longer in Watch Later. Keep videos still there, including their existing items and ids, so ratings stay attached.
6. For each new video: open it, pause it, expand the description, click "Show transcript", and read the segments (`ytd-transcript-segment-renderer` or `transcript-segment-view-model`). Also read the chapters in the description. Decide full vs clips vs skip by the rules above, then write the items.
7. Write `clips.json` (set `updated` to today's date, Perth time), check it parses, then commit and push to `main`. The site and the Chrome extension pick it up within a minute or two.
8. Report briefly: videos added (clips or full), removed, skipped, and any taste changes made.
