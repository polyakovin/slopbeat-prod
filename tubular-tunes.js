// Tubular Tunes. Bar zero includes the first two hummed accents.
export const timing = { secondsPerBeat: 60 / 122, offset: .104 };

// Two calls and a three-syllable answer. The second call bends upwards.
const call = ['l.r..l.r', 'l.r..lrl', 'l.R1.lrl'];
const reply = ['l.r..l.r', 'r.l..rlr', 'r.L1.rlr'];

// The sustained notes start on the last eighth and cross the bar line.
// Leave the drums underneath them open. Mirror the return for the other hand.
const theme = [
  ['l...r...l.....R2', 'l...r...l.r.l.R2', 'l...x...l.r.l.R2'],
  ['........l.....R2', '........l.r.l.R2', '........l.r.l.R2'],
  ['....l..r', '....lrlr', '....lrlr'],
  ['.l.r.lr.', '.lrl.rl.', '.lrl.rl.'],
];
const response = [
  ['r...l...r.....L2', 'r...l...r.l.r.L2', 'x...x...r.l.r.L2'],
  ['........r.....L2', '........r.l.r.L2', '........r.l.r.L2'],
  ['....r..l', '....rlrl', '....rlrl'],
  ['.r.l.rl.', '.rlr.lr.', '.rlr.lr.'],
];

export const bars = [
  // 0:00.10  Opening calls, then the click, chime and whistle.
  call, reply, call,
  ['l.r..l.r', 'r.l..rlr', 'r.l..rlr'],

  // 0:07.97  High lead and its descending answer.
  ...theme, ...response,

  // 0:23.71  The low voice cuts its second reply short.
  call,
  ['l.r..lr.', 'r.l..rl.', 'r.L1.rl.'],

  // 0:27.65  The same voice returns over the fuller beat.
  ...theme, ...response,

  // 0:43.38  Bare voices again, ending on the last short accent.
  call, reply, call,
  ['l.......', 'r.......', 'r.......'],
];
