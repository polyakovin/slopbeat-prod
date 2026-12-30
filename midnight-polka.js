// Midnight Polka Bonanza. The pickup sounds at file time zero, an eighth
// before the first downbeat. Keep the stage pulse on the downbeats.
const markers = [
  [3.5, 0], [4, .222], [8, 2.117], [10, 3.044], [12, 3.992],
  [16, 5.852], [20, 7.708], [24, 9.554], [28, 11.380], [36, 15.050],
  [44, 18.716], [52, 22.380], [60, 26.028], [70, 30.616], [75, 32.920],
  [76, 33.372], [80, 35.194],
  [84, 37.023], [92, 40.682], [104, 46.150], [112, 49.810],
  [116, 51.640], [117, 52.092],
  // Spread the last three attacks by 14 ms either side of the low reply
  // so the first and last hit windows remain separate even on easy.
  [118, 52.540], [119, 53.022],
];
export const timing = { secondsPerBeat: 60 / 127, offset: markers[0][1], markers };

// A short pickup and its accented answer, twice over the silent downbeats.
const call = ['.rl..rl.', '.rl..rl.', '..r.l..r..l.r..l'];

// Let the player recognise the return by touch. On normal the low brass
// answers three times on the left, then the high note sustains on the right.
// Play the six fast turns in pairs, leaving the kick between turns alone.
const refrain = [
  ['r.l..l.r', 'r.r.rlrl', 'x.x.rlrl'],
  ['.l.r.lR1', '.l.l.lR1', '.l.l.lR1'],
  ['.l.r.l.r', '.l.l.r.r', '..l..rl...r..lr.'],
  ['.l.rL1..', '.l.lR1..', '..l...l.R1l.....'],
];

// The bright offbeats of the plucked interlude return after the second chorus.
const plucked = ['lr.l...l', 'lr.r.l.l', 'lr.r.l.l'];

export const bars = [
  // 0:00  Pickup, three bell strokes and a rising run into a bass stab.
  ['.......l', '.......l', '.......l'],
  ['r.l.r...', 'r.r.rl.l', 'r.rlrl.l'],
  ['rl.rl.r.', 'rl.lrlr.', 'rl.rlrlr'],

  // 0:03.99  Repeat the call. Only the first answer rings out.
  call,
  ['.l.rL1..', '.r.rL1.r', '.r.rL1.r'],
  call,
  ['.r....r.l...r...', '.r....r.l.r.l...', '.r....r.l.r.l...'],

  // 0:11.38  The plucked phrase is answered by a brass fanfare.
  plucked,
  ['r.l.r.L1', 'r.r.rlR1', 'r.rlrlR1'],
  ['.rl.r.l.', '.lr.r.r.', '.lr.rlr.'],
  ['r..r.l..', 'rl.l.l..', 'rl.l.lr.'],

  // 0:18.72  First statement.
  ...refrain,

  // 0:26.03  Bells between the short accordion calls.
  ['lr.l.r.l', 'rl.l.l.l', 'rl.l.l.l'],
  ['r..l.r..', 'r..l.rl.', 'r..l..rl..r.l...'],

  // 0:29.70  Two clipped high responses, then a tumbling bass reply.
  ['rl..rl..', 'lr.rlr.r', 'lr.rlr.r'],
  ['l..lr.l.', 'lr.rl.l.', 'lr.rlrl.'],

  // 0:33.37  The same four bars, on the same hands.
  ...refrain,

  // 0:40.68  Bring back the plucked figure, this time with a longer reply.
  plucked,
  ['.r...r..', '.r.r.l.l', '.r.r.l.l'],
  ['r.l..l..', 'r.r..l.l', 'r...r...r.l...l.'],

  // 0:46.15  Low brass punctuates the offbeats before the climb.
  ['r..l...l', 'r..l.l.l', 'r.l...lr..lr..l.'],
  ['r..l..l.', 'r..l..l.', 'r.lr..l.'],

  // 0:49.81  Lean into the chord with both hands, then release for the
  // climb. Keep the silences and the low pickup into the last high stab.
  ['R1..l.r.', 'R1..r.r.', 'X1..x.r.'],
  ['l.r.lrl.', 'r.r.rlr.', 'x.r.rlr.'],
];
