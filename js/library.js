// Reads the albums. Each folder in Songs lists its own songs in info.json, so any
// static host works, GitHub Pages included.
const ROOT = 'Songs';

const titleOf = (file) => file.replace(/\.[^.]+$/, '').replaceAll('_', ' ');

async function getJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export async function loadAlbums() {
  const folders = await getJson(`${ROOT}/index.json`);
  return Promise.all(folders.map(async ({ folder }) => {
    const { title, description, colour, songs } = await getJson(`${ROOT}/${folder}/info.json`);
    const cover = `${ROOT}/${folder}/cover.jpg`;
    return {
      title,
      description,
      colour,
      cover,
      songs: await Promise.all(songs.map(async (file) => {
        const url = `${ROOT}/${folder}/${encodeURIComponent(file)}`;
        return { title: titleOf(file), album: title, cover, url, duration: await readDuration(url) };
      })),
    };
  }));
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  return `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;
}

// A song that the browser can't read has no length
export const isPlayable = (song) => Number.isFinite(song.duration);

// Resolves to the length in seconds, or to NaN if the file can't be read
function readDuration(url) {
  return new Promise((resolve) => {
    const audio = new Audio();
    audio.preload = 'metadata';
    audio.onloadedmetadata = () => resolve(audio.duration);
    audio.onerror = () => resolve(NaN);
    audio.src = url;
  });
}
