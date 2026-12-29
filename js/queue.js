// Which song plays now and next. No audio and no page here, so it can be tested alone.
export const REPEAT = ['off', 'all', 'one'];

export class Queue {
  #songs = [];
  #order = [];
  #place = 0;
  #random;

  shuffled = false;
  repeat = 'off';

  constructor(random = Math.random) {
    this.#random = random;
  }

  load(songs, startIndex = 0) {
    this.#songs = songs;
    this.#arrange(startIndex);
  }

  get current() {
    return this.#songs[this.#order[this.#place]] ?? null;
  }

  pick(song) {
    this.#arrange(this.#songs.indexOf(song));
  }

  toggleShuffle() {
    this.shuffled = !this.shuffled;
    this.#arrange(this.#order[this.#place] ?? 0);
  }

  cycleRepeat() {
    this.repeat = REPEAT[(REPEAT.indexOf(this.repeat) + 1) % REPEAT.length];
  }

  // Moves on and returns true, or returns false at the end of the list
  step(by) {
    let place = this.#place + by;
    if (this.repeat === 'all') place = (place + this.#order.length) % this.#order.length;
    if (!(place in this.#order)) return false;
    this.#place = place;
    return true;
  }

  // The song that is playing stays put. When shuffling it goes first and the rest are mixed.
  #arrange(currentIndex) {
    this.#order = this.#songs.map((_, index) => index);
    if (this.shuffled) {
      this.#order.splice(currentIndex, 1);
      for (let i = this.#order.length - 1; i > 0; i--) {
        const j = Math.floor(this.#random() * (i + 1));
        [this.#order[i], this.#order[j]] = [this.#order[j], this.#order[i]];
      }
      this.#order.unshift(currentIndex);
    }
    this.#place = Math.max(0, this.#order.indexOf(currentIndex));
  }
}
