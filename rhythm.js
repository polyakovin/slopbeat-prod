import { bars } from './hityao.js?v=0bb6c182ab795fd8ab448bec4ea9c252952c0770';
import { holdWeapons, tapWeapons } from './weapons.js?v=0bb6c182ab795fd8ab448bec4ea9c252952c0770';
import { cast } from './cast.js?v=0bb6c182ab795fd8ab448bec4ea9c252952c0770';

export const monsterLives = 3;

const levels = {
  easy:   { column: 0, early: .260, late: .220, perfect: .095, release: .165 },
  normal: { column: 1, early: .245, late: .200, perfect: .080, release: .140 },
  hard:   { column: 2, early: .230, late: .180, perfect: .065, release: .115 },
};

export function makeChart(difficulty, beats = Infinity, available, patterns = bars) {
  const { column } = levels[difficulty];
  // Keep global sprite indices even if only a few non-adjacent species are unlocked.
  const monsters = cast.flatMap(({ id }, index) =>
    !available || available.creatures.includes(id) ? [index] : []);
  const taps = tapWeapons.filter(id => !available || available.arsenal.includes(id));
  const holds = holdWeapons.filter(id => !available || available.arsenal.includes(id));
  const chart = [];
  let tapIndex = 0, holdIndex = 0;
  // The first four beats are reserved for the count-in.
  for (const [index, row] of patterns.entries()) {
    const bar = index + 1;
    const pattern = row[column];
    // A bar can use eighths or sixteenths for syncopated syllables.
    const slotBeats = 4 / pattern.length;
    for (let slot = 0; slot < pattern.length; slot++) {
      const key = pattern[slot];
      const beat = bar * 4 + slot * slotBeats;
      const length = key === 'L' || key === 'R' ? Number(pattern[slot + 1]) : 0;
      if (beat + length > beats - 2) continue;
      for (let lane = 0; lane < 2; lane++) {
        if (key !== 'x' && key.toLowerCase() !== 'lr'[lane]) continue;
        const monster = monsters[chart.length % monsters.length];
        const weapon = length
          ? holds[holdIndex++ % holds.length]
          : taps[tapIndex++ % taps.length];
        chart.push({ beat, lane, length, weapon, monster });
      }
    }
  }
  return chart;
}

// Leave hits exactly on either boundary valid despite floating-point rounding.
const epsilon = 1e-7;
const pending = note => note.state === 'waiting' || note.state === 'holding';

export class Round {
  score = 0;
  combo = 0;
  bestCombo = 0;
  hits = 0;
  misses = 0;
  perfect = 0;
  strays = 0;
  targets = [];
  #monsters;
  #nextId = 0;
  #pair = [];

  constructor(chart, { secondsPerBeat, offset }, difficulty, onEvent = () => {}) {
    this.secondsPerBeat = secondsPerBeat;
    this.offset = offset;
    this.level = levels[difficulty];
    this.onEvent = onEvent;
    // The chart supplies a spawn order. Missing a weapon never skips a monster.
    this.#monsters = chart.map(note => note.monster);
    this.notes = chart.map(({ monster, ...note }) => ({
      ...note,
      time: offset + note.beat * secondsPerBeat,
      end: offset + (note.beat + note.length) * secondsPerBeat,
      state: 'waiting',
    }));
    this.#prepareTargets();
  }

  targetFor(lane) {
    return this.targets.find(target => target.lane === lane) ?? this.targets[0];
  }

  #spawn(lane) {
    const id = this.#nextId++;
    return { id, monster: this.#monsters[id], lane, lives: monsterLives };
  }

  #prepareTargets() {
    const first = this.notes.find(pending);
    if (!first) return;
    const other = this.notes.find(note => note.lane !== first.lane && pending(note)
      && (note.time <= first.end || note.state === 'holding'));

    // Both survivors stay in their lanes until one loses its last life.
    if (other) this.#pair = [first, other];
    if (this.targets.length === 2) return;

    const current = this.targets[0];
    // Don't move a held target or the second half of a chord between presses.
    if (!other && current && this.#pair.includes(first)) return;

    const lane = other ? current?.lane ?? first.lane : null;
    if (current?.lane !== lane) {
      // Attacks already in flight still refer to the previous position.
      this.targets = [current ? { ...current, lane } : this.#spawn(lane)];
    }
    if (other) this.targets.push(this.#spawn(1 - lane));
  }

  beatAt(time) {
    return (time - this.offset) / this.secondsPerBeat;
  }

  get accuracy() {
    const attempts = this.hits + this.misses + this.strays;
    if (!attempts) return 0;
    return Math.floor((this.hits * 70 + this.perfect * 30) / attempts);
  }

  press(lane, time) {
    // Ignore the count-in up to the same inclusive boundary as any other note.
    const early = this.level.early + epsilon;
    if (!this.notes.length || this.notes[0].time - time > early) return;
    this.update(time);
    const note = this.notes.find(n => n.lane === lane && pending(n));
    if (note?.state === 'holding') return;
    if (!note || note.time - time > early) {
      this.strays++;
      this.combo = 0;
      this.score = Math.max(0, this.score - 30);
      this.onEvent({ type: 'stray', note: null, lane, grade: null });
      return;
    }
    const grade = Math.abs(note.time - time) <= this.level.perfect + epsilon ? 'perfect' : 'good';
    if (!note.length) {
      this.#resolve(note, grade);
      return;
    }
    note.state = 'holding';
    note.grade = grade;
    this.#prepareTargets();
    this.onEvent({ type: 'hold', note, lane, grade, target: this.targetFor(lane) });
  }

  release(lane, time) {
    this.update(time);
    const note = this.notes.find(n => n.lane === lane && n.state === 'holding');
    if (!note) return;
    this.#resolve(note, note.end - time <= this.level.release + epsilon ? note.grade : null);
  }

  update(time) {
    // After a slow frame, settle by deadline rather than by onset. A short tap
    // in the other lane may have expired before a long hold finishes.
    const due = [];
    for (const note of this.notes) {
      if (note.time > time) break;
      if (note.state === 'waiting' && note.time + this.level.late < time - epsilon) {
        due.push({ note, at: note.time + this.level.late, grade: null });
      } else if (note.state === 'holding' && note.end <= time + epsilon) {
        due.push({ note, at: note.end, grade: note.grade });
      }
    }
    due.sort((a, b) => a.at - b.at);
    for (const {note, grade} of due) this.#resolve(note, grade);
  }

  suspend() {
    let rewindTo = Infinity;
    for (const note of this.notes) {
      if (note.state !== 'holding') continue;
      rewindTo = Math.min(rewindTo, note.time);
      note.state = 'waiting';
      delete note.grade;
    }
    return rewindTo;
  }

  #resolve(note, grade) {
    const target = this.targetFor(note.lane);
    let survivor;
    if (grade) {
      target.lives--;
      if (!target.lives) {
        this.targets = this.targets.filter(t => t !== target);
        survivor = this.targets[0];
      }
      note.state = 'hit';
      this.hits++;
      if (grade === 'perfect') this.perfect++;
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const base = grade === 'perfect' ? 100 : 70;
      const streak = 1 + Math.min(10, Math.floor(this.combo / 10)) / 10;
      this.score += Math.round(base * (note.length ? 1.5 : 1) * streak);
    } else {
      note.state = 'miss';
      this.misses++;
      this.combo = 0;
    }
    this.#prepareTargets();
    // The next hit may land before this one's animation has finished.
    this.onEvent({ type: note.state, note, lane: note.lane, grade, target, survivor,
      lives: target.lives, defeated: target.lives === 0 });
  }
}
