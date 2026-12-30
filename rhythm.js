import { bars } from './hityao.js?v=a29f93a0434690269446add81176ae787e6eede3';
import { holdWeapons, tapWeapons } from './weapons.js?v=a29f93a0434690269446add81176ae787e6eede3';
import { cast } from './cast.js?v=a29f93a0434690269446add81176ae787e6eede3';

export const monsterLives = 3;
export const countInBeats = 3;

const levels = {
  easy:   { column: 0, early: .260, late: .220, perfect: .095, release: .165 },
  normal: { column: 1, early: .245, late: .200, perfect: .080, release: .140 },
  hard:   { column: 2, early: .230, late: .180, perfect: .065, release: .115 },
};

// For recordings with tempo drift, interpolate between measured [beat, second]
// pairs. Read the same segments in reverse to get the pulse at playback time.
function interpolate(markers, value, from, to) {
  let i = 1;
  while (i < markers.length - 1 && value > markers[i][from]) i++;
  const a = markers[i - 1], b = markers[i];
  const fraction = (value - a[from]) / (b[from] - a[from]);
  return a[to] + fraction * (b[to] - a[to]);
}

export function timeAt({ markers, offset, secondsPerBeat }, beat) {
  return markers ? interpolate(markers, beat, 0, 1) : offset + beat * secondsPerBeat;
}

export function beatAt({ markers, offset, secondsPerBeat }, time) {
  return markers ? interpolate(markers, time, 1, 0) : (time - offset) / secondsPerBeat;
}

export function makeChart(difficulty, beats = Infinity, available, patterns = bars, previousHolds) {
  const { column } = levels[difficulty];
  // Keep global sprite indices even if only a few non-adjacent species are unlocked.
  const monsters = cast.flatMap(({ id }, index) =>
    !available || available.creatures.includes(id) ? [index] : []);
  const taps = tapWeapons.filter(id => !available || available.arsenal.includes(id));
  const holds = holdWeapons.filter(id => !available || available.arsenal.includes(id));
  // Short charts have fewer holds than the full arsenal. Give unused tools the next turn.
  if (previousHolds) holds.sort((a, b) => Number(previousHolds.has(a)) - Number(previousHolds.has(b)));
  const chart = [];
  let tapIndex = 0, holdIndex = 0;
  for (const [bar, row] of patterns.entries()) {
    const pattern = row[column];
    // A bar can use eighths, triplets or sixteenths for syncopated syllables.
    for (let slot = 0; slot < pattern.length; slot++) {
      const key = pattern[slot];
      const beat = (bar * pattern.length + slot) * 4 / pattern.length;
      const action = key.toLowerCase();
      if (action !== 'l' && action !== 'r' && action !== 'x') continue;
      const length = key === action ? 0 : Number(pattern[slot + 1]);
      if (beat + length > beats - 2) continue;
      for (let lane = 0; lane < 2; lane++) {
        if (action !== 'x' && action !== 'lr'[lane]) continue;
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
const lateTapGrace = .080;
const holdWindup = .100;
const pending = note => note.state === 'waiting' || note.state === 'holding';
const points = (base, combo) => Math.round(base * (1 + Math.min(10, Math.floor(combo / 10)) / 10));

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
  #gap = null;
  #expiredAt = [-Infinity, -Infinity];

  constructor(chart, timing, difficulty, onEvent = () => {}) {
    this.timing = timing;
    this.secondsPerBeat = timing.secondsPerBeat;
    this.level = levels[difficulty];
    this.onEvent = onEvent;
    // The chart supplies a spawn order. Missing a weapon never skips a monster.
    this.#monsters = chart.map(note => note.monster);
    this.notes = chart.map(({ monster, ...note }) => ({
      ...note,
      time: timeAt(timing, note.beat),
      end: timeAt(timing, note.beat + note.length),
      state: 'waiting',
    }));
    this.startTime = -countInBeats * this.secondsPerBeat;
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
    return beatAt(this.timing, time);
  }

  get accuracy() {
    const attempts = this.hits + this.misses + this.strays;
    if (!attempts) return 0;
    return Math.floor((this.hits * 70 + this.perfect * 30) / attempts);
  }

  activeNote(lane, time) {
    return this.notes.find(n => n.lane === lane && pending(n) && n.time - time <= this.level.early + epsilon);
  }

  press(lane, time) {
    // Ignore the count-in up to the same inclusive boundary as any other note.
    if (!this.notes.length || this.notes[0].time - time > this.level.early + epsilon) return;
    this.update(time);
    const note = this.activeNote(lane, time);
    if (note?.state === 'holding') return;
    const expiredAt = this.#expiredAt[lane];
    this.#expiredAt[lane] = -Infinity;
    if (!note) {
      // A pickup can open its hit window while the last countdown digit is still visible.
      if (time < 0) return;
      // Never penalize a single late attempt twice. A playable note wins first.
      if (time <= expiredAt + lateTapGrace + epsilon) return;
      this.#gap = null;
      this.strays++;
      this.combo = 0;
      this.score = Math.max(0, this.score - 30);
      this.onEvent({ type: 'stray', note: null, lane, grade: null });
      return;
    }
    if (this.#gap?.note === note) {
      // The other hand caught up while its original window was still open.
      this.combo += this.#gap.combo;
      this.score += this.#gap.bonus;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.#gap = null;
    }
    const grade = Math.abs(note.time - time) <= this.level.perfect + epsilon ? 'perfect' : 'good';
    if (!note.length) {
      this.#resolve(note, grade);
      return;
    }
    note.state = 'holding';
    note.grade = grade;
    this.#prepareTargets();
    const target = this.targetFor(lane);
    // Replaying a suspended hold must keep its original damage budget.
    note.startLives ??= target.lives;
    note.drainStart = Math.max(note.time, time + holdWindup);
    this.onEvent({ type: 'hold', note, lane, grade, target, beforeLives: target.lives });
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
      } else if (note.state === 'holding') {
        if (note.end <= time + epsilon) due.push({ note, at: note.end, grade: note.grade });
        else if (time > note.drainStart) this.#drain(note, time);
      }
    }
    due.sort((a, b) => a.at - b.at);
    for (const {note, grade, at} of due) this.#resolve(note, grade, at);
  }

  #drain(note, time) {
    // Fit the windup into the first beat, then follow the song clock exactly.
    const firstBeat = timeAt(this.timing, note.beat + 1);
    const beats = time < firstBeat
      ? (time - note.drainStart) / (firstBeat - note.drainStart)
      : this.beatAt(time) - note.beat;
    const target = this.targetFor(note.lane);
    // Spread the remaining health over the tail so it cannot hit the next monster.
    const damage = Math.min(note.startLives, note.length) * beats / note.length;
    target.lives = Math.min(target.lives, note.startLives - damage);
  }

  suspend() {
    this.#expiredAt.fill(-Infinity);
    let rewindTo = Infinity;
    for (const note of this.notes) {
      if (note.state !== 'holding') continue;
      rewindTo = Math.min(rewindTo, note.time);
      note.state = 'waiting';
      delete note.grade;
    }
    return rewindTo;
  }

  #resolve(note, grade, deadline) {
    const expiredAt = grade ? undefined : deadline;
    const target = this.targetFor(note.lane);
    const beforeLives = target.lives;
    let survivor;
    if (grade) {
      // A release on a beat boundary can leave a floating-point sliver.
      const remaining = note.length ? note.startLives - note.length : beforeLives - 1;
      target.lives = remaining > epsilon ? remaining : 0;
      if (!target.lives) {
        this.targets = this.targets.filter(t => t !== target);
        survivor = this.targets[0];
      }
      note.state = 'hit';
      this.hits++;
      if (grade === 'perfect') this.perfect++;
      const base = (grade === 'perfect' ? 100 : 70) * (note.length ? 1.5 : 1);
      // Only the opposite lane can still have an earlier open window.
      // Start a fresh streak now, keeping the old bonus conditional on that tap.
      const earlier = !note.length && this.notes.find(n => n.state === 'waiting' && n.time < note.time);
      if (earlier) {
        this.#gap = { note: earlier, combo: this.combo, bonus: points(base, this.combo + 1) - base };
        this.combo = 0;
      }
      this.combo++;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      this.score += points(base, this.combo);
    } else {
      note.state = 'miss';
      this.misses++;
      if (expiredAt != null) this.#expiredAt[note.lane] = expiredAt;
      if (this.#gap?.note !== note) this.combo = 0;
      this.#gap = null;
    }
    this.#prepareTargets();
    // The next hit may land before this one's animation has finished.
    this.onEvent({ type: note.state, note, lane: note.lane, grade, target, survivor, expiredAt,
      beforeLives, lives: target.lives, defeated: target.lives === 0 });
  }
}
