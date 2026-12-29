// Хитяо (Cover). The grid starts 36 ms into the recording, four beats
// before the first playable clap. All times are in seconds.
export const timing = { secondsPerBeat: 60 / 124, offset: .036 };

// One bar per row, two slots per beat. l/r tap, L2/R2 hold for two beats,
// x hits both lanes. The columns are easy, normal and hard.
export const bars = [
  // 0:01.97  Claps, then the bass answers the vocal
  ['l...r...', 'l...r...', 'l...r.l.'],
  ['l...r...', 'l...r.l.', 'rl..r.l.'],
  ['L2......', 'R2.....l', 'R2..l..r'],
  ['r...l...', 'r...l.r.', 'lr..l.r.'],
  ['r...l...', 'l...r.l.', 'rl..r.l.'],
  ['l...r...', 'r...l.r.', 'lr..l.r.'],
  ['L2......', 'L2...r.l', 'l...rl.r'],
  ['.r..l...', '.r..l.r.', '.lr.x.l.'],

  // 0:17.46  Full drums, with a fill at the end of each four bars
  ['l...r...', 'l.r.l...', 'rlr.l.r.'],
  ['l...r...', 'r.l.r...', 'lrl.r.l.'],
  ['l.r.l...', 'l.r.l..r', 'r.l.rl.r'],
  ['r...l...', '.l..r.l.', '.rl.x.r.'],
  ['r...l...', 'r.l.r...', 'lr..x.r.'],
  ['l...r...', 'l.r.l...', 'rl..x.l.'],
  ['r.l.r...', 'r.l.r..l', 'r.l.rl.r'],
  ['..l.r...', '..r.l.R2', '.lr.x.R2'],

  // 0:32.94  Exposed vocal, then the backbeat returns at 0:35.84
  ['..L2....', '...l..r.', '..l.rl.r'],
  ['....r.l.', '..l.r.l.', '..r.l.x.'],
  ['....r.l.', 'r...l.r.', 'l.r.l.r.'],
  ['R2......', 'L2....r.', 'L2.r..x.'],
  ['....l.r.', 'l...r.l.', 'r.l.r.l.'],
  ['L2......', 'R2....l.', 'R2.l..x.'],
  ['..r.l...', '..r.l.r.', 'l.rl..x.'],
  ['..r.l...', 'l.r.l.r.', 'r.l.x.r.'],

  // 0:48.42  Two vocal calls and their syncopated responses
  ['l...r...', 'L1..r.l.', 'L2.r..x.'],
  ['l...r...', 'r.l.r.l.', 'r.l.r.l.'],
  ['..l.r...', '..r.l..r', '.lr.l.rl'],
  ['..l.r...', '..l.r.l.', '..x.r.l.'],
  ['r...l...', 'R1..l.r.', 'R2.l..x.'],
  ['r...l...', 'l.r.l.r.', 'l.r.l.r.'],
  ['..r.l...', '..l.r..l', '.rl.r.lr'],
  ['..r.l...', '..r.l.r.', '..x.l.r.'],

  // 1:03.91  Claps return in isolation, then the drums come back in
  ['l...r...', 'l...r.l.', 'lr..l.x.'],
  ['r...l...', 'r...l.r.', 'rl..r.x.'],
  ['R2......', 'L2...r.l', 'r...lr.l'],
  ['.l..r...', '.r..l.r.', '.rl.x.r.'],
  ['l.r.l...', 'l.r.l.r.', 'lrl.x.r.'],
  ['r.l.r...', 'l.r.l.r.', 'rlr.x.l.'],
  ['l...r...', 'l.r.l..r', 'r.l.rl.r'],
  ['..l.R3..', '..l.R3..', '.lrlR3..'],

  // 1:19.39  Sustained vocal and finger snaps, then a half-time build
  ['....l...', '....l...', '....l...'],
  ['R2......', 'R2......', 'R2..l...'],
  ['l...r...', 'l...r...', 'l...r...'],
  ['l.....r.', 'l...r.l.', 'L2..r.x.'],
  ['..l...r.', '..r...l.', '.lr..lr.'],
  ['..l...r.', '..r..lr.', '.rl..rl.'],
  ['..L2....', '..L2....', '.rL2..r.'],
  ['..r....l', '..r....l', '..x....r'],

  // 1:34.88  Whisper, two final phrases and the three closing hits
  ['..r...l.', '.r..l.r.', '.lr.l.x.'],
  ['..r.l...', 'l.r.l.r.', 'rlr.x.l.'],
  ['..l.r...', 'l.r.l.r.', 'lrl.x.r.'],
  ['l...r...', 'l.r.l..r', 'l.r.lr.l'],
  ['..l.r...', '.l..r.l.', '.rl.x.r.'],
  ['l.r.l...', 'R1..l.r.', 'L2.r..x.'],
  ['r.l.r...', 'L1..r.l.', 'R2.l..x.'],
  ['l...r...', 'r.l.r..l', 'lrlrlr.l'],
  ['..l.r.l.', '..r.l.r.', '..x.x.x.'],
];
