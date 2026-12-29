import { timing, bars } from './hityao.js?v=86e9086524a41a07503f480c022f54dad069cd60';

// Same notation as hityao.js. Both instrumentals start on the downbeat.
// The count-in takes the first bar. The last bar is a single closing accent.
const finish = ['l.......', 'l.......', 'x.......'];
const neon = [
  // 0:01.875  Alternating bass pulse
  ['l...r...', 'l.r.l...', 'l.r.l.r.'],
  ['l...r...', 'r.l.r...', 'l.r.l.rl'],
  ['l.r.l...', 'l.r.l.r.', 'r.l.r.x.'],
  ['R2....l.', 'R2....l.', 'R2.l..x.'],
  ['r...l...', 'r.l.r...', 'r.l.r.l.'],
  ['r...l...', 'l.r.l...', 'r.l.r.lr'],
  ['r.l.r...', 'r.l.r.l.', 'l.r.l.x.'],

  // 0:15  Sustained lead with short replies
  ['L2......', 'L2....r.', 'L2.r..x.'],
  ['r...l...', 'l...r.l.', 'l.rl..r.'],
  ['R2......', 'R2....l.', 'R2.l..x.'],
  ['l...r...', 'r...l.r.', 'r.lr..l.'],
  ['L2....r.', 'L2....r.', 'L2.r..x.'],
  ['l.r.l...', 'l.r.l.r.', 'l.r.l.rl'],
  ['R2....l.', 'R2....l.', 'R2.l..x.'],
  ['r.l.r...', 'r.l.r..l', 'r.l.r.l.'],

  // 0:30  Syncopated break
  ['l..r....', 'r.l..r..', 'x.l..rl.'],
  ['l...r...', 'l..r..l.', 'r..lr.x.'],
  ['..r..l..', 'l.r..l..', 'x.r..lr.'],
  ['R2......', 'R2....l.', 'R2.l..x.'],
  ['..l..r..', 'r.l..r..', 'x.l..rl.'],
  ['l...r...', 'l..r..l.', 'r..lr.x.'],
  ['..r..l..', 'l.r..l..', 'x.r..lr.'],
  ['L2......', 'L2....r.', 'L2.r..x.'],

  // 0:45  Arpeggios rise and fall
  ['l.r.l...', 'l.r.l.r.', 'lrl.r.l.'],
  ['r.l.r...', 'l.r.l..r', 'rlr.l.r.'],
  ['l.r.l...', 'l.r.l.r.', 'lrl.r.l.'],
  ['R3......', 'R3......', 'R3.l.l..'],
  ['r.l.r...', 'r.l.r.l.', 'rlr.l.r.'],
  ['l.r.l...', 'r.l.r..l', 'lrl.r.l.'],
  ['r.l.r...', 'r.l.r.l.', 'rlr.l.r.'],
  ['L3......', 'L3......', 'L3.r.r..'],

  // 1:00  Full beat and final accent at 1:15
  ['l...r...', 'l.r.l.r.', 'x.r.l.r.'],
  ['l.r.l...', 'l.r.l.r.', 'lrl.r.x.'],
  ['R2....l.', 'R2....l.', 'R2.l..x.'],
  ['r.l.r...', 'r.l.r.l.', 'rlr.l.x.'],
  ['r...l...', 'r.l.r.l.', 'x.l.r.l.'],
  ['r.l.r...', 'r.l.r.l.', 'rlr.l.x.'],
  ['L2....r.', 'L2....r.', 'L2.r..x.'],
  ['l.r.l...', 'l.r.l.r.', 'l.r.x.x.'],
  finish,
];

const bubble = [
  // 0:02  Bass and claps
  ['l...r...', 'l...r.l.', 'l.r.l.r.'],
  ['l...r...', 'r...l.r.', 'l..rl.x.'],
  ['L2....r.', 'L2....r.', 'L2.r..l.'],
  ['l...r...', 'l...r..l', 'r.l.r.x.'],
  ['r...l...', 'r...l.r.', 'l.r.l.r.'],
  ['r...l...', 'l...r.l.', 'r..lr.x.'],
  ['R2....l.', 'R2....l.', 'R2.l..r.'],

  // 0:16  Guitar answers the brass
  ['l.r.....', 'l.r...l.', 'x.r...l.'],
  ['L2....r.', 'R2....l.', 'R2.l..x.'],
  ['l.r.....', 'r.l...r.', 'x.l...r.'],
  ['L2....r.', 'L2....r.', 'L2.r..x.'],
  ['r.l.....', 'l.r...l.', 'x.r...l.'],
  ['R2....l.', 'R2....l.', 'R2.l..x.'],
  ['r.l.....', 'r.l...r.', 'x.l...r.'],
  ['R2....l.', 'L2....r.', 'L2.r..x.'],

  // 0:32  Offbeat keys
  ['.l...r..', '.l.r.l..', '.lr..lr.'],
  ['.l...r..', '.r.l.r..', '.rl.x.l.'],
  ['.r...l..', '.l.r.l..', '.lr..lr.'],
  ['R2......', 'R2...l.r', 'R2.l..x.'],
  ['.r...l..', '.l.r.l..', '.rl..rl.'],
  ['.r...l..', '.r.l.r..', '.lr.x.r.'],
  ['.l...r..', '.l.r.l..', '.rl..rl.'],
  ['L2......', 'L2...r.l', 'L2.r..x.'],

  // 0:48  Return to the bass riff, then brass stabs at 1:00
  ['r...l...', 'r...l.r.', 'x.l.r.l.'],
  ['r...l...', 'l...r.l.', 'r..lr.x.'],
  ['R2....l.', 'R2....l.', 'R2.l..r.'],
  ['l...r...', 'r...l.r.', 'l.r.l.r.'],
  ['l...r...', 'l...r.l.', 'l..rl.x.'],
  ['L2....r.', 'L2....r.', 'L2.r..l.'],
  ['l.r.l...', 'l.r.l...', 'x.r.l.x.'],
  ['r.l.r...', 'r.l.r...', 'r.l.x.x.'],
  finish,
];

export const songs = {
  hityao: { name: 'Хитяо (Cover)', file: 'music.mp3', timing, bars },
  'neon-rush': { name: 'Neon Rush', file: 'neon-rush.mp3', timing: { secondsPerBeat: 60 / 128, offset: 0 }, bars: neon },
  'bubble-riot': { name: 'Bubble Riot', file: 'bubble-riot.mp3', timing: { secondsPerBeat: 60 / 120, offset: 0 }, bars: bubble },
};
