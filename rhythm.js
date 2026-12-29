// One row per bar, eight slots per bar. l/r tap, L2/R2 hold for two beats,
// x hits both lanes. Each column is a complete arrangement.
const intro = [
  // Easy        Normal      Hard
  ['l...r...', 'l...r...', 'l...r...'],
  ['l...r...', 'l.r...l.', 'l.r.l.r.'],
  ['L2......', 'R2....l.', 'L2....r.'],
];

const phrases = [
  // Call and response
  ['r...l...', 'r.l.r...', 'r..lr.l.'],
  ['r...l...', 'l.r.l...', 'l..rl.r.'],
  ['R2......', 'R2....l.', 'R2..l.r.'],
  ['l...r...', 'l...r.l.', 'l..rlr..'],

  // Offbeats
  ['l.r...l.', 'r..lr.l.', 'x..lr.l.'],
  ['r.l...r.', 'l..rl.r.', 'x..rl.r.'],
  ['l...R1..', 'L1..r.l.', 'L2.r..x.'],
  ['l...r...', 'r.l...r.', 'R2.l..x.'],

  // Breakdown
  ['L3......', 'L3......', 'L3..r.r.'],
  ['r...r...', 'r...r.l.', 'x...r.l.'],
  ['R3......', 'R3......', 'R3..l.l.'],
  ['l...l...', 'l...l.r.', 'x...l.r.'],

  // Reprise
  ['r.l...r.', 'r.l.r.l.', 'r.lr..x.'],
  ['l.r...l.', 'r..lr.l.', 'l.rl..x.'],
  ['R2....l.', 'R2....l.', 'R2.l.l.r'],
  ['r...l...', 'r.l.r.l.', 'l.rl..r.'],
];

const finale = [
  ['l...r...', 'L1..r.l.', 'L2r.r.l.'],
  ['r...l...', 'R1..l.r.', 'R2l.l.r.'],
  ['l.r.l...', 'l.r.l.r.', 'lrlrlr..'],
  ['r...l...', 'l.r.l...', 'x...x...'],
];

const levels = {
  easy:   { column: 0, window: .210, perfect: .095, release: .135 },
  normal: { column: 1, window: .180, perfect: .080, release: .110 },
  hard:   { column: 2, window: .145, perfect: .065, release: .085 },
};

export function makeChart(difficulty, beats = 96, monsterCount = 15) {
  const { column } = levels[difficulty];
  const chart = [];
  // Bar zero belongs to the count-in. Keep the ending if the track is shorter.
  const bars = Math.ceil(beats / 4);
  for (let bar = 1; bar < bars; bar++) {
    const row = intro[bar - 1] ?? finale[bar - bars + finale.length]
      ?? phrases[(bar - 1 - intro.length) % phrases.length];
    const pattern = row[column];
    for (let slot = 0; slot < pattern.length; slot++) {
      const key = pattern[slot];
      const beat = bar * 4 + slot / 2;
      const length = key === 'L' || key === 'R' ? Number(pattern[slot + 1]) : 0;
      if (beat + length > beats - 2) continue;
      for (let lane = 0; lane < 2; lane++) {
        if (key !== 'x' && key.toLowerCase() !== 'lr'[lane]) continue;
        const pass = Math.floor(chart.length / monsterCount);
        const monster = (chart.length + 4 * pass) % monsterCount;
        chart.push({ beat, lane, length, monster });
      }
    }
  }
  return chart;
}

// Leave hits exactly on either boundary valid despite floating-point rounding.
const epsilon = 1e-7;

export class Round {
  score = 0;
  combo = 0;
  bestCombo = 0;
  hits = 0;
  misses = 0;
  perfect = 0;
  strays = 0;

  constructor(chart, secondsPerBeat, difficulty, onEvent = () => {}) {
    this.level = levels[difficulty];
    this.onEvent = onEvent;
    this.notes = chart.map(note => ({
      ...note,
      time: note.beat * secondsPerBeat,
      end: (note.beat + note.length) * secondsPerBeat,
      state: 'waiting',
    }));
  }

  get accuracy() {
    const attempts = this.hits + this.misses + this.strays;
    if (!attempts) return 0;
    return Math.floor((this.hits * 70 + this.perfect * 30) / attempts);
  }

  press(lane, time) {
    this.update(time);
    const note = this.notes.find(n =>
      n.lane === lane && (n.state === 'waiting' || n.state === 'holding'));
    if (note?.state === 'holding') return;
    if (!note || note.time - time > this.level.window + epsilon) {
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
    this.onEvent({ type: 'hold', note, lane, grade });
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
      if (note.state === 'waiting' && note.time + this.level.window < time - epsilon) {
        due.push({ note, at: note.time + this.level.window, grade: null });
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
    if (grade) {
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
    this.onEvent({ type: note.state, note, lane: note.lane, grade });
  }
}
