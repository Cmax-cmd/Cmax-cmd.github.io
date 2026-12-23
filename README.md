# cmax-cmd.github.io

My site: my gear, my PC build, small tools and things drawn in characters. Live at **https://cmax-cmd.github.io**.

Plain HTML, CSS and JavaScript. No build step, no framework.

## Pages

| Page | What it is |
|---|---|
| `index.html` | Home: the live ASCII sakura, what's on my desk, links to everything |
| `work.html` | Automation work: case study numbers, n8n workflows to import (`n8n/`), a savings guess, the contact form |
| `lab.html` | Peripheral lab: results from the testers as a shareable card (`lab.js` adds the lab menu to each tester) |
| `setup.html` | PC build, peripherals, audio, sim racing, all built from `gear.js` |
| `projects.html` | Every project in one place |
| `now.html` | What I'm building, playing and running this month, plus the album wall and my Steam games |
| `sakura.html` | A 3D cherry tree drawn in characters (`#bare` hides the buttons, `?clock` adds the time) |
| `ascii-pc.html` | My PC as a spinning ASCII model |
| `keyboard.html` | Keyboard tester with a 75% layout and a typing test |
| `hall-effect.html` | How Hall effect keys and rapid trigger work, interactive |
| `ascii-cam.html` | Webcam or photo to live ASCII art, and the banner maker |
| `guestbook.html` | Guestbook on GitHub Discussions (giscus) |
| `making-of.html` | How this site is made: tools, credits, automations, and the changelog read live from GitHub |
| `mouse.html` | Polling rate, click speed, sensitivity converter, reaction time |
| `cutout.html` | Removes studio backgrounds from product photos, in the browser |
| `project-sakura.html`, `project-invoices.html` | Write-ups; the invoice one has a sandbox (`sandbox.js`, `vendor/n8n-snippets/`) |

Old pages that were merged (`clock`, `reaction`, `banner`, `listening`, `gaming`, `changelog`, `desk`) are now small redirects, so old links still work.

## Automation

`.github/workflows/now-feed.yml` runs daily and writes `data/now.json` (recent Steam games, Last.fm listening) for the "Lately" part of the Now page. Set it up in Settings → Secrets and variables → Actions; the details are at the top of `.github/scripts/now-feed.mjs`.

## Editing the gear

Change only `gear.js`. Each item has an `id` (also its link anchor, like `setup.html#mouse`), a name, specs, a note and official product photos in `img/`. The homepage cards and the Setup page update from it.

Product photos are cut out on transparent backgrounds so they sit on the dark cards; the photo cutter page does that.

## Keeping pages in step

The menu, footer, `sitemap.xml`, the offline list in `sw.js` and the counts on the Making of page come from `tools/sync.mjs`. After adding, removing or renaming a page:

```
node tools/sync.mjs
```

The Checks workflow runs it with `--check` on every push, plus `tools/sandbox.test.js`.

The contact form posts to the `cmax-now` Cloudflare Worker (`/contact`), which pushes the message to an ntfy.sh topic.

## Run locally

Any static file server works, for example:

```
python -m http.server 8765
```

Then open http://127.0.0.1:8765/
