import { timing, bars } from './hityao.js?v=0bb6c182ab795fd8ab448bec4ea9c252952c0770';

// Same notation as hityao.js. Both instrumentals start on the downbeat.
// The count-in takes the first bar. The last bar is a single closing accent.
const finish = ['l.......', 'l.......', 'x.......'];
const neon = [
  // 0:01.875  Bass and drums alone. Follow the pulse until the synth enters.
  ['l...r...', 'l.r.l...', 'l.r.l.r.'],
  ['l...r...', 'r.l.r...', 'l.r.l.rl'],
  ['l.r.l...', 'l.r.l.r.', 'r.l.r.x.'],
  ['r...l...', 'r.l.r...', 'r.l.r.l.'],
  ['r...l...', 'l.r.l...', 'r.l.r.lr'],
  ['r...l...', 'r.l.r...', 'l.r.l.r.'],
  ['r.l.r...', 'r.l.r.l.', 'l.r.l.x.'],

  // 0:15  Four rising notes, two long tones, then clipped synth replies.
  ['l...r...', 'l.r.l.r.', 'x.r.l.r.'],
  ['L1..R1..', 'L1..R1..', 'L2..R1..'],
  ['l...r...', 'l...r.l.', 'l...r.lr'],
  ['...l...r', '...r.l.r', 'l..r.l.r'],
  ['l...r...', 'l.r.l.r.', 'l.r.l.x.'],
  ['L1..R1..', 'L1..R1..', 'L2..R1..'],
  ['l...r...', 'l...r.l.', 'l...r.lr'],
  ['...l...r', '...r.l.r', 'l..r.l.r'],

  // 0:30  The short lead moves between the kicks. Keep its offbeat answers.
  ['l..r...l', 'l..r.l.r', 'lr.l.r.l'],
  ['...r...l', '.l.r.l.r', '.r.lrl.r'],
  ['...r...l', '.l.r.l.r', '.r.l.r.l'],
  ['...r...l', '.l.r.l.r', '.r.x.r.l'],
  ['...r...l', '.l.r.l.r', '.r.l.r.l'],
  ['...r...l', '.l.r.l.r', 'rl.r.l.r'],
  ['...r...l', '.l.r.l.r', '.l.r.l.r'],
  ['r..l....', 'l..r..l.', 'l..r..x.'],

  // 0:45  Catch the start and the top of each short arpeggio.
  ['l..r...l', 'l..rl..r', 'l.rlrl.r'],
  ['...r...l', 'l..rl..r', 'l.rlrl.r'],
  ['r..l...r', 'l..rl..r', 'l.rlrl.r'],
  ['...l...r', 'l..rl..r', 'lrlrlrlr'],
  ['l..r...l', 'l..rl..r', 'l.rlrl.r'],
  ['...r...l', 'l..rl..r', 'l.rlrl.r'],
  ['r..l...r', 'l..rl..r', 'l.rlrl.r'],
  ['...l..r.', 'l..rl.r.', 'lrlrl.x.'],

  // 1:00  A high sustained line, then the arpeggios return underneath it.
  ['L3......', 'L3......', 'L3......'],
  ['r...l...', 'r..lr.l.', 'r.lrl.r.'],
  ['R2......', 'R2....l.', 'R2.l..x.'],
  ['l..r...l', 'l..rl..r', 'l.rlrl.r'],
  ['...r...l', 'l..rl..r', 'lrlrlrlr'],
  ['r..l...r', 'l..rl..r', 'l.rlrl.r'],
  ['...l...r', 'l..rl..r', 'lrlrlrlr'],
  ['l...r...', 'l..rl.r.', 'lrlrl.x.'],
  finish,
];

const bubble = [
  // 0:02  Bass and claps, with an upbeat pickup into the guitar solo.
  ['l...r...', 'l...r.l.', 'l.r.l.r.'],
  ['l...r...', 'r...l.r.', 'l..rl.x.'],
  ['l...r...', 'l...r..l', 'l.r.l.rl'],
  ['r...l...', 'r...l.r.', 'r.l.r.x.'],
  ['r...l...', 'l...r.l.', 'l.r.l.r.'],
  ['r...l...', 'r...l.r.', 'r..lr.x.'],
  ['r...l...', 'l...r..l', 'l.r.l.rl'],

  // 0:16  Short guitar notes climb to a bend. Brass answers between claps.
  ['l...R1..', 'r.l.R1.l', 'rlrlR1.l'],
  ['l...R2..', 'r.l.R2..', 'rlrlR2.l'],
  ['...l...r', '.l.r...l', '.l.rl..r'],
  ['..l.r...', '..r.l..r', '..l.r..l'],
  ['l...R1..', 'l.r.L1.r', 'rlrlR1.l'],
  ['l...R2..', 'l.r.L2..', 'rlrlR2.l'],
  ['...l...r', '.r.l...r', '.l.rl..r'],
  ['..l.r...', '..l.r.l.', '..x.r.l.'],

  // 0:32  Offbeat keys, then a sustained chord and two short answers.
  ['.l.r....', '.l.r.l.r', '.l.r.l.r'],
  ['.l.r....', '.l.r.l.r', '.l.r.l.r'],
  ['L1..r...', 'L1.rl...', 'L1.rl.r.'],
  ['R1..l...', 'R1..l.r.', 'R1..l.r.'],
  ['.r.l....', '.r.l.r.l', '.r.l.r.l'],
  ['.r.l....', '.r.l.r.l', '.r.l.r.l'],
  ['R1..l...', 'R1.lr...', 'R1.lr.l.'],
  ['L1..r...', 'L1..r.l.', 'L1..r.l.'],

  // 0:48  Back to bass and drums. The brass takes over at the end.
  ['r...l...', 'r...l.r.', 'x.l.r.l.'],
  ['r...l...', 'l...r..l', 'l.r.l.rl'],
  ['r...l...', 'r...l..r', 'r.l.r.lr'],
  ['l...r...', 'l...r..l', 'l.r.l.rl'],
  ['l...r...', 'r...l.r.', 'r..lr.x.'],
  ['r...l...', 'l...r..l', 'l.r.l.rl'],
  ['l...r.l.', 'r...l.r.', 'rl..x.rl'],
  ['R3......', 'R3......', 'R3......'],
  finish,
];

export const songs = {
  hityao: { name: 'Хитяо (Cover)', file: 'music.mp3', timing, bars },
  'neon-rush': { name: 'Neon Rush', file: 'neon-rush.mp3', timing: { secondsPerBeat: 60 / 128, offset: 0 }, bars: neon },
  'bubble-riot': { name: 'Bubble Riot', file: 'bubble-riot.mp3', timing: { secondsPerBeat: 60 / 120, offset: 0 }, bars: bubble },
};
