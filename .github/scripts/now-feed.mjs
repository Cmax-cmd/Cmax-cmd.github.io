// Builds data/now.json for the Now page from Steam and Last.fm. Runs in a GitHub Action (Node 20, built-in fetch).
//
// Set these in the repo: Settings → Secrets and variables → Actions
//   secrets:   STEAM_API_KEY  (https://steamcommunity.com/dev/apikey)
//              LASTFM_API_KEY (https://www.last.fm/api/account/create)
//   variables: STEAM_ID       (your 17-digit SteamID64; the Steam profile's "Game details" must be public)
//              LASTFM_USER    (your Last.fm username; Spotify can scrobble to Last.fm in its settings)
// Either source can be left out. With neither, nothing is written.

import { readFile, writeFile, mkdir } from "node:fs/promises";

const env = process.env;
const out = {};

async function getJson(url) {
  const res = await fetch(url, { headers: { "user-agent": "cmax-now-feed" } });
  if (!res.ok) throw new Error(`${new URL(url).host} answered ${res.status}`);
  return res.json();
}

// tools that run in the background, not games: Wallpaper Engine, Lossless Scaling
const NOT_GAMES = new Set([431960, 993090]);

if (env.STEAM_API_KEY && env.STEAM_ID) {
  try {
    const j = await getJson(`https://api.steampowered.com/IPlayerService/GetRecentlyPlayedGames/v1/?key=${env.STEAM_API_KEY}&steamid=${env.STEAM_ID}&count=3&format=json`);
    const games = (j.response?.games ?? []).filter((g) => !NOT_GAMES.has(g.appid)).map((g) => ({ name: g.name, hours: Math.round((g.playtime_2weeks ?? 0) / 6) / 10 }));
    if (games.length) out.playing = games;
    // the whole library, for the gaming page: most played games and the totals
    const lib = await getJson(`https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/?key=${env.STEAM_API_KEY}&steamid=${env.STEAM_ID}&include_appinfo=1&format=json`);
    const owned = (lib.response?.games ?? []).filter((g) => !NOT_GAMES.has(g.appid));
    if (owned.length) out.games = {
      count: owned.length,
      totalHours: Math.round(owned.reduce((s, g) => s + (g.playtime_forever ?? 0), 0) / 60),
      top: owned.filter((g) => g.playtime_forever > 0).sort((a, b) => b.playtime_forever - a.playtime_forever).slice(0, 10)
        .map((g) => ({ name: g.name, appid: g.appid, hours: Math.round(g.playtime_forever / 6) / 10 })),
    };
  } catch (e) { console.log(`::warning title=Steam skipped::${e.message}`); }
}

if (env.LASTFM_API_KEY && env.LASTFM_USER) {
  const base = `https://ws.audioscrobbler.com/2.0/?api_key=${env.LASTFM_API_KEY}&user=${encodeURIComponent(env.LASTFM_USER)}&format=json`;
  try {
    const top = await getJson(`${base}&method=user.gettopartists&period=7day&limit=3`);
    const artists = (top.topartists?.artist ?? []).map((a) => a.name);
    const recent = await getJson(`${base}&method=user.getrecenttracks&limit=1`);
    const t = [].concat(recent.recenttracks?.track ?? [])[0];
    if (artists.length || t) out.listening = { topArtists: artists, lastTrack: t ? { name: t.name, artist: t.artist?.["#text"] ?? "" } : null };
  } catch (e) { console.log(`::warning title=Last.fm skipped::${e.message}`); }
}

// Spotify, if Last.fm isn't used. Needs a refresh token with the scopes
// user-read-recently-played and user-top-read (one-time login, see spotify-login.ps1 in the README).
if (!out.listening && env.SPOTIFY_CLIENT_ID && env.SPOTIFY_CLIENT_SECRET && env.SPOTIFY_REFRESH_TOKEN) {
  try {
    const tok = await fetch("https://accounts.spotify.com/api/token", {
      method: "POST",
      headers: {
        authorization: "Basic " + Buffer.from(`${env.SPOTIFY_CLIENT_ID}:${env.SPOTIFY_CLIENT_SECRET}`).toString("base64"),
        "content-type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ grant_type: "refresh_token", refresh_token: env.SPOTIFY_REFRESH_TOKEN }),
    }).then(async (r) => {
      if (r.ok) return r.json();
      // Spotify's reason, e.g. invalid_client or invalid_grant (never contains the secrets)
      const why = await r.json().catch(() => ({}));
      throw new Error(`token answered ${r.status}: ${why.error ?? "?"} ${why.error_description ?? ""}`.trim());
    });
    const api = (path) => fetch("https://api.spotify.com/v1" + path, { headers: { authorization: "Bearer " + tok.access_token } })
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(path + " answered " + r.status))));
    const top = await api("/me/top/artists?time_range=short_term&limit=3");
    const recent = await api("/me/player/recently-played?limit=1");
    const t = recent.items?.[0]?.track;
    const artists = (top.items ?? []).map((a) => a.name);
    // the 300 px cover: sharp enough for 56 columns of characters, small enough to load fast
    const cover = t ? [...(t.album?.images ?? [])].sort((a, b) => a.width - b.width).find((i) => i.width >= 300)?.url ?? t.album?.images?.[0]?.url : null;
    if (artists.length || t) out.listening = { topArtists: artists, period: "month", lastTrack: t ? {
      name: t.name, artist: t.artists.map((a) => a.name).join(", "), album: t.album?.name ?? "",
      cover: cover ?? null, url: t.external_urls?.spotify ?? null } : null };
    // top albums of the last month, for the album wall: the albums behind the most played tracks
    const tracks = await api("/me/top/tracks?time_range=short_term&limit=50");
    const seen = new Set(), albums = [];
    for (const tr of tracks.items ?? []) {
      const al = tr.album;
      if (!al || seen.has(al.id)) continue;
      seen.add(al.id);
      albums.push({
        album: al.name, artist: al.artists.map((a) => a.name).join(", "),
        cover: [...(al.images ?? [])].sort((a, b) => a.width - b.width).find((i) => i.width >= 300)?.url ?? al.images?.[0]?.url ?? null,
        url: al.external_urls?.spotify ?? null,
      });
      if (albums.length === 12) break;
    }
    if (albums.length && out.listening) out.listening.topAlbums = albums;
  } catch (e) { console.log(`::warning title=Spotify skipped::${e.message}`); }
}

// the newest guestbook note (giscus keeps them as GitHub Discussions in this repo), for the homepage
if (env.GITHUB_TOKEN && env.GITHUB_REPOSITORY) {
  try {
    const [o, n] = env.GITHUB_REPOSITORY.split("/");
    const query = "query($o:String!,$n:String!){repository(owner:$o,name:$n){discussions(first:10,orderBy:{field:UPDATED_AT,direction:DESC}){nodes{comments(last:1){nodes{createdAt bodyText author{login}}}}}}}";
    const r = await fetch("https://api.github.com/graphql", {
      method: "POST", headers: { authorization: `bearer ${env.GITHUB_TOKEN}`, "content-type": "application/json" },
      body: JSON.stringify({ query, variables: { o, n } }),
    });
    const notes = ((await r.json()).data?.repository?.discussions?.nodes ?? []).flatMap((d) => d.comments.nodes)
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const g = notes[0];
    if (g) out.guestbook = { by: g.author?.login ?? "someone", text: g.bodyText.replace(/\s+/g, " ").trim().slice(0, 140), at: g.createdAt };
  } catch (e) { console.log(`::warning title=Guestbook skipped::${e.message}`); }
}

// one line on the run page saying what was set up and what came back (names only, never values)
const has = (...k) => k.every((x) => env[x]);
console.log(`::notice title=Now feed::Steam ${has("STEAM_API_KEY", "STEAM_ID") ? "set up" : "not set up"}, ` +
  `Last.fm ${has("LASTFM_API_KEY", "LASTFM_USER") ? "set up" : "not set up"}, ` +
  `Spotify ${has("SPOTIFY_CLIENT_ID", "SPOTIFY_CLIENT_SECRET", "SPOTIFY_REFRESH_TOKEN") ? "set up" : "not set up"}. ` +
  `Got ${out.playing?.length ?? 0} recent games, ${out.games?.count ?? 0} in the library, ${out.listening?.topArtists?.length ?? 0} artists, ${out.listening?.topAlbums?.length ?? 0} albums, ${out.listening?.lastTrack ? "a" : "no"} last track.`);

if (!out.playing && !out.listening) { console.log("Nothing to write (no sources configured or reachable)."); process.exit(0); }

// only rewrite the file when the content changed, so the repo doesn't get a commit every day
let previous = {};
try { previous = JSON.parse(await readFile("data/now.json", "utf8")); } catch {}
const { updated, ...prevContent } = previous;
if (JSON.stringify(prevContent) === JSON.stringify(out)) { console.log("No change."); process.exit(0); }

await mkdir("data", { recursive: true });
await writeFile("data/now.json", JSON.stringify({ updated: new Date().toISOString(), ...out }, null, 2) + "\n");
console.log("Wrote data/now.json:", JSON.stringify(out));
