import { Queue } from './queue.js';

// Plays a queue of songs. Sends "change" whenever the page should be drawn again,
// "time" as the song moves on, and "problem" when a song can't be played.
export class Player extends EventTarget {
  #audio = new Audio();
  queue = new Queue();

  constructor() {
    super();
    const tell = (name) => () => this.dispatchEvent(new Event(name));
    for (const event of ['play', 'pause', 'volumechange']) this.#audio.addEventListener(event, tell('change'));
    for (const event of ['timeupdate', 'loadedmetadata']) this.#audio.addEventListener(event, tell('time'));
    this.#audio.addEventListener('error', tell('problem'));
    this.#audio.addEventListener('ended', () => {
      if (this.queue.repeat === 'one') this.#start();
      else if (this.queue.step(1)) this.#start();
    });
  }

  get song() { return this.queue.current; }
  get playing() { return !this.#audio.paused; }
  get time() { return this.#audio.currentTime; }
  get duration() { return this.#audio.duration; }
  get volume() { return this.#audio.muted ? 0 : this.#audio.volume; }

  open(songs) {
    this.queue.load(songs);
    if (this.song) this.#load();
  }

  play(song) {
    this.queue.pick(song);
    this.#start();
  }

  toggle() {
    if (this.playing) this.#audio.pause();
    else this.#resume();
  }

  next() {
    if (this.queue.step(1)) this.#start();
  }

  // Goes back to the start of the song first, then to the one before
  previous() {
    if (this.time > 3 || !this.queue.step(-1)) this.seek(0);
    else this.#start();
  }

  seek(seconds) {
    if (Number.isFinite(this.duration)) this.#audio.currentTime = seconds;
  }

  setVolume(volume) {
    this.#audio.muted = false;
    this.#audio.volume = volume;
  }

  toggleMute() {
    if (this.volume > 0) this.#audio.muted = true;
    else this.setVolume(this.#audio.volume || 0.5);
  }

  toggleShuffle() {
    this.queue.toggleShuffle();
    this.dispatchEvent(new Event('change'));
  }

  cycleRepeat() {
    this.queue.cycleRepeat();
    this.dispatchEvent(new Event('change'));
  }

  #load() {
    this.#audio.src = this.song.url;
    this.dispatchEvent(new Event('change'));
    this.dispatchEvent(new Event('time'));
  }

  #start() {
    this.#load();
    this.#resume();
  }

  #resume() {
    // The error event reports a broken file. A refused play() needs no message: the button still says Play.
    this.#audio.play().catch(() => {});
  }
}
