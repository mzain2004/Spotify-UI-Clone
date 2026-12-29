# Spotify UI clone

A copy of the Spotify web player's look, with a working music player behind it. Plain HTML, CSS and JavaScript, made for practice. It isn't connected to Spotify.

## Run it

The page loads its songs with `fetch`, so it needs a local server:

```bash
git clone https://github.com/mzain2004/Spotify-UI-Clone.git
cd Spotify-UI-Clone
npx http-server -p 8000
```

Open <http://localhost:8000>. Python's `http.server` also works, but it can't send part of a file, so moving within a song starts it again.

## What works

- Play, pause, previous, next, seek, volume and mute
- Shuffle, and repeat for all songs or for one
- Finding a song in the open playlist
- The space bar, media keys and phone lock-screen controls
- Phone and desktop layouts

Five of the six songs in `Songs/ncs` are blank placeholder files. The page lists them as having no audio.

## Add a playlist

1. Make a folder in `Songs` with the audio files and a square `cover.jpg`.
2. Add an `info.json` with `title`, `description`, `colour` (for the header) and `songs`, a list of file names.
3. Add the folder's name to `Songs/index.json`.

Only add music that you have the right to share.

## How it's built

| File | Job |
| --- | --- |
| `js/queue.js` | Decides what plays next: order, shuffle and repeat |
| `js/player.js` | Plays the queue |
| `js/library.js` | Reads the playlists |
| `js/app.js` | Draws the page and connects the controls |
| `fonts/` | Figtree, under the SIL Open Font License |

Test the queue with Node 18 or newer: `npm test`

## Credits

For educational purposes only. Spotify and its logo are trademarks of Spotify AB. The songs belong to their owners.
