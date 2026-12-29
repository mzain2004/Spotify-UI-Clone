import { Player } from './player.js';
import { formatTime, isPlayable, loadAlbums } from './library.js';

const $ = (id) => document.getElementById(id);
const player = new Player();
let albums = [];
let shown; // the album on the page
let queued; // the album that is playing

function fill(id, item, values) {
  const element = $(id).content.firstElementChild.cloneNode(true);
  for (const [selector, value] of Object.entries(values)) {
    const target = element.querySelector(selector);
    if (target.tagName === 'IMG') target.src = value;
    else target.textContent = value;
  }
  element.item = item;
  return element;
}

function icon(button, name, label) {
  button.querySelector('use').setAttribute('href', `#${name}`);
  button.setAttribute('aria-label', label);
}

function showAlbum(album) {
  shown = album;
  $('cover').src = album.cover;
  $('title').textContent = album.title;
  $('about').textContent = album.description;
  $('length').textContent = describeLength(album.songs);
  document.querySelector('main').style.setProperty('--album', album.colour);
  $('find').value = '';
  drawTracks();
  document.querySelectorAll('#albums button').forEach((button) => {
    if (button.item === album) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  });
}

function describeLength(songs) {
  const playable = songs.filter(isPlayable);
  const minutes = Math.round(playable.reduce((sum, song) => sum + song.duration, 0) / 60);
  const missing = songs.length - playable.length;
  return `${songs.length} songs, ${minutes} min${missing ? `. ${missing} have no audio file` : ''}`;
}

function drawTracks() {
  const words = $('find').value.trim().toLowerCase();
  const songs = shown.songs.filter((song) => song.title.toLowerCase().includes(words));
  $('tracks').replaceChildren(...songs.map((song) => {
    const row = fill('track', song, {
      '.number': shown.songs.indexOf(song) + 1,
      '.name': song.title,
      '.time': isPlayable(song) ? formatTime(song.duration) : 'No audio file',
    });
    row.querySelector('button').disabled = !isPlayable(song);
    return row;
  }));
  $('nothing').hidden = songs.length > 0;
  $('nothing').textContent = `No song here is called “${$('find').value.trim()}”.`;
  drawPlayer();
}

function playSong(song) {
  if (!song || !isPlayable(song)) return;
  if (song === player.song) {
    player.toggle();
    return;
  }
  if (queued !== shown) {
    queued = shown;
    player.queue.load(shown.songs.filter(isPlayable));
  }
  player.play(song);
}

function drawPlayer() {
  const { song, playing, queue, volume } = player;
  document.body.classList.toggle('silent', !song);
  if (!song) return;
  $('now-cover').src = song.cover;
  $('now-title').textContent = song.title;
  $('now-album').textContent = song.album;
  icon($('play'), playing ? 'i-pause' : 'i-play', playing ? 'Pause' : 'Play');
  const here = playing && queued === shown;
  icon($('play-album'), here ? 'i-pause' : 'i-play', `${here ? 'Pause' : 'Play'} ${shown.title}`);
  $('shuffle').setAttribute('aria-pressed', queue.shuffled);
  $('repeat').setAttribute('aria-pressed', queue.repeat !== 'off');
  icon($('repeat'), queue.repeat === 'one' ? 'i-repeat-one' : 'i-repeat',
    { off: 'Repeat', all: 'Repeat, on for all songs', one: 'Repeat, on for this song' }[queue.repeat]);
  icon($('mute'), volume ? 'i-volume' : 'i-muted', volume ? 'Mute' : 'Unmute');
  setRange($('volume'), volume * 100);

  for (const row of $('tracks').children) {
    const current = row.item === song;
    row.classList.toggle('current', current);
    row.classList.toggle('playing', current && playing);
    row.querySelector('button').setAttribute('aria-label', `${current && playing ? 'Pause' : 'Play'} ${row.item.title}`);
  }
  document.title = playing ? `${song.title} | Spotify UI clone` : 'Spotify UI clone';
  drawMediaKeys(song, playing);
}

function setRange(input, percent) {
  input.value = percent;
  input.style.setProperty('--filled', `${percent}%`);
}

let seeking = false;
function drawTime() {
  const { time, duration } = player;
  $('left').textContent = formatTime(duration);
  if (seeking) return;
  $('passed').textContent = formatTime(time);
  setRange($('seek'), (time / duration) * 100 || 0);
  $('seek').setAttribute('aria-valuetext', `${formatTime(time)} of ${formatTime(duration)}`);
}

// Keyboard media keys, headset buttons and the phone's lock screen
function drawMediaKeys(song, playing) {
  if (!('mediaSession' in navigator)) return;
  navigator.mediaSession.metadata = new MediaMetadata({
    title: song.title, album: song.album, artwork: [{ src: new URL(song.cover, location).href }],
  });
  navigator.mediaSession.playbackState = playing ? 'playing' : 'paused';
}

function connect() {
  player.addEventListener('change', drawPlayer);
  player.addEventListener('time', drawTime);
  player.addEventListener('problem', () => {
    $('problem').textContent = `Can't play ${player.song.title}. The file is missing or damaged.`;
    $('problem').hidden = false;
  });
  player.addEventListener('change', () => { if (player.playing) $('problem').hidden = true; });

  $('play').addEventListener('click', () => player.toggle());
  $('next').addEventListener('click', () => player.next());
  $('previous').addEventListener('click', () => player.previous());
  $('shuffle').addEventListener('click', () => player.toggleShuffle());
  $('repeat').addEventListener('click', () => player.cycleRepeat());
  $('mute').addEventListener('click', () => player.toggleMute());
  $('volume').addEventListener('input', (event) => player.setVolume(event.target.value / 100));
  $('seek').addEventListener('input', (event) => {
    seeking = true;
    event.target.style.setProperty('--filled', `${event.target.value}%`);
    $('passed').textContent = formatTime((event.target.value / 100) * player.duration);
  });
  $('seek').addEventListener('change', (event) => {
    seeking = false;
    player.seek((event.target.value / 100) * player.duration);
  });
  $('play-album').addEventListener('click', () => {
    if (queued === shown) player.toggle();
    else playSong(shown.songs.find(isPlayable));
  });
  $('tracks').addEventListener('click', (event) => {
    const row = event.target.closest('li');
    if (row) playSong(row.item);
  });
  $('albums').addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (button) showAlbum(button.item);
  });
  $('find').addEventListener('input', drawTracks);

  document.addEventListener('keydown', (event) => {
    if (event.key !== ' ' || event.target.closest('button, input')) return;
    event.preventDefault();
    player.toggle();
  });

  if ('mediaSession' in navigator) {
    navigator.mediaSession.setActionHandler('previoustrack', () => player.previous());
    navigator.mediaSession.setActionHandler('nexttrack', () => player.next());
  }
}

try {
  albums = await loadAlbums();
  $('albums').replaceChildren(...albums.map((album) => {
    const row = document.createElement('li');
    row.append(fill('album', album, {
      img: album.cover, '.name': album.title, '.about': `Playlist, ${album.songs.length} songs`,
    }));
    return row;
  }));
  connect();
  [shown] = albums;
  queued = shown;
  player.open(queued.songs.filter(isPlayable));
  showAlbum(shown);
  document.body.classList.add('ready');
} catch (error) {
  console.error(error);
  $('problem').textContent = "Can't load the songs. Open the page through a local server, as the README describes.";
  $('problem').hidden = false;
}
