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
| `keyboard.html` | Keyboard tester with a 75% layout |
| `mouse.html` | Polling rate, click speed, sensitivity converter |
| `cutout.html` | Removes studio backgrounds from product photos, in the browser |
| `project-sakura.html`, `project-invoices.html` | Write-ups |

## Editing the gear

Change only `gear.js`. Each item has an `id` (also its link anchor, like `setup.html#mouse`), a name, specs, a note and official product photos in `img/`. The homepage cards and the Setup page update from it.

Product photos are cut out on transparent backgrounds so they sit on the dark cards; the photo cutter page does that.

## Run locally

Any static file server works, for example:

```
python -m http.server 8765
```

Then open http://127.0.0.1:8765/
