// Midnight Polka Bonanza. The pickup sounds at file time zero, an eighth
// before the first downbeat. Keep the stage pulse on the downbeats.
const markers = [
  [3.5, 0], [4, .222], [8, 2.117], [10, 3.044], [12, 3.992],
  [16, 5.852], [20, 7.708], [24, 9.554], [28, 11.380], [36, 15.050],
  [44, 18.716], [52, 22.380], [60, 26.028], [70, 30.616], [75, 32.920],
  [76, 33.372], [80, 35.194],
  [84, 37.023], [92, 40.682], [104, 46.150], [112, 49.810],
  [116, 51.640], [117, 52.096],
  // Spread the last three attacks by 14 ms either side of the low reply
  // so the first and last hit windows remain separate even on easy.
  [118, 52.540], [119, 53.022],
];
export const timing = { secondsPerBeat: 60 / 127, offset: markers[0][1], markers };

export const bars = [
  // 0:00  Pickup, chimes and the rising horn run.
  ['.......l', '.......l', '.......l'],
  ['r.l.r.l.', 'rlrlrlrl', 'rlrlrlrl'],
  ['rl.rl.r.', 'rl.rl.rl', 'rlrlr.lr'],

  // 0:03.99  Let the kick pass. The high solo starts on the offbeat.
  ['.lr..lr.', '..r.l..r..l.r...', '..l.r..l..r.l..r'],
  ['.l.rL1.r', '.l.rL1.r', '..lr..l.R1....l.'],
  ['.lr..lr.', '..l.r..l..r.l...', '..r.l..r..l.r..l'],
  ['.l....r.l...r...', '.r....l.r.l.r.l.', '.r.l..r.l.r.l.r.'],

  // 0:11.38  Plucked answers, then the short brass fanfare.
  ['l.r.l.r.', 'rlrlrlrl', 'lrlrlrlr'],
  ['l.r.l.R1', 'rlr.lrL1', 'lrlrlrL1'],
  ['.lr.l.r.', '.rlrlrl.', '.rlrlrl.'],
  ['l.r.l.r.', 'rlr.lrlr', 'rlrlrlrl'],

  // 0:18.72  Alternate high and low brass. Leave the two bare kicks open.
  ['lr.l.r.l', 'lrlr.lrl', 'rlrlrlrl'],
  ['.r.l.rL1', '.r.l.rL1', '.r.l.rL1'],

  // 0:22.38  Six quick turns and a held note above the bass.
  ['.r.l.r.l', '.r.l.r.l', '..r..lr..lr..lr.'],
  ['.r.lR1..', '.r.lR1..', '.lr...l.R1l.....'],

  // 0:26.03  The accordion takes over from the bells.
  ['lr.l.r.l', 'lrlrlrlr', 'rlrlrlrl'],
  ['r..l.rl.', 'l..r..l...r.l...', 'r..l..rl..r.l...'],

  // 0:29.70  Two high calls, then the low solo in the stop before the return.
  ['rl..rl.r', 'r.l..r..l.r...l.', 'r.l..r..l.r.l.r.'],
  ['l..rl.r.', 'rl.rlrlr', 'lrlrlrlr'],

  // 0:33.36  The returning horns answer on the other side of each turn.
  ['lr.l.r.l', 'lrlrlrlr', 'lrlrlrlr'],
  ['.r.l.rL1', '.l.r.lR1', '.l.r.lR1'],
  ['.r.l.r.l', '.l.r.l.r', '..l...rl..rl..rl'],
  ['.r.lR1..', '.l.rL1..', '..rl..r.L1r.....'],

  // 0:40.68  Plucked strings and chimes, then the faster flourish.
  ['lr.l.r.l', 'rlrlrlrl', 'lrlrlrlr'],
  ['.r.l.r.l', 'rlrl.rlr', 'lrlr.lrl'],
  ['r.l.r.l.', 'lrl.r.lr', 'r.l.r..lr...l.r.'],

  // 0:46.15  Low brass echoes each stab, then climbs into the final line.
  ['rl.r.l.r', 'lrlr.l.r', 'l.r.l.r...lr..l.'],
  ['l.r.l.r.', 'lrl.rlrl', 'rlrlrlrl'],

  // 0:49.81  Full chords, two gaps and the little low pickup into the last hit.
  ['l.r.l.r.', 'r.l.r.l.', 'r.x.x.l.'],
  ['l.r.lrl.', 'r.l.rlr.', 'x.r.lrl.'],
];
