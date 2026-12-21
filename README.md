# Secret Santa Huddle 2026

A festive welcome screen that swipes into a live Nagios-style incident console, with two party games:
**Riddle Rumble** (team stopwatches) and **Guess the Song**.

```
index.html          the page
css/style.css       all styling
js/config.js        ← everything you'd want to change (songs, rules, teams, alert time)
js/app.js           page logic
js/sound.js         built-in music and sound effects (no files needed)
audio/              your own sounds (optional)
images/posters/     movie posters for Guess the Song (optional)
```

---

## Deploy on GitHub Pages (about 5 minutes)

1. **Unzip** `secret-santa-huddle.zip`. You'll get a folder with `index.html` at the top.
2. **Add your media** (optional; see "Your own songs and posters" below) into `audio/` and `images/posters/`.
3. **Create a repository:** on github.com click **+ → New repository**, name it e.g. `secret-santa-huddle`, choose **Public** (Pages is free for public repos), and click **Create repository**.
4. **Upload the files:** on the new repo page click **uploading an existing file**, then drag in **everything inside** the unzipped folder (`index.html`, `css`, `js`, `audio`, `images`, `.nojekyll`, `README.md`). Not the outer folder itself. Click **Commit changes**.
   - Tip: if `.nojekyll` is hidden on your computer, it's fine to skip it.
5. **Turn on Pages:** go to **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
6. **Wait 1–2 minutes**, then refresh the Pages settings screen. Your link appears at the top:
   `https://<your-github-username>.github.io/secret-santa-huddle/`
7. **To update later:** edit or upload files in the repo (e.g. `js/config.js` with the ✏️ pencil icon) and commit. The site updates in about a minute.

> **Copyright note:** a public repo makes every file in it downloadable by anyone. If you'd rather not publish the
> Bollywood songs and posters, leave them out of the repo and load them on the day from **⚙ Set up songs**
> (files stay on the laptop).

### On the event laptop
- Open the site in **Chrome or Edge**, press **F11** for full screen, and **click once** anywhere (browsers need one click before they play sound).
- Fonts load from Google Fonts, so keep the laptop online.
- Do one full run-through beforehand to check volume and that your songs play.

---

## Running the huddle

| Step | What to do |
| --- | --- |
| Welcome | Click once to start the music. The village lights up as the "smart grid" powers on. |
| Enter | Click **Enter the Huddle** (the only way forward — scrolling, swiping and arrow keys do nothing on the welcome page). The red alert screen and siren play for 3 seconds. |
| Incidents | **Acknowledge** an alert when its activity starts, **Force check** when it's done. Resolving all three plays the celebration. |
| Game 1 | **Rules & stopwatches** → read the rules → **🎺 Let the game begin** (your sound plays once) → **START ALL TIMERS**. |
| Game 2 | **Open game** → ▶ play the tune → **✓ Got it!** reveals song, movie and poster → **♪ Play song** → **Next song**. |
| Santa | Press **X** for Santa's entrance. |

### Keyboard shortcuts (press `?` on the page to see them)

| Key | Action |
| --- | --- |
| M | Mute / unmute everything (also the 🔊 button, bottom-right) |
| C | Carol music on / off |
| S | Silence / re-arm Nagios alarm beeps |
| H | HHH music (`audio/hhh.mp3`, else a party beat) |
| D | Drumroll |
| G / Shift+G | 2-minute game timer / stop it |
| X | Santa entrance |
| Esc | Stop music, close popups |
| B | Back to the welcome screen |
| *Riddle Rumble* | 1–9 start/stop a team · A start all · R reset all |
| *Guess the Song* | Space play tune · Enter got it / play song · → next · ← previous |

---

## Customising

### Riddle Rumble (Game 1)
- **Rules:** click **✏️ Edit rules** in the Rules tab (one rule per line). They're saved in that browser.
  To change the defaults for everyone, edit `riddle.rules` in `js/config.js`.
- **Teams:** **+ Add team** / **−** in the stopwatches tab (up to `maxTeams`, default 12), ✕ on a card removes it,
  click a name to rename. Defaults are in `riddle.teams` and `riddle.teamCount`.
- **Hint penalty:** `riddle.penaltySeconds` (default 10).

### Guess the Song (Game 2)
- **⚙ Set up songs** inside the game: rename, set movie, pick song / tune clip / poster files, set the clip
  start and length, **✕ remove** a song, **+ Add song**. Names and order are saved in that browser;
  picked files last until the page reloads.
- For permanent songs, edit `tunes` in `js/config.js`. Each line is one song:

```js
{ title: "Kajra Re", movie: "Bunty Aur Babli (2005)",
  song: "audio/songs/10-kajra-re.mp3", tune: "", poster: "images/posters/10-kajra-re.jpg",
  clipStart: "0:00", clipSeconds: 8, songFrom: "0:00", songTo: "" }
```

- `clipStart` / `clipSeconds`: the guessing clip. Point it at an **instrumental (no-lyrics)** part. Or set
  `tune` to a ready-cut instrumental clip.
- `songFrom` / `songTo`: the part **♪ Play song** plays after a correct guess (m:ss, e.g. `"0:45"` to `"1:30"`).
  Leave `songTo` empty to play to the end. The music fades out gently at the "to" time.
- All of these can also be set on the day in **⚙ Set up songs** (Clip from, Clip secs, Play from, Play to).

### Your own songs and posters

| File | Used for |
| --- | --- |
| `audio/songs/01-kacchi-kali.mp3` … `10-kajra-re.mp3` | Guess the Song (names listed in `js/config.js`) |
| `images/posters/01-kacchi-kali.jpg` … `10-kajra-re.jpg` | Posters shown after a correct guess |
| `audio/game-begin.mp3` | "Let the game begin" (plays once, from `gameBeginFrom` to `gameBeginTo` in `js/config.js`, or set "play from / to" under the button) |
| `audio/celebration.mp3` | Final "All alerts resolved" screen |
| `audio/hhh.mp3` | HHH music (key H) |

Missing files are fine: built-in tunes play instead, and a styled card replaces a missing poster.
"🎵 change sound/song" links let you swap the begin and celebration sounds on the day.

### Red alert screen
`alert: { seconds: 3, siren: true }` in `js/config.js`.

### Starting fresh
Settings you change on the page (rules, teams, song list) are stored in that browser.
Use **Reset to defaults** in each editor, or open the site in a private window, to go back to `js/config.js`.
