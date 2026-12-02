# cmax-cmd.github.io

My site: my gear, my PC build, small tools and things drawn in characters. Live at **https://cmax-cmd.github.io**.

Plain HTML, CSS and JavaScript. No build step, no framework.

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home: the live ASCII sakura, what's on my desk, links to everything |
| `setup.html` | PC build, peripherals, audio, sim racing, all built from `gear.js` |
| `projects.html` | Every project in one place |
| `now.html` | What I'm building, playing and running this month |
| `sakura.html` | A 3D cherry tree drawn in characters (`#bare` hides the buttons) |
| `ascii-pc.html` | My PC as a spinning ASCII model |
| `keyboard.html` | Keyboard tester with a 75% layout and a typing test |
| `hall-effect.html` | How Hall effect keys and rapid trigger work, interactive |
| `ascii-cam.html` | Webcam or photo to live ASCII art |
| `changelog.html` | This site's git history, read live from GitHub |
| `guestbook.html` | Guestbook on GitHub Discussions (giscus) |
| `making-of.html` | How this site is made: tools, credits, automations |
| `listening.html` | Album wall: top albums of the month, drawn in characters |
| `gaming.html` | Steam library: most played games and hours |
| `mouse.html` | Polling rate, click speed, sensitivity converter |
| `cutout.html` | Removes studio backgrounds from product photos, in the browser |
| `project-sakura.html`, `project-invoices.html` | Write-ups |

## Automation

`.github/workflows/now-feed.yml` runs daily and writes `data/now.json` (recent Steam games, Last.fm listening) for the "Lately" part of the Now page. Set it up in Settings → Secrets and variables → Actions; the details are at the top of `.github/scripts/now-feed.mjs`.

## Editing the gear

Change only `gear.js`. Each item has an `id` (also its link anchor, like `setup.html#mouse`), a name, specs, a note and official product photos in `img/`. The homepage cards and the Setup page update from it.

Product photos are cut out on transparent backgrounds so they sit on the dark cards; the photo cutter page does that.

## Run locally

Any static file server works, for example:

```
python -m http.server 8765
```

Then open http://127.0.0.1:8765/
